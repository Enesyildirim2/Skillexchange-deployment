(() => {
const byId=id=>document.getElementById(id);
async function request(path,body){const r=await fetch(path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!r.ok){const e=new Error(d.error||'Request failed');e.status=r.status;throw e;}return d;}
function formatDobDisplay(raw){return raw?String(raw).slice(0,10).split('-').reverse().join('/'):'Not provided';}
function showMessage(text,type){const box=byId('authMessage');if(box){box.textContent=text;box.className='auth-message auth-message--'+type;}}
function bindForm(id,register){const form=byId(id);if(!form)return;form.addEventListener('submit',async e=>{e.preventDefault();const password=byId(register?'regPassword':'loginPassword').value;if(register&&password!==byId('regConfirm').value){showMessage('Passwords do not match.','error');return;}const button=form.querySelector('button[type=submit]');button.disabled=true;try{const data={email:byId(register?'regEmail':'loginEmail').value.trim(),password};if(register){data.name=byId('regFullName').value.trim();data.date_of_birth=byId('regDob').value;}await request(register?'/api/register':'/api/login',data);location.href='/pages/Account.html';}catch(err){showMessage(err.message,'error');}finally{button.disabled=false;}});}
function initProfileDrawer(){
    // Create backdrop + drawer once
    const backdrop = document.createElement('div');
    backdrop.className = 'profile-backdrop';
    backdrop.id = 'profileBackdrop';

    const drawer = document.createElement('aside');
    drawer.className = 'profile-drawer';
    drawer.id = 'profileDrawer';
    drawer.setAttribute('aria-hidden', 'true');
    drawer.inert = true;
    drawer.setAttribute('role','dialog');
    drawer.setAttribute('aria-label', 'User profile panel');

    drawer.innerHTML = `
        <div>
            <div class="profile-drawer__head">
                <span class="profile-drawer__eyebrow">Student Profile</span>
                <button type="button" class="profile-drawer__close" id="closeProfileDrawer" aria-label="Close profile">&times;</button>
            </div>
            <div class="profile-drawer__body" id="profileDrawerBody">
                <p class="profile-drawer__name" id="drawerUserName">Guest</p>
                <p class="profile-drawer__account" id="drawerUserAccount">Not signed in</p>

                <div class="profile-balance-box">
                    <div class="profile-balance-box__label">Current Balance</div>
                    <div class="profile-balance-box__value" id="drawerUserBalance">0.00 Cd</div>
                </div>

                <ul class="profile-meta-list">
                    <li><span>Email</span><span id="drawerUserEmail">—</span></li>
                    <li><span>Date of Birth</span><span id="drawerUserDob">—</span></li>
                    <li><span>User ID</span><span id="drawerUserId">—</span></li>
                </ul>
            </div>
        </div>

        <div class="profile-drawer__actions" id="profileDrawerActions"></div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    const nav = document.querySelector('.nav, .topbar__nav');
    const triggerBtn = document.createElement('button');
    triggerBtn.type = 'button';
    triggerBtn.className = 'profile-trigger';
    triggerBtn.id = 'openProfileDrawer';
    triggerBtn.textContent = 'Profile';

    if (nav) {
        nav.appendChild(triggerBtn);
    } else {
        triggerBtn.style.position = 'fixed';
        triggerBtn.style.top = '1rem';
        triggerBtn.style.right = '1rem';
        triggerBtn.style.zIndex = '997';
        document.body.appendChild(triggerBtn);
    }


    const actions=byId('profileDrawerActions');let generation=0;
    function action(text,href){const a=document.createElement('a');a.textContent=text;a.href=href;a.className='profile-btn profile-btn--primary';actions.append(a);}
    async function refreshDrawerData(){const id=++generation;actions.replaceChildren();renderUserFields({full_name:'Loading profile…'});try{const me=await request('/api/me');if(id!==generation)return;renderUserFields(me);triggerBtn.textContent='Profile';action('Open Full Statement','/pages/Account.html');action('My bookings','/pages/booked.html');const btn=document.createElement('button');btn.type='button';btn.className='profile-btn profile-btn--secondary';btn.textContent='Log out';btn.onclick=async()=>{btn.disabled=true;try{await request('/api/logout',{});location.href='/';}catch(e){btn.disabled=false;alert(e.message);}};actions.append(btn);}catch(e){if(id!==generation)return;renderUserFields({full_name:e.status===401?'Guest Student':'Profile unavailable'});if(e.status===401){action('Log in','/pages/login.html');action('Create account','/pages/registration.html');}else{const p=document.createElement('p');p.textContent=e.message;actions.append(p);}}}
    function renderUserFields(u) {
        document.getElementById('drawerUserName').textContent = u.full_name || 'Student';
        document.getElementById('drawerUserAccount').textContent = u.account_number
            ? `Account no. ${u.account_number}`
            : 'Account number pending';
        document.getElementById('drawerUserBalance').textContent = u.current_balance !== undefined
            ? `${Number(u.current_balance).toFixed(2)} Cd`
            : '—';
        document.getElementById('drawerUserEmail').textContent = u.email || '—';
        document.getElementById('drawerUserDob').textContent = formatDobDisplay(u.date_of_birth);
        document.getElementById('drawerUserId').textContent = u.user_id ? `#${u.user_id}` : '—';
    }


    function openDrawer(){drawer.inert=false;drawer.setAttribute('aria-hidden','false');backdrop.classList.add('is-open');drawer.classList.add('is-open');refreshDrawerData();byId('closeProfileDrawer').focus();}
    function closeDrawer(){generation++;drawer.inert=true;drawer.setAttribute('aria-hidden','true');backdrop.classList.remove('is-open');drawer.classList.remove('is-open');triggerBtn.focus();}
    triggerBtn.addEventListener('click',openDrawer);byId('closeProfileDrawer').addEventListener('click',closeDrawer);backdrop.addEventListener('click',closeDrawer);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drawer.inert)closeDrawer();});
}
document.addEventListener('DOMContentLoaded',()=>{const dob=byId('regDob');if(dob){dob.min='1900-01-01';dob.max=new Date().toISOString().slice(0,10);}bindForm('registerForm',true);bindForm('loginForm',false);initProfileDrawer();});
})();
