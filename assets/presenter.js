// The same clock and question IDs are shared between the checklist and Presenter.
let liveCue=null,gameReturn=null,wakeHandle=null;
function countdown(el,id){
 const e=topicEpisode(id);if(!e)return;
 const configured=Number(e.cueMinutes)||parseFloat(e.duration);
 const minutes=Number.isFinite(configured)&&configured>0?configured:7;
 const remaining=Math.ceil((minutes*60000-timerElapsed(timerStore()[id]))/1000);
 const n=Math.abs(remaining);
 el.textContent=(remaining<0?'+':'')+String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
 el.dataset.clock=remaining<30?'red':remaining<=60?'orange':remaining<=180?'gold':'normal';
 el.title=remaining<0?'Over time':'Time remaining';
}
function tickPresenter(){
 const label=byId('cueTime');if(!label||!liveCue)return;
 countdown(label,liveCue.id);
 byId('cueRun').textContent=timerStore()[liveCue.id]?.runningSince?'Pause':timerStore()[liveCue.id]?.elapsedMs?'Resume':'Start';
}
setInterval(()=>{
 if(!window.__vaultTimerInterval&&(liveCue||byId('interviewElapsed')))paintInterviewTimer();
},1000);
function momentsPanel(e){
 return e.moments?.length?`<details class="moments"><summary>Marked moments · ${e.moments.length}</summary>${e.moments.map(m=>`<p><b>${esc(m.time)}</b> · ${esc(m.text)}</p>`).join('')}</details>`:'';
}
async function setAwake(on){
 if(!liveCue)return;
 const session=liveCue;
 if(on&&!navigator.wakeLock){cueMessage('Screen lock unavailable on this device');return}
 session.awake=on;
 if(!on){wakeHandle?.release();wakeHandle=null}
 else try{
  const lock=await navigator.wakeLock.request('screen');
  if(session!==liveCue||!session.awake){lock.release();return}
  wakeHandle=lock;
  lock.addEventListener('release',()=>{if(wakeHandle===lock){wakeHandle=null;byId('cueWake')?.setAttribute('aria-pressed','false')}});
 }catch{session.awake=false;cueMessage('Screen lock unavailable on this device')}
 byId('cueWake')?.setAttribute('aria-pressed',String(!!wakeHandle));
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&liveCue?.awake&&!wakeHandle)setAwake(true)});
function cueMessage(text){
 const note=byId('cueNote');if(!note)return;note.textContent=text;
 clearTimeout(note.timer);note.timer=setTimeout(()=>note.textContent='',2100);
}
function resumeAfterGame(){
 if(!gameReturn)return;
 const previous=gameReturn;gameReturn=null;
 openInterviewFocusMode(previous.id,previous);
}
function exitCue(forGame=false){
 if(!liveCue)return;
 const session=liveCue;
 if(forGame)gameReturn=session;
 else if(timerStore()[session.id]?.runningSince)pauseInterviewTimer(session.id);
 liveCue=null;wakeHandle?.release();wakeHandle=null;
 const dlg=byId('presenter');
 if(dlg.dataset.full&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 dlg.close();dlg.remove();
 if(forGame)openInterviewGames(session.id);else render();
}
function openInterviewFocusMode(id,previous=null){
 const e=topicEpisode(id);if(!e||liveCue)return;
 activeEpisode=id;e.questions??=[];
 for(const q of e.questions)if(!q.id)q.id=uid();
 liveCue=previous||{id,skips:new Set(),history:[],current:null,urgent:false,awake:false};
 const dlg=document.createElement('dialog');dlg.id='presenter';dlg.setAttribute('aria-label','Interview presenter');
 dlg.innerHTML=`<header><div><div class="kicker">Live studio</div><b>${esc(e.guest)}</b></div><div class="clockline"><button id="cueTime" aria-label="Change countdown minutes" onclick="cueAction('minutes')"></button><button class="btn secondary" id="cueRun" onclick="cueAction('run')">Start</button></div><button class="btn secondary" aria-label="Exit presenter" onclick="exitCue()">${icon('close')}</button></header>
 <section class="cueBody"><nav class="cueOptions"><button onclick="cueAction('urgent')" id="urgent">One minute left</button><button onclick="cueAction('closing')">Go to closing</button><button id="cueWake" aria-pressed="false" onclick="setAwake(!liveCue.awake)">Keep awake</button><button id="fullBtn" onclick="cueFullscreen()">Full screen</button><button onclick="cueAction('reset')">Reset timer</button></nav>
 <div id="cuePage"></div></section>
 <footer><div id="cueNote" role="status"></div><div class="cueActions"><button onclick="cueAction('undo')" id="cueUndo">Undo</button><button onclick="cueAction('skip')" id="cueSkip">Skip</button><button onclick="cueAction('asked')" class="btn blue" id="cueAsked">${icon('check')} Asked</button></div>
 <div class="cueActions tools"><button onclick="cueAction('mark')">Mark moment</button><button onclick="cueAction('add')">Add question</button><button onclick="exitCue(true)">Games</button></div></footer>`;
 document.body.appendChild(dlg);dlg.showModal();
 dlg.oncancel=ev=>{ev.preventDefault();exitCue()};
 byId('fullBtn').hidden=!document.fullscreenEnabled;
 if(liveCue.awake)setAwake(true);
 let down,lastTap=0;
 const surface=byId('cuePage');
 surface.onpointerdown=ev=>{if(ev.isPrimary&&ev.target.closest('.cueText')){down={x:ev.clientX,y:ev.clientY};surface.setPointerCapture(ev.pointerId)}};
 surface.onpointercancel=()=>down=null;
 surface.onpointerup=ev=>{
  if(!down)return;
  const dx=ev.clientX-down.x,dy=ev.clientY-down.y;down=null;
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6){lastTap=0;cueAction(dx>0?'asked':'skip')}
  else if(Math.abs(dx)+Math.abs(dy)<20){
   if(Date.now()-lastTap<320){cueAction('favorite');lastTap=0}else lastTap=Date.now();
  }
 };
 dlg.onkeydown=ev=>{const action={ArrowRight:'asked',ArrowLeft:'skip',ArrowUp:'undo'}[ev.key];if(action&&!ev.repeat){ev.preventDefault();cueAction(action)}};
 drawCue();tickPresenter();
}
async function cueFullscreen(){
 const dlg=byId('presenter');
 // Native dialog remains in the top layer while the document is full screen.
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else{await document.documentElement.requestFullscreen();dlg.dataset.full='true'}
  byId('fullBtn').textContent=document.fullscreenElement?'Windowed':'Full screen';
 }catch{cueMessage('Full screen unavailable')}
}
function cueOrder(e){
 const s=liveCue,available=e.questions.filter(q=>!q.asked&&!s.skips.has(q.id));
 const final=e.questions.find(q=>q.id===e.closingId)||e.questions.at(-1);
 let order=available.filter(q=>q!==final);
 if(s.urgent)order=order.sort((a,b)=>(Number(!!b.priority)*2+Number(!!b.favorite))-(Number(!!a.priority)*2+Number(!!a.favorite))).slice(0,s.wrap?0:1);
 if(available.includes(final))order.push(final);
 const current=order.find(q=>q.id===s.current);
 if(current&&!s.urgent)order=[current,...order.filter(q=>q!==current)];
 return {order,final};
}
function drawCue(){
 const s=liveCue,e=topicEpisode(s.id);if(!e){exitCue();return}
 const {order,final}=cueOrder(e),[q,next]=order;
 s.current=q?.id;
 const group=topicList(e).find(t=>t.id===q?.topicId);
 byId('cueUndo').disabled=!s.history.length;
 byId('cueAsked').disabled=byId('cueSkip').disabled=!q;
 byId('urgent').setAttribute('aria-pressed',String(s.urgent));
 byId('urgent').textContent=s.urgent?'All questions':'One minute left';
 const page=byId('cuePage');
 page.innerHTML=`<div class="kicker">${e.questions.filter(x=>x.asked).length} / ${e.questions.length} asked · ${q&&q===final?'Closing question':s.urgent?'Priority question':esc(group?.name||'Interview')}</div>
 ${q?`<div class="cueText" aria-live="polite">${esc(q.text)}</div><div class="cueFlags">
 <button aria-pressed="${!!q.favorite}" onclick="cueAction('favorite')">${icon('star')} Favourite</button>
 <button aria-pressed="${!!q.priority}" onclick="cueAction('priority')">Priority</button>
 <button aria-pressed="${q===final}" onclick="cueAction('setClosing')">Set as closing</button></div>
 ${next?`<p class="peek"><small>UP NEXT</small>${esc(next.text)}</p>`:''}`:'<h2>End of queue</h2>'}
 ${s.skips.size?`<button onclick="cueAction('review')">Revisit skipped (${s.skips.size})</button>`:''}
 <details class="cueList"><summary>Choose question · set priority and closing</summary>${e.questions.map((x,i)=>`<div><button onclick="cueAction('jump',${i})">${x.asked?'✓ ':''}${esc(x.text)}</button><button aria-pressed="${!!x.priority}" onclick="cueAction('priority',${i})">Priority</button><button aria-pressed="${x===final}" onclick="cueAction('setClosing',${i})">Closing</button></div>`).join('')}</details>${momentsPanel(e)}`;
 page.parentElement.scrollTop=0;
}
function cueAction(action,index){
 const s=liveCue;if(!s)return;
 const e=topicEpisode(s.id);if(!e)return exitCue();
 const q=Number.isInteger(index)?e.questions[index]:e.questions.find(x=>x.id===s.current),t=timerStore()[s.id];
 switch(action){
  case 'run':return t?.runningSince?pauseInterviewTimer(s.id):startInterviewTimer(s.id);
  case 'reset':return resetInterviewTimer(s.id);
  case 'minutes':{
   const n=Number(prompt('Countdown in minutes',e.cueMinutes||parseFloat(e.duration)||7));if(n>0&&n<=720){e.cueMinutes=n;save();tickPresenter()}return;
  }
  case 'urgent':s.urgent=!s.urgent;s.wrap=false;s.current=null;break;
  case 'closing':{
   const final=cueOrder(e).final;
   if(!final||final.asked)return cueMessage('No unanswered closing question');
   s.skips.delete(final.id);s.urgent=s.wrap=true;s.current=null;break;
  }
  case 'asked':case 'skip':
   if(!q)return;
   s.history.push({id:q.id,asked:q.asked,wrap:s.wrap,urgent:s.urgent});
   if(action==='asked'){q.asked=true;save()}else s.skips.add(q.id);
   if(s.urgent)s.wrap=true;s.current=null;pulse();break;
  case 'undo':{
   const last=s.history.pop();if(!last)return;
   const prev=e.questions.find(x=>x.id===last.id);if(!prev)return;
   s.current=last.id;s.skips.delete(last.id);prev.asked=last.asked;s.wrap=last.wrap;s.urgent=last.urgent;save();break;
  }
  case 'review':s.skips.clear();s.urgent=s.wrap=false;s.current=null;break;
  case 'jump':
   if(q.asked)return cueMessage('Already asked. Uncheck it in the checklist to reuse.');
   s.skips.delete(q.id);s.current=q.id;s.urgent=s.wrap=false;break;
  case 'priority':case 'favorite':case 'setClosing':
   if(!q)return;
   if(action==='setClosing'){e.closingId=q.id;if(q.id===s.current)s.current=null}
   else q[action]=!q[action];save();break;
  case 'mark':{
   const time=formatElapsed(timerElapsed(t));(e.moments??=[]).push({time,text:q?.text||'Interview'});save();pulse();cueMessage('Moment saved · '+time);return;
  }
  case 'add':{
   const text=prompt('Spontaneous question')?.trim();if(!text)return;
   const final=cueOrder(e).final;
   const added={id:uid(),text,asked:false};
   if(final&&!e.closingId)e.closingId=final.id;
   e.questions.push(added);s.current=added.id;s.urgent=s.wrap=false;save();break;
  }
 }
 drawCue();
}
