const {randomBytes,scryptSync,timingSafeEqual,createHash}=require('node:crypto');
function hashPassword(p){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(p,salt,64).toString('hex');}
function verifyPassword(p,stored){if(!stored)return false;const [salt,key]=stored.split(':');if(!salt||!key||!/^[a-f0-9]{128}$/i.test(key))return false;return timingSafeEqual(Buffer.from(key,'hex'),scryptSync(p,salt,64));}
const digest=t=>createHash('sha256').update(t).digest('hex');
const validPassword=p=>typeof p==='string'&&p.length>=12&&p.length<=128;
module.exports={hashPassword,verifyPassword,digest,validPassword};
