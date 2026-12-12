const express=require('express'), path=require('node:path'), helmet=require('helmet');
const {rateLimit}=require('express-rate-limit');
const {randomBytes}=require('node:crypto');
const db=require('./db');
const {hashPassword,verifyPassword,digest,validPassword}=require('./security');
const app=express();
const production=process.env.NODE_ENV==='production';
if(production) app.set('trust proxy',1);
app.use(helmet({contentSecurityPolicy:{directives:{styleSrc:["'self'","'unsafe-inline'",'https://fonts.googleapis.com'],fontSrc:["'self'",'https://fonts.gstatic.com'],upgradeInsecureRequests:production?[]:null}}}));
app.use(express.json({limit:'16kb'}));
app.use('/api',rateLimit({windowMs:60000,limit:120}));
app.use('/api',(req,res,next)=>{res.set('Cache-Control','no-store');if(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.get('sec-fetch-site')==='cross-site')return res.status(403).json({error:'Cross-site request rejected'});next();});
const authLimit=rateLimit({windowMs:15*60000,limit:20});
const token=req=>(req.headers.cookie||'').match(/(?:^|;\s*)sx=([a-f0-9]{64})(?:;|$)/)?.[1];
const cookie={httpOnly:true,sameSite:'strict',secure:production,path:'/'};
async function auth(req,res,next){const t=token(req);if(!t)return res.status(401).json({error:'Please sign in first'});const [rows]=await db.execute('SELECT u.user_id,u.full_name,u.email,u.account_number,u.current_balance,u.date_of_birth FROM auth_sessions a JOIN users u ON u.user_id=a.user_id WHERE a.token_hash=? AND a.expires_at>UTC_TIMESTAMP()',[digest(t)]);if(!rows.length)return res.status(401).json({error:'Please sign in first'});req.user=rows[0];next();}
async function loginSession(req,res,id){const t=randomBytes(32).toString('hex');if(token(req))await db.execute('DELETE FROM auth_sessions WHERE token_hash=?',[digest(token(req))]);await db.execute('INSERT INTO auth_sessions VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(),INTERVAL 1 DAY))',[digest(t),id]);res.cookie('sx',t,{...cookie,maxAge:86400000}).json({ok:true});}
function validDob(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<'1900-01-01'||value>new Date().toISOString().slice(0,10))return false;const d=new Date(value+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;}
app.post('/api/register',authLimit,async(req,res)=>{
 const {name,email,password,date_of_birth}=req.body||{};
 if(typeof name!=='string'||!name.trim()||name.trim().length>100||typeof email!=='string'||email.length>100||!/^\S+@\S+\.\S+$/.test(email.trim())||!validPassword(password)||!validDob(date_of_birth))return res.status(400).json({error:'Enter a name, valid email, date of birth and password of 12–128 characters'});
 const conn=await db.getConnection(); let id;
 try {await conn.beginTransaction();const [r]=await conn.execute('INSERT INTO users (account_number,full_name,email,password_hash,date_of_birth,current_balance) VALUES (?,?,?,?,?,50.00)',['SKX-'+randomBytes(8).toString('hex'),name.trim(),email.trim().toLowerCase(),hashPassword(password),date_of_birth]);id=r.insertId;await conn.execute("INSERT INTO transactions (user_id,transaction_date,category,description,amount,balance_after) VALUES (?,UTC_DATE(),'Referral bonus','Welcome bonus — New student account',50.00,50.00)",[id]);await conn.commit();}
 catch(e){await conn.rollback();if(e.code==='ER_DUP_ENTRY')return res.status(409).json({error:'Account already exists'});throw e;}finally{conn.release();}
 await loginSession(req,res,id);
});
app.post('/api/login',authLimit,async(req,res)=>{const {email,password}=req.body||{};if(typeof email!=='string'||!validPassword(password))return res.status(401).json({error:'Invalid credentials'});const [r]=await db.execute('SELECT user_id,password_hash FROM users WHERE email=?',[email.trim().toLowerCase()]);if(!r.length||!verifyPassword(password,r[0].password_hash))return res.status(401).json({error:'Invalid credentials'});await loginSession(req,res,r[0].user_id);});
app.post('/api/logout',async(req,res)=>{if(token(req))await db.execute('DELETE FROM auth_sessions WHERE token_hash=?',[digest(token(req))]);res.clearCookie('sx',cookie).json({ok:true});});
app.get('/api/me',auth,(req,res)=>res.json(req.user));
app.get('/api/users',auth,(req,res)=>res.json([req.user]));
app.get('/api/skills',async(req,res)=>{const [r]=await db.query('SELECT * FROM skills ORDER BY skill_name');res.json(r);});
app.get('/api/tutors',async(req,res)=>{const [r]=await db.query('SELECT u.user_id,u.full_name,k.skill_name,k.category_type,t.description FROM tutor_skills t JOIN users u ON u.user_id=t.tutor_id JOIN skills k ON k.skill_id=t.skill_id ORDER BY u.user_id');res.json(r);});
const sessionSelect='SELECT s.session_id,s.start_time,s.end_time,s.status,s.topic,s.study_year,u.full_name AS tutor,k.skill_name,k.category_type FROM sessions s JOIN users u ON u.user_id=s.tutor_id JOIN skills k ON k.skill_id=s.skill_id';
app.get('/api/sessions',async(req,res)=>{const {from,to}=req.query;if(!/^\d{4}-\d{2}-\d{2}$/.test(from||'')||!/^\d{4}-\d{2}-\d{2}$/.test(to||'')||!(Date.parse(to)>Date.parse(from))||Date.parse(to)-Date.parse(from)>7*86400000)return res.status(400).json({error:'Select a valid week'});const [r]=await db.execute(sessionSelect+" WHERE s.status='available' AND s.start_time>=? AND s.start_time<? AND s.start_time>UTC_TIMESTAMP() ORDER BY s.start_time",[from,to]);res.json(r);});
app.post('/api/bookings',auth,async(req,res)=>{const {session_id,topic,year}=req.body||{};if(!Number.isSafeInteger(session_id)||session_id<1||typeof topic!=='string'||!topic.trim()||topic.length>500||typeof year!=='string'||!year.trim()||year.length>60)return res.status(400).json({error:'Invalid booking details'});const [r]=await db.execute("UPDATE sessions SET student_id=?,topic=?,study_year=?,status='booked' WHERE session_id=? AND status='available' AND student_id IS NULL AND tutor_id<>? AND start_time>UTC_TIMESTAMP()",[req.user.user_id,topic.trim(),year,session_id,req.user.user_id]);if(!r.affectedRows)return res.status(409).json({error:'This session is no longer available'});res.status(201).json({ok:true});});
app.get('/api/bookings',auth,async(req,res)=>{const [r]=await db.execute(sessionSelect+' WHERE s.student_id=? ORDER BY s.start_time',[req.user.user_id]);res.json(r);});
app.get('/api/transactions',auth,async(req,res)=>{const [r]=await db.execute('SELECT transaction_date,category,description,amount,balance_after FROM transactions WHERE user_id=? ORDER BY transaction_date DESC,transaction_id DESC',[req.user.user_id]);res.json(r);});
app.get('/api/health',async(req,res)=>{await db.query('SELECT 1');res.json({ok:true});});
app.use('/api',(req,res)=>res.status(404).json({error:'Not found'}));
app.use(express.static(path.join(__dirname,'../frontend')));
app.use((err,req,res,next)=>{console.error(err.code||err.name);res.status(err.status===400?400:500).json({error:err.status===400?'Invalid request':'Server unavailable; try again later'});});
if(require.main===module)app.listen(Number(process.env.PORT||5000),'0.0.0.0',()=>console.log('SkillExchange listening'));
module.exports=app;
