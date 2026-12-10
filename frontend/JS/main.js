/* MOBILE MENU: toggles .nav--open on the nav */

document.addEventListener('DOMContentLoaded', () => {

    const navToggle = document.getElementById('navToggle');
    const mainNav = document.getElementById('mainNav');

    if (!navToggle || !mainNav) return;

    navToggle.addEventListener('click', () => {
        const isOpen = mainNav.classList.toggle('nav--open');

        navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    const navLinks = mainNav.querySelectorAll('.nav__link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mainNav.classList.remove('nav--open');
            navToggle.setAttribute('aria-expanded', 'false');
        });
    });

});

/* STATEMENT FILTER (Account page): button data-filter matches row data-type */
document.addEventListener('DOMContentLoaded', () => {

    const filters = document.getElementById('statementFilters');
    const ledger = document.getElementById('ledger');

    if (!filters || !ledger) return;

    const buttons = filters.querySelectorAll('.filters__btn');
    

    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const filter = button.dataset.filter;

            buttons.forEach(b => b.classList.toggle('filters__btn--active', b === button));

            ledger.querySelectorAll('tbody tr').forEach(row => {
                // The "opening balance" row has no data-type: it stays visible
                // only when everything is shown.
                const type = row.dataset.type;
                const visible = filter === 'all' || type === filter;
                row.classList.toggle('is-hidden', !visible);
            });
        });
    });

});
/* TUTORS' AGENDA (Planning page): slot placement, week dates,
   mini-calendar, booking window, subject filter */
document.addEventListener('DOMContentLoaded', () => {

    const calendar = document.getElementById('calendar');

    if (!calendar) return;

    const filters = document.getElementById('planningFilters');
    const count = document.getElementById('planningCount');
    const miniCal = document.getElementById('miniCal');
    const monthLabel = document.getElementById('agendaMonth');
    const yearLabel = document.getElementById('agendaYear');
    const weekNumberLabel = document.getElementById('agendaWeekNumber');
    const weekRangeLabel = document.getElementById('agendaWeekRange');

    /* ---------- Slot placement ---------- */

    const FIRST_HOUR = 8;

    // "09:30" -> grid row (row 1 = day headers, then one row per half-hour)
    const toRow = (time) => {
        const [h, m] = time.split(':').map(Number);
        return 2 + (h - FIRST_HOUR) * 2 + Math.floor(m / 30);
    };

    /* ---------- Week dates ---------- */

    const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
    const sameDay = (a, b) => a.toDateString() === b.toDateString();
    // Monday of the week containing "date" (getDay(): 0 = Sunday, 1 = Monday...)
    const mondayOf = (date) => addDays(date, -((date.getDay() + 6) % 7));

    // ISO week number (the one used by European calendars)
    const weekNumber = (date) => {
        const thursday = addDays(mondayOf(date), 3);
        const firstThursday = addDays(mondayOf(new Date(thursday.getFullYear(), 0, 4)), 3);
        return 1 + Math.round((thursday - firstThursday) / (7 * 24 * 3600 * 1000));
    };

    const monthName = (date) => date.toLocaleDateString('en-GB', { month: 'long' });

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let weekStart = mondayOf(today);

    const dayHeaders = calendar.querySelectorAll('.calendar__day');
    const dayCols = calendar.querySelectorAll('.calendar__col');

    const renderWeek = () => {
        const saturday = addDays(weekStart, 5);

        dayHeaders.forEach(header => {
            const date = addDays(weekStart, Number(header.dataset.offset));
            header.querySelector('.calendar__date').textContent = date.getDate();
            header.classList.toggle('calendar__day--today', sameDay(date, today));
        });

        dayCols.forEach(col => {
            const date = addDays(weekStart, Number(col.dataset.offset));
            col.classList.toggle('calendar__col--today', sameDay(date, today));
        });

        // "5 – 10 October 2026" or "28 September – 3 October 2026" if the week spans two months
        const sameMonth = weekStart.getMonth() === saturday.getMonth();
        const from = sameMonth ? weekStart.getDate() : `${weekStart.getDate()} ${monthName(weekStart)}`;
        weekRangeLabel.textContent = `${from} – ${saturday.getDate()} ${monthName(saturday)} ${saturday.getFullYear()}`;
        weekNumberLabel.textContent = `Week ${weekNumber(weekStart)}`;

        // The month shown on the left = that of the Thursday of the week (where most days fall)
        renderMonth(addDays(weekStart, 3));
        loadSlots();
    };

    /* ---------- Month mini-calendar ---------- */

    const renderMonth = (refDate) => {
        if (!miniCal) return;

        monthLabel.textContent = monthName(refDate);
        yearLabel.textContent = refDate.getFullYear();

        const firstOfMonth = new Date(refDate.getFullYear(), refDate.getMonth(), 1);
        const lastOfMonth = new Date(refDate.getFullYear(), refDate.getMonth() + 1, 0);
        const weekEnd = addDays(weekStart, 6);

        miniCal.innerHTML = '';

        ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach(letter => {
            const head = document.createElement('span');
            head.className = 'minical__head';
            head.textContent = letter;
            miniCal.appendChild(head);
        });

        // Start on the Monday of the 1st week and end on the Sunday of the last one
        for (let date = mondayOf(firstOfMonth); date <= lastOfMonth || date.getDay() !== 1; date = addDays(date, 1)) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'minical__day';
            button.textContent = date.getDate();
            button.setAttribute('aria-label', date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));

            if (date.getMonth() !== refDate.getMonth()) button.classList.add('minical__day--out');
            if (date >= weekStart && date <= weekEnd) button.classList.add('minical__day--week');
            if (sameDay(date, today)) button.classList.add('minical__day--today');

            const clicked = date;
            button.addEventListener('click', () => {
                weekStart = mondayOf(clicked);
                renderWeek();
            });

            miniCal.appendChild(button);
        }
    };

    document.getElementById('agendaPrev')?.addEventListener('click', () => {
        weekStart = addDays(weekStart, -7);
        renderWeek();
    });

    document.getElementById('agendaNext')?.addEventListener('click', () => {
        weekStart = addDays(weekStart, 7);
        renderWeek();
    });

    document.getElementById('agendaToday')?.addEventListener('click', () => {
        weekStart = mondayOf(today);
        renderWeek();
    });

    /* ---------- Booking window ---------- */

    const dialog = document.getElementById('bookingDialog');

    let openBooking;
    if (dialog) {
        const form = document.getElementById('bookingForm');
        const done = document.getElementById('bookingDone');
        const title = document.getElementById('bookingTitle');
        const meta = document.getElementById('bookingMeta');
        const summary = document.getElementById('bookingSummary');
        let current = null;

        openBooking = (slot) => {
            const { day, start, end } = slot.dataset;
            const date = addDays(weekStart, Number(day) - 1);
            current = {
                id: Number(slot.dataset.id),
                tutor: slot.querySelector('.slot__name').textContent,
                subject: slot.querySelector('.slot__subject').textContent,
                when: `${date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} · ${start} – ${end}`,
            };

            title.textContent = current.tutor;
            meta.textContent = `${current.subject} · ${current.when}`;
            form.reset();
            form.hidden = false;
            done.hidden = true;
            dialog.showModal();
        };

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submit = form.querySelector('[type=submit]'); submit.disabled = true;
            try {
                await api('/api/bookings', {method:'POST',body:JSON.stringify({session_id:current.id,topic:form.elements.topic.value.trim(),year:form.elements.year.value})});
                summary.textContent = `${current.subject} with ${current.tutor}, ${current.when}.`;
                form.hidden = true; done.hidden = false; loadSlots();
            } catch(error) { alert(error.message); if(error.status===401) location.href='/pages/login.html'; if(error.status===409) loadSlots(); }
            finally { submit.disabled=false; }
        });

        document.getElementById('bookingClose').addEventListener('click', () => dialog.close());
        document.getElementById('bookingOk').addEventListener('click', () => dialog.close());

        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) dialog.close();
        });
    }

    const buttons = [...(filters?.querySelectorAll('.agenda__subject') || [])];
    let selected='all', request=0;
    function applyFilter(){
        const slots=[...calendar.querySelectorAll('.slot')];
        buttons.forEach(b=>{const key=b.dataset.filter; b.querySelector('.agenda__subject-count').textContent=slots.filter(x=>key==='all'||x.dataset.subject===key).length; b.classList.toggle('agenda__subject--active',key===selected); b.setAttribute('aria-pressed',String(key===selected));});
        slots.forEach(x=>x.classList.toggle('is-hidden',selected!=='all'&&x.dataset.subject!==selected));
        count.textContent=`${slots.filter(x=>!x.classList.contains('is-hidden')).length} slots available this week`;
    }
    buttons.forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.filter;applyFilter();}));
    const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    async function loadSlots(){
        const id=++request; calendar.querySelectorAll('.slot').forEach(x=>x.remove()); count.textContent='Loading sessions…';
        try{
            const rows=await api(`/api/sessions?from=${dateKey(weekStart)}&to=${dateKey(addDays(weekStart,6))}`);
            if(id!==request)return;
            for(const r of rows){
                const day=Math.round((Date.parse(r.start_time.slice(0,10))-Date.parse(dateKey(weekStart)))/86400000)+1;
                const start=r.start_time.slice(11,16),end=r.end_time.slice(11,16),subject=r.category_type;
                if(day<1||day>6||toRow(start)<2||toRow(end)>26||toRow(end)<=toRow(start))continue;
                const x=document.createElement('article'); x.className='slot slot--'+subject; Object.assign(x.dataset,{day,start,end,subject,id:r.session_id}); x.style.gridColumn=day+1;x.style.gridRow=`${toRow(start)} / ${toRow(end)}`;
                x.append(el('p',`${start} – ${end}`,'slot__time'),el('h3',r.tutor,'slot__name'),el('p',r.skill_name,'slot__subject'));x.tabIndex=0;x.setAttribute('role','button');x.addEventListener('click',()=>openBooking(x));x.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openBooking(x);}});calendar.append(x);
            } applyFilter();
        }catch(e){if(id===request)count.textContent=e.message;}
    }
    renderWeek();
});

async function api(url,options={}){const response=await fetch(url,{...options,headers:{'Content-Type':'application/json',...options.headers}});const data=await response.json();if(!response.ok){const e=new Error(data.error||'Request failed');e.status=response.status;throw e;}return data;}
function el(tag,text,cls){const x=document.createElement(tag);x.textContent=text??'';if(cls)x.className=cls;return x;}
document.addEventListener('DOMContentLoaded',async()=>{
 const nav=document.getElementById('mainNav');if(nav){const link=el('a','Sign in','nav__link');link.href='/pages/login.html';nav.append(link);const booked=el('a','My bookings','nav__link');booked.href='/pages/booked.html';nav.append(booked);const skillsLink=el('a','Skills','nav__link');skillsLink.href='/pages/types.html';nav.append(skillsLink);try{const me=await api('/api/me');link.textContent='Sign out';link.href='#';link.onclick=async e=>{e.preventDefault();try{await api('/api/logout',{method:'POST'});location.href='/';}catch(err){alert(err.message);}};}catch{}}
 const list=document.querySelector('.tutor-list');if(list){try{for(const t of await api('/api/tutors')){const a=el('article','','tutor'),info=el('div','','tutor__info');info.append(el('p',t.skill_name,'tutor__subject'),el('h2',t.full_name,'tutor__name'),el('p',t.description,'tutor__description'));a.append(el('div','','tutor__photo'),info);list.append(a);}if(!list.children.length)list.textContent='No tutors yet.';}catch(e){list.textContent=e.message;}}
 const ledger=document.getElementById('ledger');if(ledger){try{const [me,rows]=await Promise.all([api('/api/me'),api('/api/transactions')]);document.querySelector('.statement__holder').textContent=me.full_name;document.querySelector('.statement__account').textContent='Account no. '+me.account_number;const vals=document.querySelectorAll('.summary__value');const month=new Date().toISOString().slice(0,7);const current=rows.filter(r=>r.transaction_date.startsWith(month));const gain=current.reduce((s,r)=>s+Math.max(0,Number(r.amount)),0),loss=current.reduce((s,r)=>s+Math.min(0,Number(r.amount)),0);[Number(me.current_balance),gain,loss,gain+loss].forEach((v,i)=>vals[i].textContent=v.toFixed(2)+' Cd');document.querySelector('.statement__dates').textContent=month+' (summary); all transactions below';const body=ledger.tBodies[0];for(const r of rows){const tr=el('tr');tr.dataset.type=Number(r.amount)>=0?'gain':'loss';[r.transaction_date,r.description,r.category,Number(r.amount)<0?r.amount:'',Number(r.amount)>=0?r.amount:'',r.balance_after].forEach(v=>tr.append(el('td',v)));body.append(tr);}if(!rows.length){const tr=el('tr'),td=el('td','No transactions yet.');td.colSpan=6;tr.append(td);body.append(tr);}}catch(e){if(e.status===401)location.href='/pages/login.html';else ledger.before(el('p',e.message));}}
 const bookings=document.getElementById('myBookings');if(bookings){try{const rows=await api('/api/bookings');for(const r of rows){const a=el('article','','card');a.append(el('h2',r.skill_name+' — '+r.tutor,'card__title'),el('p',r.start_time+' UTC – '+r.end_time+' UTC'),el('p',r.status+' · '+(r.topic||'')));bookings.append(a);}if(!rows.length)bookings.textContent='No bookings yet.';}catch(e){if(e.status===401)location.href='/pages/login.html';else bookings.textContent=e.message;}}
 const skills=document.getElementById('skillsList');if(skills){try{for(const r of await api('/api/skills'))skills.append(el('p',r.skill_name,'card'));}catch(e){skills.textContent=e.message;}}
 const login=document.getElementById('authForm');if(login){const mode=document.getElementById('authMode'),name=document.getElementById('authName');mode.onchange=()=>{name.hidden=mode.value==='login';name.querySelector('input').required=mode.value==='register';};mode.onchange();login.onsubmit=async e=>{e.preventDefault();const button=login.querySelector('button');button.disabled=true;try{await api('/api/'+mode.value,{method:'POST',body:JSON.stringify({name:login.elements.fullName.value,email:login.elements.email.value,password:login.elements.password.value})});location.href='/pages/Account.html';}catch(e){document.getElementById('authError').textContent=e.message;}finally{button.disabled=false;}};}
});
