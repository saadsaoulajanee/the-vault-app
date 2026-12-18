// The Vault • Midnight Premiere
const byId=id=>document.getElementById(id);
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const todayKey=()=>localISODate(new Date());
const paths={
 home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3z',
 episodes:'M3 5h18v15H3z M3 9h18M8 5 5 9m9-4-3 4m9-4-3 4M10 12l5 2.5L10 17z',
 guests:'M15 20v-1a6 6 0 0 0-12 0v1M9 10a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7M16 4q6 3 0 6m1 4q4 1 4 6',
 interview:'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-4 0h8',
 hub:'M3 7l13-4 1 3M3 9h18v3a3 3 0 0 0 0 6v2H3v-2a3 3 0 0 0 0-6zM15 11v2m0 3v2',
 day:'M3 6h18v15H3zM7 3v5m10-5v5M3 11h18m-13 5 3 2 5-5',
 kpis:'M4 20V10m8 10V4m8 16v-7',budget:'M19 5A9 9 0 1 0 19 19M3 10h12M3 14h10',
 venues:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 more:'M4 12h.2M12 12h.2M20 12h.2',plus:'M4 12h16M12 4v16',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 moon:'M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 tools:'M3 6h4m4 0h10M3 18h10m4 0h4M7 4h4v4H7zM13 16h4v4h-4z',
 play:'M6 4v16l13-8z',arrow:'M3 12h17m-7-7 7 7-7 7',list:'M4 6h16M4 12h16M4 18h16',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 board:'M4 4v16M12 4v10M20 4v13',check:'M4 12l5 5L20 6',sync:'M3 9a9 9 0 0 1 16-3l2 3m0-5v5h-5M21 15a9 9 0 0 1-16 3l-2-3m0 5v-5h5',
 game:'M6 6h12q3 0 4 12-1 4-6-2H8q-5 6-6 2Q3 6 6 6M6 11h4m-2-2v4m7-2h.2m2.8 2h.2',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',edit:'M4 16 17 3l4 4-13 13-5 1zM14 6l4 4',close:'M5 5l14 14M5 19 19 5'
};
function icon(k){
 return `<svg class="vi" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${k==='more'?4:1.8}"><path d="${paths[k]||paths.list}"/></svg>`;
}
const navText={home:'Home',episodes:'Episodes',guests:'Guests',interview:'Studio',hub:'Conventions',day:'Day',kpis:'KPIs',budget:'Budget',venues:'Venues',more:'More'};
function syncBadge(label){
 const el=byId('syncStatus'),busy=/syncing|connecting/i.test(label),ok=/synced|uploaded|downloaded|complete|live update|version kept/i.test(label);
 el.dataset.sync=busy?'busy':ok?'done':'';
 el.innerHTML=(busy?icon('sync'):ok?icon('check'):'')+esc(label);
}
function decorate(root){
 const keys={'🔎':'search','🚪':'venues','🖼':'grid','✈':'venues','🎤':'interview','🔗':'arrow','👥':'guests','▣':'episodes','🔊':'interview','☆':'star','★':'star','＋':'plus','🎬':'episodes','🎥':'episodes','🎲':'game','🧳':'list','👤':'guests','⚙':'tools','✏':'edit','📝':'edit','📊':'kpis','📍':'venues','✨':'star','▶':'play','🔍':'search','📅':'day','⭐':'star','💶':'budget','☷':'interview','✧':'hub','◎':'interview','✦':'star','✅':'check'};
 for(const el of root.querySelectorAll('button,.eyebrow,h2,h3')){
  const t=el.firstChild;if(t?.nodeType!==3||el.querySelector('.vi'))continue;
  const k=Array.from(t.data.trimStart())[0];if(!keys[k]||t.data.trim()===k)continue;
  t.data=t.data.trimStart().slice(k.length).replace(/^\uFE0F/,'');
  el.insertAdjacentHTML('afterbegin',icon(keys[k]));
 }
}
function tintTheme(){byId('themeBtn').innerHTML=icon(document.body.dataset.theme==='dark'?'sun':'moon')}
function startPremiere(){
 for(const b of document.querySelectorAll('#nav button,#mobileNav button')){
  const k=b.dataset.view||'more';b.innerHTML=icon(k)+'<span>'+navText[k]+'</span>';
 }
 byId('searchVaultBtn').innerHTML=icon('search');byId('vaultToolsBtn').innerHTML=icon('tools');
 byId('closemodal').innerHTML=icon('close');byId('closemodal').setAttribute('aria-label','Close');
 byId('syncStatus').onclick=openAccountSync;
 byId('syncStatus').tabIndex=0;byId('syncStatus').onkeydown=ev=>{if(ev.key==='Enter')openAccountSync()};
 document.body.insertAdjacentHTML('beforeend',`<button id="quickCreate" aria-label="Create" onclick="quickCreate()">${icon('plus')}</button><div id="notice" role="status"></div>`);
 const mode=localStorage.getItem('vaultLayout');
 if(['gallery','list','kanban'].includes(mode))episodesMode=mode;
 autoDay();
 setInterval(()=>{if(view==='day')refreshRibbon();autoDay()},30000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)autoDay()});
 document.addEventListener('change',ev=>{if(ev.target.type==='checkbox'&&ev.target.checked)pulse()});
 document.addEventListener('error',ev=>{const img=ev.target;if(img.matches?.('.art img,.portraits img,.coverArt'))img.remove()},true);
}
let lastView='',noticeTimer;
function notifyVault(s){
 const el=byId('notice');el.textContent=s;el.classList.add('visible');clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>el.classList.remove('visible'),2300);
}
function pulse(){if(!reduced()&&navigator.userActivation?.hasBeenActive)navigator.vibrate?.(14)}
function afterView(){
 const root=byId('main');
 document.body.dataset.view=view;tintTheme();decorate(root);
 const mobile=byId('mobileNav'),idx=[...mobile.children].findIndex(x=>x.dataset.view===view);
 mobile.style.setProperty('--pos',idx<0?4:idx);
 mobile.lastElementChild.classList.toggle('active',idx<0);
 if(!reduced()&&lastView!==view)root.animate([{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:225});
 lastView=view;
 if(view==='home'&&!reduced())for(const el of root.querySelectorAll('[data-count]')){
  const start=performance.now();requestAnimationFrame(function tick(t){const p=Math.min(1,Math.max(0,(t-start)/420));el.textContent=Math.round(+el.dataset.count*(1-(1-p)**3));if(p<1)requestAnimationFrame(tick)});
 }
 if(view==='day')refreshRibbon();
 if(view==='interview'&&byId('interviewElapsed'))paintInterviewTimer();
}
function quickCreate(){
 showModal('Create',`<div class="vmenu">${[['episodes','Episode','newEpisode()'],['guests','Guest','addGuest()'],['hub','Convention','editConvention()'],['play','Content video','quickVideo()']].map(([k,name,fn])=>`<button class="btn secondary" onclick="${fn}">${icon(k)} ${name}</button>`).join('')}</div>`);
}
function quickVideo(){
 showModal('Choose a convention',`<div class="vmenu">${db.conventions.map(c=>`<button class="btn secondary" onclick="editContentVideo('${esc(c.id)}')">${esc(c.name)}</button>`).join('')||'<button class="btn blue" onclick="editConvention()">Create a convention first</button>'}</div>`);
}
function expandCard(id){
 const from=[...document.querySelectorAll('[data-ep]')].find(x=>x.dataset.ep===id)?.getBoundingClientRect();
 const modal=document.querySelector('.modal'),to=modal.getBoundingClientRect();
 if(!from||reduced())return;
 modal.animate([{transform:`translate(${from.x-to.x+(from.width-to.width)/2}px,${from.y-to.y+(from.height-to.height)/2}px) scale(.38)`,opacity:.2},{transform:'none',opacity:1}],{duration:240,easing:'ease-out'});
}
function episodeSaved(e,old){
 try{localStorage.setItem('vaultLastEdit',e.id)}catch{}
 pulse();
 if(view==='home')render();
 if(e.status!==8||old.status===8)return;
 notifyVault('Published · '+e.guest);
 if(reduced())return;
 for(let i=0;i<32;i++){
  const fleck=document.createElement('i');fleck.className='fleck';document.body.appendChild(fleck);
  fleck.animate([{transform:'none'},{opacity:0,transform:`translate(${Math.random()*480-240}px,${-50-Math.random()*320}px) rotate(270deg)`}],{duration:850+Math.random()*450}).onfinish=()=>fleck.remove();
 }
}
function art(e,thumbnail=false){
 const key=ytId(e.longLink),thumb=safeGuestUrl(e.thumbnailUrl)||(/^[\w-]{11}$/.test(key)?'https://i.ytimg.com/vi/'+key+'/hqdefault.jpg':'');
 const guests=episodeGuestIds(e).map(id=>db.guests.find(g=>g.id===id)).filter(Boolean);
 const faces=thumbnail&&thumb?[{photo:thumb,name:e.guest}]:guests.length?guests:[{name:e.guest}];
 return `<div class="art" aria-hidden="true">${faces.slice(0,4).map(g=>`<div><span>${esc(textInitials(g.name||'The Vault'))}</span>${safeGuestUrl(g.photo)?`<img loading="lazy" src="${esc(safeGuestUrl(g.photo))}" alt="" style="object-position:${Number(g.photoX??50)}% ${Number(g.photoY??50)}%;transform:scale(${Number(g.photoZoom??1)});transform-origin:${Number(g.photoX??50)}% ${Number(g.photoY??50)}%">`:''}</div>`).join('')}</div>`;
}
function badge(e){
 const s=stageOf(e),n=STAGES.findIndex(([i])=>i===s);
 return `<span class="vstage" data-stage="${s}">${STAGE_NAMES.get(s)}</span>${n<7?`<span class="segments" aria-label="${n} of 6 stages complete">${Array.from({length:6},(_,i)=>`<i class="${i<n?'filled':''}"></i>`).join('')}</span>`:''}`;
}
function episodeCard(e){
 const id=esc(e.id),cancelled=stageOf(e)===10,link=safeGuestUrl(e.longLink);
 return `<article class="episode vepisode ${cancelled?'dim':''}" data-ep="${id}" tabindex="0" onclick="openEpisode('${id}')" onkeydown="if(event.target===this&&event.key==='Enter')this.click()">
 <div class="poster">${art(e,stageOf(e)===8)}<span class="serial">${cancelled?'×':'#'+esc(e.number)}</span></div>
 <div class="details"><h3>${esc(e.guest||'Untitled')}</h3><div class="smalltext">${esc(conv(e.conventionId)?.name||'TBD')} · ${cancelled?'Unscheduled':fmt(e.date)}</div>
 <div class="smalltext">${e.questions?.length||0} questions · ${isInterviewPlanned(e)?'Interview planned':'Invited only'}</div>${badge(e)}</div>
 <div class="moreTools" onclick="event.stopPropagation()">${link?`<a href="${esc(link)}" class="watch" target="_blank" rel="noopener" aria-label="Watch ${esc(e.guest)}">${icon('play')} Watch</a>`:''}<button aria-label="Episode actions" onclick="episodeMenu('${id}')">${icon('more')}</button></div></article>`;
}
function episodeMenu(id){
 const e=topicEpisode(id);if(!e)return;
 showModal(e.guest,`<div class="vmenu"><button class="btn blue" onclick="openEpisode('${id}')">${icon('edit')} Edit episode</button><button class="btn secondary" onclick="closeModal();openScheduledInterview('${id}')">${icon('interview')} Open Studio</button><button class="btn secondary" onclick="openProductionLog('${id}')">Footage & notes</button></div><h3>Production status</h3><div class="vmenu">${STAGES.map(([s,label])=>`<button class="btn ${s===stageOf(e)?'blue':'secondary'}" onclick="closeModal();changeEpisodeStatus('${id}',${s})">${label}</button>`).join('')}</div>`);
}
function episodes(){
 const all=[...db.episodes].sort((a,b)=>b.number-a.number);
 return `<section class="hero"><div><div class="eyebrow">Production</div><h1>Episodes</h1><p class="sub">Interviews planned · ${all.filter(e=>stageOf(e)!==10&&isInterviewPlanned(e)).length} · ${all.filter(e=>stageOf(e)!==10&&!isInterviewPlanned(e)).length} invited only</p></div><button class="btn blue" onclick="newEpisode()">＋ New episode</button></section>
 <div class="switcher">${[['gallery','grid','Grid'],['list','list','List'],['kanban','board','Board']].map(([mode,k,l])=>`<button aria-pressed="${mode===episodesMode}" onclick="setEpisodesMode('${mode}')">${icon(k)} ${l}</button>`).join('')}</div>
 ${!all.length?'<p class="empty">Create your first episode to start production.</p>':episodesMode==='kanban'?`<div class="episode-kanban">${STAGES.map(([s,label])=>{
 const cards=all.filter(e=>stageOf(e)===s);
 return `<section class="kanban-lane" data-status="${s}"><div class="kanban-head"><span class="vstage" data-stage="${s}">${label}</span> ${cards.length}</div><div class="stack">${cards.map(episodeCard).join('')}</div></section>`}).join('')}</div>`:`<div class="v${episodesMode}">${all.map(episodeCard).join('')}</div>`}`;
}
function setEpisodesMode(mode){episodesMode=mode;localStorage.setItem('vaultLayout',mode);render()}

const tasksByStage={0:'Research the guest',20:'Finish questions',1:'Film interview',3:'Finish editing',4:'Schedule release',5:'Publish episode'};
function filmingDate(e){
 const c=conv(e.conventionId);return e.interviewDate||(e.interviewDay&&c?.startDate?plannerDate(c,e.interviewDay):'');
}
function deadline(e){
 if(stageOf(e)===3&&e.editDate)return e.editDate;
 const d=filmingDate(e);return [0,20,1].includes(stageOf(e))&&d?d:e.date;
}
function until(date,referenceDay=todayKey()){
 if(!episodeScheduleDate(date))return 'TBD';
 const days=Math.round((Date.parse(date)-Date.parse(referenceDay))/86400000);
 return days<0?`${-days}d overdue`:days===0?'Today':days===1?'Tomorrow':`In ${days} days`;
}
function portraits(guests){
 return `<div class="portraits">${guests.slice(0,6).map(g=>`<span title="${esc(g.name)}">${esc(textInitials(g.name))}${safeGuestUrl(g.photo)?`<img loading="lazy" src="${esc(safeGuestUrl(g.photo))}" alt="">`:''}</span>`).join('')}${guests.length>6?`<span>+${guests.length-6}</span>`:''}</div>`;
}
function conventionArt(c){
 return safeGuestUrl(c.cover)?`<img class="coverArt" src="${esc(safeGuestUrl(c.cover))}" alt="">`:'';
}
function weekView(active){
 return `<div class="week">${Array.from({length:7},(_,i)=>{
 const iso=addReleaseDays(todayKey(),i),date=new Date(iso+'T12:00:00');
 const events=active.flatMap(e=>[[e.date,'Release'],[filmingDate(e),'Film'],[e.editDate,'Edit']].filter(([d])=>d===iso).map(([,label])=>({e,label})));
 return `<div><small>${date.toLocaleDateString('en-GB',{weekday:'short'})}</small><b>${date.getDate()}</b>${events.map(({e,label})=>`<button data-kind="${label}" onclick="openEpisode('${esc(e.id)}')" title="${esc(e.guest)}">${label} #${e.number}</button>`).join('')}</div>`;
 }).join('')}</div>`;
}
function home(){
 const active=db.episodes.filter(e=>![8,9,10].includes(stageOf(e))).sort((a,b)=>String(a.date).localeCompare(b.date));
 const upcoming=conventionDateGroups().upcoming[0],release=active[0];
 const priorities=[...active].sort((a,b)=>String(deadline(a)).localeCompare(deadline(b)));
 const guest=priorities.filter(e=>[0,20,1].includes(stageOf(e))&&isInterviewPlanned(e)&&filmingDate(e)>=todayKey()).sort((a,b)=>(filmingDate(a)+(a.time||'24')).localeCompare(filmingDate(b)+(b.time||'24')))[0];
 const recent=[...db.episodes].filter(e=>stageOf(e)===8).sort((a,b)=>b.number-a.number)[0];
 const featured=guest||release,last=topicEpisode(localStorage.getItem('vaultLastEdit'));
 const hour=new Date().getHours(),greeting=hour<12?'morning':hour<18?'afternoon':'evening';
 const stats=[['Episodes',db.episodes.length],['In production',active.length],['Published',db.episodes.filter(e=>stageOf(e)===8).length],['Guests',db.guests.length]];
 const remaining=release?STAGES.slice(STAGES.findIndex(([id])=>id===stageOf(release)),6).map(([id])=>tasksByStage[id]):[];
 return `<div class="greeting"><h2>Good ${greeting}, Saad</h2><span>${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}</span></div>
 <div class="heroPair"><section class="feature">${featured?art(featured):'<div class="vaultMark" aria-hidden="true">V</div>'}<div class="featureCopy"><div class="kicker">${guest?'Next interview':featured?'In production':'The Vault'} ${featured?' / EP '+featured.number:''}</div>
 <h1>${esc(featured?.guest||'Your next conversation')}</h1>
 <p>${guest?esc([conv(guest.conventionId)?.name,fmt(filmingDate(guest)),guest.time].filter(Boolean).join(' · ')):release?tasksByStage[stageOf(release)]:'Start with an episode or a guest.'}</p>
 <button class="btn blue" onclick="${featured?`openScheduledInterview('${esc(featured.id)}')`:'newEpisode()'}">${icon(featured?'interview':'plus')} ${featured?'Open Studio':'New episode'}</button></div></section>
 <section class="card nextRelease"><div class="kicker">${!release&&recent?'Latest publication':'Next publication'}</div>${release?`<button onclick="openEpisode('${esc(release.id)}')">${art(release,true)}<strong>${esc(release.guest)}</strong><span>${until(release.date,releaseWindow().day)} · ${fmt(release.date)} · 18:30 Paris</span></button><details><summary>${remaining.length} tasks left</summary>${remaining.map(t=>`<div>${t}</div>`).join('')}</details>`:recent?`<button onclick="openEpisode('${esc(recent.id)}')">${art(recent,true)}<strong>${esc(recent.guest)}</strong><span>Published · ${fmt(recent.date)}</span></button>`:'<p>No pending releases.</p><button class="btn secondary" onclick="newEpisode()">Plan a release</button>'}</section></div>
 <section class="metrics">${stats.map(([name,n])=>`<div><b data-count="${n}">${n}</b><span>${name}</span></div>`).join('')}</section>
 <div class="daily"><section class="card"><div class="sectionhead"><h2>Today's priorities</h2><button class="btn secondary small" onclick="go('episodes')">All episodes ${icon('arrow')}</button></div>
 ${priorities.slice(0,4).map(e=>`<button class="taskline" onclick="openEpisode('${esc(e.id)}')"><span>#${e.number}</span><div><b>${esc(e.guest)}</b><small>${tasksByStage[stageOf(e)]}</small></div><small>${until(deadline(e))}</small></button>`).join('')||'<p class="smalltext">No open tasks.</p>'}
 ${last?`<button class="resume" onclick="openEpisode('${esc(last.id)}')">Resume editing · ${esc(last.guest)} ${icon('arrow')}</button>`:''}</section>
 <section class="card nextEvent">${upcoming?`${conventionArt(upcoming)}<div class="kicker">${esc(org(upcoming.organizerId))}</div><h2>${esc(upcoming.name)}</h2>${conventionCountdown(upcoming)}${portraits(db.guests.filter(g=>upcoming.guestIds?.includes(g.id)))}<button class="btn secondary" onclick="goToConventionDay('${esc(upcoming.id)}')">View day ${icon('arrow')}</button>`:'<h2>No upcoming dates</h2><button class="btn secondary" onclick="editConvention()">Add convention</button>'}</section></div>
 <section class="card strip"><h2>Next seven days</h2>${weekView(active)}</section>
 <section class="card strip"><h2>Release timeline</h2><p class="smalltext">18:30 Paris time</p><div class="releases">${active.map(e=>`<button onclick="openEpisode('${esc(e.id)}')"><small>${fmt(e.date)} · #${e.number}</small><strong>${esc(e.guest)}</strong>${badge(e)}</button>`).join('')||'No pending releases'}</div></section>`;
}
function conventionTile(c,lineup,es,done,cancel){
 const id=esc(c.id),tasks=[...(db.checklistTemplate||[]).map((_,i)=>({done:c.checklist?.[i]})),...(c.preConTasks||db.taskTemplates?.preCon||DEFAULT_PRECON_TASKS),...(c.setupTasks||db.taskTemplates?.setup||DEFAULT_SETUP_TASKS)];
 const rate=Math.round(tasks.filter(t=>t.done).length*100/(tasks.length||1));
 return `<article class="card eventTile">
 ${conventionArt(c)}<div class="sectionhead"><div class="kicker">${esc(org(c.organizerId))}</div><button class="btn secondary small" onclick="editConvention('${id}')">${icon('edit')} Edit</button></div>
 <h2>${esc(c.name)}</h2><div class="smalltext">${esc(conventionDateLabel(c))} · ${es.length} interview${es.length===1?"":"s"}</div>
 <div class="eventState">${c.startDate?conventionCountdown(c):''}${lineup.length?portraits(lineup):'<span>No guests added yet</span>'}</div>
 <details><summary>${lineup.length} guests · ${rate}% prepared</summary>
 <progress aria-label="Preparation" max="100" value="${rate}"></progress><p>${done} published · ${cancel} cancelled · ${es.length-done-cancel} active</p>
 <div class="lineup">${lineup.map(g=>`<button onclick="editGuest('${esc(g.id)}')">${esc(g.name)}</button>`).join('')}</div>
 <button class="btn danger small" onclick="delConvention('${id}')">Delete convention</button></details>
 <div class="eventActions"><button class="btn secondary small" onclick="managePanels('${id}')">Activities</button><button class="btn secondary small" onclick="manageContent('${id}')">Content · ${conventionVideos(c).length}</button><button class="btn secondary small" onclick="manageConventionGuests('${id}')">Guests</button></div></article>`;
}
function flagClashes(slots){
 const timed=slots.filter(x=>x.time);
 for(let i=0;i<timed.length;i++){
  const a=timed[i];for(const b of timed.slice(i+1)){
   if(b.time<(a.endTime<a.time?'24:00':a.endTime))a.clash=b.clash=true;
  }
 }
}
function dayRibbon(c,day){
 return `<aside class="ribbon" data-event="${esc(c.id)}" data-day="${day}"><div id="nowNext"></div><div class="slotRail"></div></aside>`;
}
function refreshRibbon(){
 const el=document.querySelector('.ribbon');if(!el)return;
 const c=conv(el.dataset.event),day=el.dataset.day;if(!c)return;const slots=dayScheduleData(c.id,day).filter(x=>x.time);
 flagClashes(slots);
 const today=plannerDate(c,day),live=today===todayKey(),time=new Date().toTimeString().slice(0,5);
 const current=live&&slots.find(x=>x.time<=time&&(x.endTime>time||x.endTime<x.time)),next=slots.find(x=>!today||today>todayKey()||(live&&x.time>time));
 const title=e=>e?esc(e.time+' · '+e.title):'—';
 byId('nowNext').innerHTML=`<span><b>${live?'Now':day}</b> ${live?title(current):fmt(today)}</span><span><b>Next</b> ${title(next)}</span>`;
 const rail=el.querySelector('.slotRail');
 if(!rail.children.length)slots.forEach(s=>{
  const b=document.createElement('button');b.className=s.clash?'collision':'';b.textContent=(s.clash?'Conflict · ':'')+s.time+' '+s.title;
  b.onclick=()=>{const row=Array.from(document.querySelectorAll('[data-slot]')).find(el=>el.dataset.slot===String(s.id));row?.scrollIntoView({block:'center',behavior:reduced()?'instant':'smooth'})};rail.appendChild(b);
 });
}
function dayDefault(){
 const {upcoming,undated,past}=conventionDateGroups();
 return upcoming[0]||undated[0]||past[0];
}
function eventDay(c){
 if(!c?.startDate)return 'Saturday';
 return plannerDate(c,'Sunday')===todayKey()||new Date(c.startDate+'T12:00:00').getDay()===0?'Sunday':'Saturday';
}
function chooseDay(){
 const c=dayDefault();window.dayConvention=c?.id||'';
 window.dayMode=eventDay(c);
}
function autoDay(){
 const c=conventionDateGroups().upcoming[0],key=todayKey();
 if(!c||c.startDate>key||view!=='home'||document.querySelector('.modalback.show')||sessionStorage.getItem('vaultDay')===key)return;
 sessionStorage.setItem('vaultDay',key);chooseDay();view='day';if(lastView&&!applyingRemote)render();
}
function topicMeter(t){
 return `<progress aria-label="Topic progress" value="${t.qs.filter(q=>q.asked).length}" max="${t.qs.length||1}"></progress>`;
}

function reflowCards(){
 if(reduced())return ()=>{};
 const list=()=>Array.from(document.querySelectorAll('[data-ep],[data-question]'));
 const key=x=>x.dataset.ep||x.dataset.question;
 const positions=new Map(list().map(x=>[key(x),x.getBoundingClientRect()]));
 const scrolls=['.episode-kanban','.question-library-scroll'].map(selector=>[selector,document.querySelector(selector)?.scrollLeft,document.querySelector(selector)?.scrollTop]);
 return ()=>{
  for(const [selector,left,top] of scrolls)document.querySelector(selector)?.scrollTo(left||0,top||0);
  for(const x of list()){
   const a=positions.get(key(x)),b=x.getBoundingClientRect();
   if(a&&(a.x!==b.x||a.y!==b.y))x.animate([{transform:`translate(${a.x-b.x}px,${a.y-b.y}px)`},{transform:'none'}],{duration:240,easing:'ease-out'});
  }
 };
}
