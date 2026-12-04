'use strict';
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PCSS=`@page{size:letter;margin:0.5in}@page tp{size:8.5in 11in;margin:0}@page tl{size:11in 8.5in;margin:0}@page tt{size:17in 11in;margin:0}
body{font:11pt/1.4 Arial,Helvetica,sans-serif;color:#111;margin:0}.pg{page-break-after:always;break-after:page}.tp{page:tp}.tl{page:tl}.tt{page:tt}.tp svg,.tl svg,.tt svg{display:block}
h1{font-size:22pt;margin:0 0 6pt}h2{font-size:18pt;margin:14pt 0 6pt;page-break-after:avoid}h3{font-size:13pt;margin:10pt 0 4pt}
table{border-collapse:collapse;width:100%;margin:4pt 0}td,th{border:1px solid #999;padding:4pt 6pt;text-align:left;vertical-align:top}
details{border:1px solid #bbb;margin:6pt 0;padding:4pt 8pt;page-break-inside:avoid}summary{font-weight:700;list-style:none}summary::-webkit-details-marker{display:none}
.noprint,button,input,select,nav{display:none!important}.mut{color:#555}a{color:#111;text-decoration:none}
.rcp .lg td{height:0.42in}.rcp .hd td{height:0.35in}.ft{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8pt;margin-top:8pt}.ft div{border:1px solid #999;height:1.05in;padding:4pt}
.phases,.fgrid,.rgrid,.ngrid,.gtier,.two{display:block}.ph,.fc,.rc,.nc,.gtier div{border:1px solid #bbb;padding:6pt 8pt;margin:6pt 0;page-break-inside:avoid}`;

const DAYN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const pad=n=>String(n).padStart(2,'0'),ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse=s=>{const [y,m,d]=(s||'').split('-').map(Number);return y?new Date(y,m-1,d):null};
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const nice=s=>{const d=parse(s);return d?`${MON[d.getMonth()]} ${d.getDate()}`:''};
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2600)}


/* ================= STORE ================= */
const S={log:[],photos:[],done:{},start:null,cfg:{},guns:[]};
const lsGet=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch(e){return f}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
function pull(){S.log=Store.entries();S.photos=Store.photos();S.done=Store.done();S.cfg=Store.cfg()||{};S.start=S.cfg.start||null;S.guns=Store.guns()}
const api={
 addLog:x=>Store.addEntry(x),
 delLog:id=>Store.delEntry(id),
 setDone(date,keys){S.done[date]=keys;Store.setDone(date,keys).catch(()=>toast('Couldn’t save the checkmark'))},
 async addPhoto(file,meta){const blob=await shrink(file,1600,.82);await Store.addPhoto(blob,meta)},
 delPhoto:p=>Store.delPhoto(p.id)
};
function shrink(file,max,q){return new Promise((res,rej)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>{let w=im.naturalWidth,h=im.naturalHeight;const k=Math.min(1,max/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(new Error('encode')),'image/jpeg',q)};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('That file isn’t an image this browser can read'))};im.src=u})}
const BLANK='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
new MutationObserver(()=>{for(const im of document.querySelectorAll('img[data-ph]:not([data-ok])')){im.dataset.ok='1';Store.photoURL(im.dataset.ph).then(u=>{if(u)im.src=u;else{im.alt='Photo not on this device yet — it loads when you’re online';im.classList.add('miss')}}).catch(()=>{})}}).observe(document,{childList:true,subtree:true});
let WL=null;async function wake(on){try{if(on&&'wakeLock' in navigator&&!WL){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}else if(!on&&WL){await WL.release();WL=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&SES)wake(true)});
function download(name,data,type){const u=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}


const GEAR=[
 ['Trigger-reset magazine (DryFireMag)','Pairs, strings and transitions at home with your own gun and trigger, no racking. Model-specific: Glock, SIG P320/P365, Springfield XD; the newer Smart Mag adds S&W M&P, Walther PDP, CZ Shadow 2.','$99–109','Must'],
 ['Shot timer with par mode','Objective times and random-start beeps for dry fire. Start with a free phone app; upgrade to a PACT Club Timer III or AMG Lab Commander (bright display, good for dry fire).','$0–160','Must'],
 ['9mm snap caps / dummy rounds','Ball & dummy drill and safe handling practice.','$15','Must'],
 ['Rigid optic-cut practice holster + stiff gun belt','Full trigger-guard coverage and positive retention. Use your real IWB carry holster wherever the range allows it; keep an OWB for ranges that require one.','$80–150','Must'],
 ['Phone tripod / mirror','Slow-motion video of grip, draw and rack.','$15','Must'],
 ['Eye protection (ANSI Z87.1+) and hearing protection','Electronic muffs plus foam plugs underneath indoors. A brimmed cap keeps hot brass off your face.','$60–120','Must'],
 ['Extra magazines (3–4 per gun)','Fewer reloads mid-drill; fresh mags for 5-shot strings.','$25–40 ea','Must'],
 ['Optic kit','Spare battery (check your optic’s type), lens pen, Torx bits, paint pen for witness marks.','$30','Must'],
 ['Lead wipes and a tourniquet','Range bag basics.','$45','Must'],
 ['Magazine loader','Saves thumbs and range time.','$30','Nice'],
 ['Mantis X3 or X10 Elite','Rail-mounted sensor scores every press; the X10 adds holster-draw analysis and a recoil meter. Works dry and live.','$169 / $249','Nice'],
 ['SIRT 110 training pistol','Glock 17–shaped laser trainer with a self-resetting trigger — unlimited fast reps, can’t chamber ammo.','$239–439','Nice'],
 ['CoolFire Trainer','CO2 barrel that cycles your own slide and resets the trigger with felt recoil; ~100 models.','varies','Nice'],
 ['Club kit (2027)','Mag pouches on the belt, cardboard targets and stands, a timer that picks up shots outdoors.','—','Later']
];



/* ================= COURSES (packs) ================= */
const PACKS=(window.RB_PACKS||[]).slice().sort((a,b)=>(a.order||9)-(b.order||9));
const PK=Object.fromEntries(PACKS.map(p=>[p.id,p]));
const ALLD=[],byId={},drillPack={};
for(const p of PACKS)for(const d of p.drills){ALLD.push(d);byId[d.id]=d;drillPack[d.id]=p}
const parOf=id=>{const p=drillPack[id];return p&&p.par?p.par[id]:undefined};
const cueOf=id=>{const p=drillPack[id];return p&&p.cue?p.cue[id]:undefined};
const TGT=window.RB_TARGETS||{};
const WEEK=[1,2,3,4,5,6,0];
let SES=null;
function enrolled(){const c=S.cfg||{};const ps=c.packs;
 if(!ps||typeof ps!=='object')return PK.pistol?[{pack:PK.pistol,start:c.start||null,days:PK.pistol.defaultDays,rangeDay:PK.pistol.rangeDay,gun:''}]:[];
 return PACKS.filter(p=>ps[p.id]&&!ps[p.id].off).map(p=>{const e=ps[p.id];return{pack:p,start:e.start||null,days:Array.isArray(e.days)&&e.days.length?e.days.map(Number):p.defaultDays,rangeDay:e.rangeDay!=null&&e.rangeDay!==''?+e.rangeDay:p.rangeDay,gun:e.gun||''}})}
function packCfg(){const c=S.cfg||{};if(c.packs&&typeof c.packs==='object')return JSON.parse(JSON.stringify(c.packs));return{pistol:{start:c.start||ymd(today()),days:PK.pistol.defaultDays,rangeDay:6}}}
function saveCfg(packs){const c={...(S.cfg||{}),packs};if(packs.pistol&&packs.pistol.start)c.start=packs.pistol.start;S.cfg=c;Store.setCfg(c);renderAll()}
const kk=(p,k)=>p.legacyKeys?k:p.id+':'+k;
const ID_RE=/\(([A-Z]{1,2}\d)\)/;
function sessionFor(en,date){const p=en.pack;const st=parse(en.start)||today();
 if(date<st)return{pack:p,en,kind:'pre',start:st,wk:0,ph:1,items:[]};
 const wk=Math.floor((date-st)/864e5/7)+1,ph=p.phaseOfWeek(wk),dw=date.getDay();
 if(dw===en.rangeDay&&(wk-1)%p.rangeEvery===0){const n=Math.floor((wk-1)/p.rangeEvery)+1;const std=n%Math.max(1,Math.round(p.stdEvery/p.rangeEvery))===0;const c=std?p.std:p.range[Math.min(ph,p.range.length)-1];
  return{pack:p,en,wk,ph,kind:std?'std':'range',title:std?'Standards Day':'Range day',meta:c.r,card:c,items:c.rows.map((r,i)=>({k:kk(p,'r'+i),label:r[0].replace(/\s*\([A-Z]{1,2}\d\)/,''),sub:(+r[1]?r[1]+' rds':'setup'),rds:r[1],id:(r[0].match(ID_RE)||[])[1]||null}))}}
 const order=en.days.slice().sort((a,b)=>((a+6)%7)-((b+6)%7));const di=order.indexOf(dw);if(di<0)return null;
 const list=p.dry[ph]||p.dry[Object.keys(p.dry).pop()];const s=list[di%list.length];
 return{pack:p,en,wk,ph,kind:'dry',title:'Dry fire: '+s[0],meta:`${s[1]} · safety ritual first`,items:s[2].filter(id=>byId[id]).map(id=>({k:kk(p,id),label:`${id} ${byId[id].n}`,sub:byId[id].t,id}))}}
function daySessions(date){return enrolled().map(en=>sessionFor(en,date)).filter(Boolean)}
function activeDays(){const set=new Set();for(const [k,v] of Object.entries(S.done))if(v&&v.length)set.add(k);for(const x of S.log)if(x.d)set.add(x.d);return set}
const PRE=[['p0','Pick a dry-fire spot with a backstop that would stop a round','Somewhere kids won’t walk into; ammo kept in another room'],['p1','Print the dry-fire 3-up target','More › Print › Dry-fire week sheet'],['p2','Set up your Arsenal','Arsenal tab › Add my setups'],['p3','Ask your range about holster draws, PCCs and rapid fire','Decides how you run range days'],['p4','Add Range Book to your home screen','Safari › Share › Add to Home Screen']];

/* ================= TODAY ================= */
let view=today();
function rToday(){
 const t=today(),key=ymd(view),done=S.done[key]||[],act=activeDays();
 const ens=enrolled();const ss=daySessions(view);const live=ss.filter(s=>s.kind!=='pre');const pres=ss.filter(s=>s.kind==='pre');
 const ts=daySessions(t).filter(s=>s.kind!=='pre');const tp=ens.map(en=>sessionFor(en,t)).find(s=>s&&s.kind!=='pre')||ens.map(en=>sessionFor(en,t)).find(Boolean);
 $('#phChip').textContent=!ens.length?'No course':tp&&tp.kind==='pre'?`Starts ${nice(ymd(tp.start))}`:tp?`${tp.pack.short} · Wk ${tp.wk} · Ph ${tp.ph}`:'Range Book';
 const mon=addDays(view,-((view.getDay()+6)%7));
 $('#wstrip').innerHTML=Array.from({length:7},(_,i)=>{const d=addDays(mon,i),k=ymd(d);return`<button data-day="${k}" class="${k===key?'sel':''} ${k===ymd(t)?'today':''}" aria-label="${DAYN[d.getDay()]} ${nice(k)}">${DAYN[d.getDay()].slice(0,3)}<b>${d.getDate()}</b>${act.has(k)?'<i></i>':''}</button>`}).join('');
 $('#tKick').textContent=(key===ymd(t)?'Today':DAYN[view.getDay()])+` · ${nice(key)}`;
 let html='';
 if(!ens.length){$('#tTitle').textContent='Pick a course';$('#tMeta').textContent='More › Courses to sign up for the pistol or PCC plan.';$('#tSessions').innerHTML='';}
 else if(!live.length&&pres.length===ss.length&&pres.length){const first=pres.sort((a,b)=>a.start-b.start)[0];
  $('#tTitle').textContent=`Your plan starts ${DAYN[first.start.getDay()]}, ${nice(ymd(first.start))}`;$('#tMeta').textContent='No drills yet. Get these ready before Week 1:';
  html=`<div class="items">${PRE.map(([k,l,s])=>it({k,label:l,sub:s,id:null},done)).join('')}</div>`}
 else if(!live.length){$('#tTitle').textContent='Rest and review';$('#tMeta').textContent='5 min · read your log and set next week’s par times.';}
 else{$('#tTitle').textContent=live.length>1?`${live.length} sessions`:live[0].title;$('#tMeta').textContent=live.map(s=>`${s.pack.short}: ${s.kind==='dry'?s.title.replace('Dry fire: ',''):s.title}`).join(' · ');
  html=live.map(s=>{const n=s.items.length,dn=s.items.filter(i=>done.includes(i.k)).length;return`<div class="sess"><div class="sh"><span class="pc">${esc(s.pack.short)}</span><span class="mut sm">Week ${s.wk} · Phase ${s.ph}: ${esc(s.pack.phaseNames[s.ph])}</span></div><h3>${esc(s.title)}</h3><p class="mut sm" style="margin:0 0 8px">${esc(s.meta)}</p><div class="prog2"><i style="width:${n?dn/n*100:0}%"></i></div><div class="items">${s.items.map(i=>it(i,done)).join('')}</div><p class="sm gate2">${esc(s.pack.gates[s.ph])}</p><button class="pri big" data-start="${s.pack.id}">${dn&&dn<n?`Continue (${dn}/${n})`:dn===n?'Run it again':'Start session'}</button></div>`}).join('');
  if(pres.length)html+=`<p class="sm mut">${pres.map(s=>`${esc(s.pack.short)} starts ${nice(ymd(s.start))}`).join(' · ')}</p>`}
 $('#tSessions').innerHTML=html;
 let streak=0,d=t;if(!act.has(ymd(d)))d=addDays(d,-1);while(act.has(ymd(d))){streak++;d=addDays(d,-1)}
 const tmon=addDays(t,-((t.getDay()+6)%7));let wkDays=0;for(let i=0;i<7;i++)if(act.has(ymd(addDays(tmon,i))))wkDays++;
 let nx=null;for(let i=0;i<70&&!nx;i++){const c=addDays(t,i);if(daySessions(c).some(s=>s.kind==='std'))nx=c}
 const due=dueItems();
 $('#tiles').innerHTML=`<div class="tile"><b>${streak}</b><span>day streak</span></div><div class="tile"><b>${wkDays}/7</b><span>training days this week</span></div><div class="tile"><b>${S.log.reduce((a,x)=>a+(+x.rds||0),0)}</b><span>rounds logged</span></div><div class="tile"><b>${nx?nice(ymd(nx)):'—'}</b><span>next Standards Day</span></div>`;
 $('#tDue').innerHTML=due.length?`<div class="gate">${due.map(x=>`<div><b>${esc(x.name)}:</b> ${esc(x.msg)}</div>`).join('')}</div>`:'';
}
const it=(i,done)=>`<div class="it ${done.includes(i.k)?'done':''}"><button class="ck" data-k="${esc(i.k)}" aria-label="Mark ${esc(i.label)} done" aria-pressed="${done.includes(i.k)}">${done.includes(i.k)?'✓':''}</button><div class="lb">${esc(i.label)}<span>${esc(i.sub)}</span></div>${i.id?`<button class="inf" data-open="${i.id}">How</button>`:''}</div>`;
$('#wstrip').addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(!b)return;view=parse(b.dataset.day);rToday()});
$('#tSessions').addEventListener('click',e=>{const c=e.target.closest('[data-k]');if(c){const key=ymd(view),cur=[...(S.done[key]||[])];const k=c.dataset.k;api.setDone(key,cur.includes(k)?cur.filter(x=>x!==k):[...cur,k]);return}const o=e.target.closest('[data-open]');if(o){openDrill(o.dataset.open);return}const st=e.target.closest('[data-start]');if(st)startSession(view,st.dataset.start)});
function seq(n){const names=n===3?['L','C','R']:['1','2','3','4','5'];let a=[],prev=null;for(let i=0;i<n+1;i++){let x;do{x=names[Math.floor(Math.random()*n)]}while(x===prev);a.push(x);prev=x}$('#seq').textContent=a.join(' – ')}
$('#tmrBtn').onclick=()=>{openSheet('Timer',timerHTML(2.5,null,'mic'),b=>mountTimer(b.querySelector('.tmr')))};
$('#seq3').onclick=()=>seq(3);$('#seq5').onclick=()=>seq(5);

/* ================= SHEET ================= */
let RET=null;
function openSheet(title,html,mount){stopTimer();$('#shT').textContent=title;const b=$('#shB');b.innerHTML=html;b.scrollTop=0;$('#sheet').hidden=false;document.body.classList.add('lock');if(mount)mount(b)}
function closeSheet(){stopTimer();releaseMic();wake(false);$('#sheet').hidden=true;document.body.classList.remove('lock');$('#shB').innerHTML='';SES=null;RET=null}
$('#shX').onclick=()=>{if(RET){const f=RET;RET=null;f()}else closeSheet()};
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')$('#shX').click()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#sheet').hidden)$('#shX').click()});


/* ================= TIMER (par + microphone shot timer) ================= */
let TMR=null,AC=null,MIC=null;
function ac(){AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}
function beep(f,dur,at){try{const c=ac();const o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=f;g.gain.value=.25;o.connect(g);g.connect(c.destination);const t=at||c.currentTime;o.start(t);o.stop(t+dur);return t}catch(e){return 0}}
function stopTimer(){if(TMR){clearTimeout(TMR.to);clearTimeout(TMR.end);clearTimeout(TMR.cap);cancelAnimationFrame(TMR.raf);if(MIC)MIC.node.port.postMessage({armed:false});TMR=null}}
const WORKLET=`class P extends AudioWorkletProcessor{constructor(){super();this.th=.5;this.ref=.07;this.last=-1;this.armed=false;this.pk=0;this.n=0;this.port.onmessage=e=>Object.assign(this,e.data)}process(inp){const ch=inp[0]&&inp[0][0];if(ch){for(let i=0;i<ch.length;i++){const v=Math.abs(ch[i]);if(v>this.pk)this.pk=v;if(this.armed&&v>=this.th){const t=currentTime+i/sampleRate;if(t-this.last>=this.ref){this.last=t;this.port.postMessage({shot:t})}}}}if(++this.n%12===0){this.port.postMessage({lvl:this.pk});this.pk=0}return true}}registerProcessor('shot-detect',P)`;
async function micNode(){if(MIC)return MIC;const c=ac();if(!navigator.mediaDevices||!c.audioWorklet)throw new Error('This browser can’t use the microphone timer');
 const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
 const url=URL.createObjectURL(new Blob([WORKLET],{type:'text/javascript'}));await c.audioWorklet.addModule(url);URL.revokeObjectURL(url);
 const src=c.createMediaStreamSource(stream);const node=new AudioWorkletNode(c,'shot-detect');const g=c.createGain();g.gain.value=0;src.connect(node);node.connect(g);g.connect(c.destination);
 MIC={stream,node};MIC.node.port.postMessage({th:thresh()});return MIC}
function releaseMic(){if(MIC){MIC.stream.getTracks().forEach(t=>t.stop());try{MIC.node.disconnect()}catch(e){}MIC=null}}
const sens=()=>{const v=+lsGet('rb-sens',60);return v>=5&&v<=95?v:60};const thresh=()=>(100-sens())/100;
const timerHTML=(par,id,mode)=>`<div class="tmr">${cueOf(id)?`<div class="cue">${esc(cueOf(id))}</div>`:''}<div class="seg" role="group" aria-label="Timer mode"><button type="button" data-t="mPar" aria-pressed="${mode!=='mic'}">Par timer</button><button type="button" data-t="mMic" aria-pressed="${mode==='mic'}">Shot timer (mic)</button></div><div class="tmr-d" data-t="disp">0.00</div><div class="tmr-s" data-t="stat">Ready</div>
<div data-t="parBox" ${mode==='mic'?'hidden':''}><div class="tmr-c"><button type="button" data-t="m" aria-label="Par minus 0.1">−0.1</button><input data-t="par" type="number" step="0.1" min="0.5" value="${(par||2).toFixed(1)}" inputmode="decimal" aria-label="Par time in seconds"><button type="button" data-t="p" aria-label="Par plus 0.1">+0.1</button></div></div>
<div data-t="micBox" ${mode==='mic'?'':'hidden'}><div class="meter" aria-hidden="true"><i data-t="lvl"></i><b data-t="thm"></b></div><label class="sl">Sensitivity<input type="range" data-t="sens" min="5" max="95" value="${sens()}"></label></div>
<label><input type="checkbox" data-t="rnd" checked> Random start (1.5–4 s)</label><button type="button" class="pri big" data-t="go">Start</button><div class="shots" data-t="shots"></div><button type="button" data-t="use" hidden>Use this time</button><div class="sm" data-t="reps"></div><p class="sm" data-t="note"></p></div>`;
const NOTE={par:'Par timer: beep = go, second beep = par. Beat it 5 of 5 clean, then drop 0.1 s.',mic:'Shot timer: the mic hears each shot after the beep and stops 4 s after the last one. Fire (or dry-fire click right next to the phone) and set sensitivity so the bar crosses the white line on the shot but not on room noise. Neighbouring lanes can trigger it too.'};
function mountTimer(root,opts={}){const q=k=>root.querySelector(`[data-t="${k}"]`);if(!q('go'))return;let reps=0,mode=q('mMic').getAttribute('aria-pressed')==='true'?'mic':'par',shots=[];
 const setMode=m=>{stopTimer();mode=m;q('mPar').setAttribute('aria-pressed',m==='par');q('mMic').setAttribute('aria-pressed',m==='mic');q('parBox').hidden=m!=='par';q('micBox').hidden=m!=='mic';q('note').textContent=NOTE[m];q('stat').textContent='Ready';q('disp').textContent='0.00';q('shots').innerHTML='';q('use').hidden=true;q('go').textContent='Start';if(m==='mic')armMeter();else releaseMic()};
 const thm=()=>{q('thm').style.left=(thresh()*100)+'%'};
 async function armMeter(){try{const m=await micNode();m.node.port.onmessage=e=>{const d=e.data;if(d.lvl!==undefined){const l=q('lvl');if(l)l.style.width=Math.min(100,d.lvl*100)+'%'}if(d.shot!==undefined&&TMR&&TMR.mic&&d.shot>TMR.tb+.18)onShot(d.shot-TMR.tb)};thm()}catch(e){q('stat').textContent='Microphone blocked — allow it in Settings';toast(e.message||'Microphone unavailable')}}
 function onShot(t){shots.push(t);beatEnd();renderShots(false)}
 function renderShots(final){const last=shots[shots.length-1];q('shots').innerHTML=shots.map((t,i)=>`<span><b>${i+1}</b> ${t.toFixed(2)}${i?` <em>${(t-shots[i-1]).toFixed(2)}</em>`:''}</span>`).join('');if(final){if(!shots.length){q('stat').textContent='No shots heard — raise sensitivity';q('disp').textContent='0.00';return}const sp=shots.slice(1).map((t,i)=>t-shots[i]);const avg=sp.length?sp.reduce((a,b)=>a+b,0)/sp.length:0;q('disp').textContent=last.toFixed(2);q('stat').textContent=`${shots.length} shot${shots.length>1?'s':''} · first ${shots[0].toFixed(2)}${sp.length?` · avg split ${avg.toFixed(2)}`:''}`;q('use').hidden=!opts.onUse;q('use').onclick=()=>opts.onUse({best:last.toFixed(2),avg:sp.length?avg.toFixed(2):'',shots:shots.length})}}
 function beatEnd(){if(!TMR)return;clearTimeout(TMR.end);TMR.end=setTimeout(finish,shots.length?4000:8000)}
 function finish(){if(!TMR)return;clearTimeout(TMR.end);clearTimeout(TMR.cap);cancelAnimationFrame(TMR.raf);if(MIC)MIC.node.port.postMessage({armed:false});TMR=null;q('go').textContent='Again';renderShots(true)}
 q('mPar').onclick=()=>setMode('par');q('mMic').onclick=()=>setMode('mic');
 q('m').onclick=()=>{q('par').value=Math.max(.5,(+q('par').value||2)-.1).toFixed(1)};q('p').onclick=()=>{q('par').value=((+q('par').value||2)+.1).toFixed(1)};
 q('sens').oninput=()=>{lsSet('rb-sens',+q('sens').value);if(MIC)MIC.node.port.postMessage({th:thresh()});thm()};
 q('go').onclick=async()=>{if(TMR){if(TMR.mic){finish()}else{stopTimer();q('go').textContent='Start';q('stat').textContent='Stopped'}return}
  const c=ac();beep(40,.01);if(mode==='mic'){try{await micNode()}catch(e){q('stat').textContent='Microphone blocked';return}armMeter()}
  const par=Math.max(.5,+q('par').value||2);const delay=q('rnd').checked?1500+Math.random()*2500:1200;shots=[];q('shots').innerHTML='';q('use').hidden=true;
  q('stat').textContent='Stand by…';q('disp').textContent='0.00';q('go').textContent='Stop';
  const me={mic:mode==='mic'};TMR=me;me.to=setTimeout(()=>{if(TMR!==me)return;const tb=c.currentTime+.05;me.tb=tb;beep(2600,.18,tb);q('stat').textContent='GO';
   if(me.mic){MIC.node.port.postMessage({armed:true,th:thresh()});beatEnd();me.cap=setTimeout(finish,30000)}
   const f=()=>{if(TMR!==me)return;const e=Math.max(0,c.currentTime-tb);
    if(!me.mic&&e>=par){beep(1700,.35);q('disp').textContent=par.toFixed(2);q('stat').textContent='PAR — did you beat it?';q('go').textContent='Again';reps++;q('reps').textContent=`Reps this set: ${reps}`;TMR=null;return}
    q('disp').textContent=e.toFixed(2);me.raf=requestAnimationFrame(f)};me.raf=requestAnimationFrame(f)},delay)};
 setMode(mode)}


/* ================= DRILLS ================= */
const drillBody=d=>`<div class="sec"><p>${esc(d.why)}</p><p><b>Setup:</b> ${esc(d.set)}</p><ol>${d.st.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="std"><b>Standard:</b> ${esc(d.std)}</p><p><b>Common errors:</b> ${esc(d.err)}</p><p class="mut"><b>Next:</b> ${esc(d.nx)}</p></div>`;
function openDrill(id){const d=byId[id];if(!d)return;const p=drillPack[id];
 openSheet(`${d.id} · ${d.n}`,`<p class="mut sm" style="margin-top:0">${esc(p.short)} · ${esc(d.w)} · ${esc(d.t)}</p><div class="acts">${parOf(id)?'<button data-a="timer">Par timer</button>':''}<button data-a="log">Log result</button><button data-a="photo">Target photo</button></div><div id="dTimer"></div>${drillBody(d)}`,b=>{
  const tb=b.querySelector('[data-a=timer]');if(tb)tb.onclick=()=>{const h=$('#dTimer');if(h.innerHTML){stopTimer();h.innerHTML='';return}h.innerHTML=timerHTML(parOf(id),id,'par');mountTimer(h.querySelector('.tmr'),{onUse:v=>openLogForm({drill:id,best:v.best,avg:v.avg},()=>openDrill(id))})};
  b.querySelector('[data-a=log]').onclick=()=>openLogForm({drill:id},()=>openDrill(id));
  b.querySelector('[data-a=photo]').onclick=()=>pickPhoto({drill:id},()=>openDrill(id));})}
let filt='all',pfilt='all';
function rDrills(){const q=$('#dq').value.trim().toLowerCase();let h='';
 for(const p of PACKS){if(pfilt!=='all'&&pfilt!==p.id)continue;let ph='';
  for(const c of Object.keys(p.cats)){const list=p.drills.filter(d=>p.catOf(d)===c&&(filt==='all'||(filt==='Home'&&/Home/.test(d.w))||(filt==='Range'&&/Range|Club/.test(d.w)))&&(!q||(d.id+' '+d.n+' '+d.why+' '+d.st.join(' ')).toLowerCase().includes(q)));if(!list.length)continue;
   ph+=`<div class="cat">${esc(p.cats[c])}</div>`+list.map(d=>`<button class="dr" data-open="${d.id}"><span class="id">${d.id}</span><span class="nm">${esc(d.n)}<span>${esc(d.w)} · ${esc(d.t)}</span></span></button>`).join('')}
  if(ph)h+=`<h3 class="ptitle">${esc(p.title)}</h3>`+ph}
 $('#dlist').innerHTML=h||'<div class="empty">No drills match.</div>'}
$('#pchips').innerHTML=[['all','All courses'],...PACKS.map(p=>[p.id,p.short])].map(([k,v])=>`<button data-p="${k}" aria-pressed="${k==='all'}">${esc(v)}</button>`).join('');
$('#chips').innerHTML=[['all','Anywhere'],['Home','At home'],['Range','At the range']].map(([k,v])=>`<button data-f="${k}" aria-pressed="${k==='all'}">${v}</button>`).join('');
$('#pchips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pfilt=b.dataset.p;$$('#pchips button').forEach(x=>x.setAttribute('aria-pressed',x===b));rDrills()});
$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;filt=b.dataset.f;$$('#chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));rDrills()});
$('#dq').addEventListener('input',rDrills);
$('#dlist').addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)openDrill(b.dataset.open)});

/* ================= SESSION ================= */
const SAFE=['All ammunition is in a different room.','Chamber and magazine well checked empty — three times.','Aiming only at a backstop that would stop a round.','Kids and others are out of the line of fire.'];
const PREP=['Eye and ear protection (plugs under muffs indoors).','Range rules checked: holster draws, PCCs and rapid fire allowed?','Targets printed — More › Print › this week’s range packet.','Timer charged, magazines loaded, optic on and brightness set.'];
function startSession(date,packId){const en=enrolled().find(e=>e.pack.id===packId);if(!en)return;const s=sessionFor(en,date);if(!s||!s.items||!s.items.length)return;const key=ymd(date),done=S.done[key]||[];const first=s.items.findIndex(i=>!done.includes(i.k));SES={s,en,date:key,i:-1,resume:first<0?0:first,logged:0,dn:0};wake(true);renderSes()}
function renderSes(){if(!SES)return;const {s,i}=SES;const n=s.items.length;const dry=s.kind==='dry';const T=`${s.pack.short}: ${s.title}`;
 if(i===-1){const list=dry?SAFE:PREP;openSheet(T,`<p class="mut" style="margin-top:0">${esc(s.meta)}</p><h3>${dry?'Safety ritual':'Before you leave'}</h3>${list.map((t,j)=>`<label class="chk"><input type="checkbox" data-c="${j}"> ${esc(t)}</label>`).join('')}<p class="sm mut">${dry?'All four boxes before the first rep.':'Tick what applies.'}</p><button class="pri big" id="sGo" ${dry?'disabled':''}>Begin</button>`,b=>{const go=b.querySelector('#sGo');b.addEventListener('change',()=>{if(dry)go.disabled=!$$('[data-c]',b).every(x=>x.checked)});go.onclick=()=>{SES.i=SES.resume;renderSes()}});return}
 if(i>=n){const key=SES.date;openSheet('Session complete',`<div class="sec" style="text-align:center"><div style="font:700 64px 'Barlow Condensed',sans-serif;color:var(--ok)">✓</div><h2>${SES.dn} of ${n} done</h2><p class="mut">${SES.logged} result${SES.logged===1?'':'s'} logged for ${esc(nice(key))}.</p>${dry?'<p class="std"><b>Say it out loud: “Dry fire is over.”</b> Don’t reload for “one more rep.”</p>':'<p class="std">Snap photos of any targets you haven’t yet. Your rounds are already counted on the gun in Arsenal.</p>'}<button class="pri big" id="sEnd">Close</button></div>`,b=>{b.querySelector('#sEnd').onclick=closeSheet});return}
 const it=s.items[i],d=it.id&&byId[it.id];const range=!dry;const gun=SES.en.gun||defaultGun(s.pack.firearm);
 openSheet(T,`<div class="sbar"><i style="width:${(i/n*100).toFixed(0)}%"></i></div><div class="mut sm">Drill ${i+1} of ${n}${range&&+it.rds?` · ${esc(it.rds)} rounds`:''}</div><h2 style="margin:.15em 0 .3em">${esc(it.label)}</h2>
 ${d?`<details class="tbox"><summary>Steps and standard</summary>${drillBody(d)}</details>`:''}
 ${it.id&&parOf(it.id)?`<details class="tbox" ${dry?'open':''}><summary>${dry?'Par timer':'Timer'}</summary><div id="sTimer">${timerHTML(parOf(it.id),it.id,dry?'par':'mic')}</div></details>`:''}
 <h3 style="margin-top:12px">Result <span class="mut sm">(optional)</span></h3>
 <div class="form"><label>Best time (s)<input id="qB" type="number" step="0.01" min="0" inputmode="decimal"></label><label>Hits<input id="qH" placeholder="e.g. 9/10"></label><label>Group (in)<input id="qG" type="number" step="0.1" min="0" inputmode="decimal"></label><label>Distance (yd)<input id="qD" type="number" step="1" min="0" inputmode="numeric"></label>${range?`<label class="w2">Gun<select id="qGun">${gunOpts(gun,'fire')}</select></label>`:''}<label class="w2">Notes<input id="qN" placeholder="What to fix next time"></label></div>
 ${range?'<button id="qP" style="margin-top:10px;width:100%">Add target photo</button>':''}
 <div class="row" style="margin-top:14px"><button id="qS">Skip</button><button class="pri" id="qOk">${i+1<n?'Done · next':'Done · finish'}</button></div>`,b=>{
  const tm=b.querySelector('#sTimer');if(tm)mountTimer(tm.querySelector('.tmr'),{onUse:v=>{b.querySelector('#qB').value=v.best;toast('Time added to the result')}});
  b.querySelector('#qS').onclick=()=>{SES.i++;renderSes()};
  const qp=b.querySelector('#qP');if(qp)qp.onclick=()=>{const keep=SES;pickPhoto({drill:it.id||'other',d:SES.date,dist:b.querySelector('#qD').value,rds:+it.rds?it.rds:''},()=>{SES=keep;renderSes()})};
  b.querySelector('#qOk').onclick=async()=>{const v=k=>{const e=b.querySelector(k);return e?e.value.trim():''};const x={d:SES.date,type:s.kind==='dry'?'Dry fire':s.kind==='std'?'Standards Day':'Range',pack:s.pack.id,drill:it.id||'other',dist:v('#qD'),rds:range&&+it.rds?String(it.rds):'',best:v('#qB'),avg:'',hits:v('#qH').slice(0,20),grp:v('#qG'),gun:range?v('#qGun'):'',notes:(it.id?'':it.label+(v('#qN')?' — ':''))+v('#qN').slice(0,300)};
   const cur=SES;const key=cur.date,dn=S.done[key]||[];if(!dn.includes(it.k))api.setDone(key,[...dn,it.k]);cur.dn++;
   if(x.best||x.hits||x.grp||v('#qN')||x.rds){try{await api.addLog(x);cur.logged++}catch(e){toast('Couldn’t save that result')}}
   SES=cur;SES.i++;renderSes()}})}

/* ================= LOG ================= */
const drillOpts=sel=>PACKS.map(p=>`<optgroup label="${esc(p.short)}">${p.drills.map(d=>`<option value="${d.id}" ${sel===d.id?'selected':''}>${d.id} ${esc(d.n)}</option>`).join('')}</optgroup>`).join('')+`<option value="other" ${sel==='other'?'selected':''}>Other</option>`;
function openLogForm(pref,back){RET=back||null;const p=drillPack[pref.drill];const g=pref.gun||(p?(enrolled().find(e=>e.pack===p)||{}).gun||defaultGun(p.firearm):'');
 openSheet('Log a result',`<form class="form" id="lf"><label>Date<input type="date" id="fD" required value="${ymd(today())}"></label><label>Type<select id="fT"><option>Dry fire</option><option>Range</option><option>Standards Day</option></select></label><label class="w2">Drill<select id="fDr">${drillOpts(pref.drill)}</select></label><label>Gun<select id="fGun">${gunOpts(g,'fire')}</select></label><label>Suppressor<select id="fCan">${gunOpts('', 'can')}</select></label><label>Distance (yd)<input type="number" id="fDi" min="0" step="1" inputmode="numeric"></label><label>Rounds<input type="number" id="fR" min="0" step="1" inputmode="numeric"></label><label>Best time (s)<input type="number" id="fB" min="0" step="0.01" inputmode="decimal" value="${esc(pref.best||'')}"></label><label>Avg time / split (s)<input type="number" id="fA" min="0" step="0.01" inputmode="decimal" value="${esc(pref.avg||'')}"></label><label>Hits (e.g. 9/10)<input type="text" id="fH"></label><label>Group size (in)<input type="number" id="fG" min="0" step="0.1" inputmode="decimal"></label><label class="w2">Notes<input type="text" id="fN" placeholder="What went well, what to fix"></label><button class="pri big w2" type="submit">Save</button></form>`,b=>{
  b.querySelector('#lf').addEventListener('submit',async e=>{e.preventDefault();const v=k=>b.querySelector(k).value.trim();const dr=v('#fDr');const x={d:v('#fD'),type:v('#fT'),pack:drillPack[dr]?drillPack[dr].id:'',drill:dr,gun:v('#fGun'),can:v('#fCan'),dist:v('#fDi'),rds:v('#fR'),best:v('#fB'),avg:v('#fA'),hits:v('#fH').slice(0,20),grp:v('#fG'),notes:v('#fN').slice(0,300)};try{await api.addLog(x);toast('Saved');if(RET){const f=RET;RET=null;f()}else closeSheet()}catch(err){toast('Couldn’t save — try again')}})})}
$('#fabLog').onclick=()=>openLogForm({});
$('#lgF').innerHTML='<option value="">All drills</option>'+PACKS.map(p=>`<option value="pack:${p.id}">All ${esc(p.short)} drills</option>`).join('')+drillOpts('').replace('<option value="other" >Other</option>','');
$('#lgF').addEventListener('change',rLog);
function lineChart(el,pts,cap,unit){const W=el.clientWidth,H=el.clientHeight;if(W<50){return}const P={l:40,r:16,t:30,b:26};const vs=pts.map(p=>p.v);let lo=Math.min(...vs),hi=Math.max(...vs);if(hi===lo){hi+=.5;lo=Math.max(0,lo-.5)}const X=i=>P.l+(pts.length<2?0:i*(W-P.l-P.r)/(pts.length-1)),Y=v=>P.t+(hi-v)/(hi-lo)*(H-P.t-P.b);
 let s=`<line x1="${P.l}" x2="${W-P.r}" y1="${Y(lo)}" y2="${Y(lo)}" stroke="var(--line)"/><text x="${P.l-6}" y="${Y(hi)+4}" text-anchor="end" font-size="12" fill="var(--mut)">${hi.toFixed(unit==='s'?2:1)}</text><text x="${P.l-6}" y="${Y(lo)+4}" text-anchor="end" font-size="12" fill="var(--mut)">${lo.toFixed(unit==='s'?2:1)}</text>`;
 s+=`<polyline fill="none" stroke="#ff5a1f" stroke-width="2.5" points="${pts.map((p,i)=>X(i)+','+Y(p.v)).join(' ')}"/>`+pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p.v)}" r="4" fill="#ff5a1f"/>`).join('');
 s+=`<text x="${P.l}" y="${H-6}" font-size="12" fill="var(--mut)">${esc(nice(pts[0].d))}</text><text x="${W-P.r}" y="${H-6}" text-anchor="end" font-size="12" fill="var(--mut)">${esc(nice(pts[pts.length-1].d))}</text>`;
 el.innerHTML=`<div class="cap">${esc(cap)}</div><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`}
function drawCharts(){$$('#lgCharts .chart').forEach(el=>{const pts=JSON.parse(el.dataset.p);lineChart(el,pts,el.dataset.c,el.dataset.u)})}
const gunName=id=>{const g=S.guns.find(x=>x.id===id);return g?g.name:''};
function rLog(){
 const f=$('#lgF').value;const match=x=>!f||(f.startsWith('pack:')?(x.pack||(drillPack[x.drill]||{}).id)===f.slice(5):x.drill===f);
 const es=S.log.filter(match).sort((a,b)=>(b.d||'').localeCompare(a.d||'')||(b.ts||0)-(a.ts||0));
 let ch='';if(f&&!f.startsWith('pack:')){const asc=[...es].reverse();const bt=asc.filter(x=>+x.best>0).map(x=>({d:x.d,v:+x.best})),gp=asc.filter(x=>+x.grp>0).map(x=>({d:x.d,v:+x.grp}));
  if(bt.length>1)ch+=`<div class="chart" data-c="Best time (s) — lower is better" data-u="s" data-p='${esc(JSON.stringify(bt))}'></div>`;if(gp.length>1)ch+=`<div class="chart" data-c="Group size (in) — lower is better" data-u="in" data-p='${esc(JSON.stringify(gp))}'></div>`;
  if(!ch)ch='<p class="sm mut">Log this drill twice with a time or group size to see your trend.</p>'}
 $('#lgCharts').innerHTML=ch;requestAnimationFrame(drawCharts);
 $('#entries').innerHTML=es.length?es.slice(0,150).map(x=>`<div class="ent"><div class="h"><b>${esc(x.drill)} ${esc(byId[x.drill]?.n||'')}</b><span>${esc(nice(x.d))} · ${esc(x.type)}</span></div><div class="mets">${x.best?`<span>best ${esc(x.best)} s</span>`:''}${x.avg?`<span>avg ${esc(x.avg)} s</span>`:''}${x.hits?`<span>hits ${esc(x.hits)}</span>`:''}${x.grp?`<span>group ${esc(x.grp)}″</span>`:''}${x.dist?`<span>${esc(x.dist)} yd</span>`:''}${x.rds?`<span>${esc(x.rds)} rds</span>`:''}${x.gun&&gunName(x.gun)?`<span>${esc(gunName(x.gun))}</span>`:''}${x.can&&gunName(x.can)?`<span>${esc(gunName(x.can))}</span>`:''}</div>${x.notes?`<div class="sm">${esc(x.notes)}</div>`:''}<button class="del" data-del="${esc(x.id)}">Delete</button></div>`).join(''):'<div class="empty">Nothing logged yet. Finish a session or tap “+ Log result.”</div>';
 const pb={};for(const x of S.log.filter(match)){const k=x.drill;pb[k]=pb[k]||{t:null,g:null,n:0};pb[k].n++;const b=parseFloat(x.best),g=parseFloat(x.grp);if(b>0&&(pb[k].t===null||b<pb[k].t))pb[k].t=b;if(g>0&&(pb[k].g===null||g<pb[k].g))pb[k].g=g}
 const ks=Object.keys(pb).filter(k=>pb[k].t!==null||pb[k].g!==null);$('#pb').innerHTML=ks.length?`<table class="stack"><thead><tr><th>Drill</th><th class="n">Best time</th><th class="n">Best group</th><th class="n">Entries</th></tr></thead><tbody>${ks.map(k=>`<tr><td>${esc(k)} ${esc(byId[k]?.n||'')}</td><td class="n">${pb[k].t!==null?pb[k].t.toFixed(2)+' s':'—'}</td><td class="n">${pb[k].g!==null?pb[k].g+'″':'—'}</td><td class="n">${pb[k].n}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Bests show up after your first logged time or group.</div>';
}
$('#entries').addEventListener('click',async e=>{const b=e.target.closest('[data-del]');if(!b)return;if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Tap again to delete';return}try{await api.delLog(b.dataset.del)}catch(err){toast('Couldn’t delete')}});
function logText(){const es=[...S.log].sort((a,b)=>(a.d||'').localeCompare(b.d||''));return`My Range Book log (${enrolled().map(e=>`${e.pack.short} from ${e.start||'?'}`).join(', ')}; ${S.photos.length} target photos):\n`+es.map(x=>`${x.d} | ${x.type} | ${x.drill} ${byId[x.drill]?.n||''} | ${gunName(x.gun)||'-'} | ${x.dist||'-'} yd | ${x.rds||'-'} rds | best ${x.best||'-'} s | avg ${x.avg||'-'} s | hits ${x.hits||'-'} | group ${x.grp||'-'} in | ${x.notes||''}`).join('\n')+'\nWhat should my next par times and fixes be?'}
const toCSV=()=>{const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;return[['date','type','course','drill','gun','suppressor','distance_yd','rounds','best_s','avg_s','hits','group_in','notes'].join(','),...S.log.map(x=>[x.d,x.type,x.pack||(drillPack[x.drill]||{}).id||'',x.drill,gunName(x.gun),gunName(x.can),x.dist,x.rds,x.best,x.avg,x.hits,x.grp,x.notes].map(q).join(','))].join('\n')};
$('#cpy').onclick=async()=>{const t=logText();try{await navigator.clipboard.writeText(t);toast('Copied — paste it into a chat with Claude')}catch(e){const a=$('#cpyBox');a.style.display='block';a.value=t;a.focus();a.select()}};
$('#csv').onclick=()=>{download('range-book-log.csv',toCSV(),'text/csv');toast('CSV saved')};

/* ================= PHOTOS ================= */
let pendPref=null,cmp=null;
function pickPhoto(pref,back){pendPref={pref,back};const fi=$('#fileIn');fi.value='';fi.click()}
$('#addPhoto').onclick=()=>pickPhoto({},null);
$('#fileIn').addEventListener('change',()=>{const f=$('#fileIn').files[0];if(!f||!pendPref)return;const {pref,back}=pendPref;pendPref=null;openPhotoForm(f,pref,back)});
function openPhotoForm(file,pref,back){RET=back||null;const url=URL.createObjectURL(file);
 const opts='<option value="other">Other / general</option>'+ALLD.map(d=>`<option value="${d.id}" ${pref.drill===d.id?'selected':''}>${d.id} ${esc(d.n)}</option>`).join('');
 openSheet('New target photo',`<img class="big-img" src="${url}" alt="Target photo preview"><form class="form" id="pf" style="margin-top:12px"><label>Date<input type="date" id="pD" value="${esc(pref.d||ymd(today()))}"></label><label>Distance (yd)<input type="number" id="pDi" min="0" step="1" inputmode="numeric" value="${esc(pref.dist||'')}"></label><label class="w2">Drill<select id="pDr">${opts}</select></label><label>Rounds<input type="number" id="pR" min="0" step="1" inputmode="numeric" value="${esc(pref.rds||'')}"></label><label>Group size (in)<input type="number" id="pG" min="0" step="0.1" inputmode="decimal"></label><label class="w2">Notes<input id="pN" placeholder="e.g. low-left in strings 4–5"></label><label class="w2 chk" style="border:0"><input type="checkbox" id="pL" checked> Also add a log entry</label><button class="pri big w2" type="submit" id="pSave">Save photo</button></form>`,b=>{
  b.querySelector('#pf').addEventListener('submit',async e=>{e.preventDefault();const v=k=>b.querySelector(k).value.trim();const btn=b.querySelector('#pSave');btn.disabled=true;btn.textContent='Saving…';
   const meta={d:v('#pD'),drill:v('#pDr'),dist:v('#pDi'),rds:v('#pR'),grp:v('#pG'),notes:v('#pN').slice(0,300)};
   try{await api.addPhoto(file,meta);if(b.querySelector('#pL').checked&&(meta.grp||meta.notes||meta.rds)){try{await api.addLog({d:meta.d,type:'Range',drill:meta.drill,dist:meta.dist,rds:meta.rds,best:'',avg:'',hits:'',grp:meta.grp,notes:'(photo) '+meta.notes})}catch(e){}}
    URL.revokeObjectURL(url);toast('Photo saved');if(RET){const f=RET;RET=null;f()}else{closeSheet();location.hash='#photos'}}
   catch(err){btn.disabled=false;btn.textContent='Save photo';const c=err&&err.code;toast((err&&err.name==='QuotaExceededError')?'This phone is out of storage for photos':(err&&err.message)||'Couldn’t save the photo')}})})}
function rPhotos(){const ps=[...S.photos].sort((a,b)=>(b.d||'').localeCompare(a.d||'')||(b.ts||0)-(a.ts||0));
 $('#pgrid').innerHTML=ps.length?ps.map(p=>{const i=cmp?cmp.indexOf(p.id):-1;return`<button class="pc ${i>=0?'sel':''}" data-pid="${esc(p.id)}">${i>=0?`<span class="badge">${i+1}</span>`:''}<img src="${BLANK}" data-ph="${esc(p.id)}" alt="Target, ${esc(nice(p.d))}" loading="lazy"><span class="cap"><b>${esc(nice(p.d))} · ${esc(p.drill)}</b>${esc([p.dist&&p.dist+' yd',p.grp&&p.grp+'″ group',p.rds&&p.rds+' rds'].filter(Boolean).join(' · '))}</span></button>`}).join(''):'<div class="empty" style="grid-column:1/-1">No photos yet. After each string, snap the target straight-on from about arm’s length, then tape it.</div>';
 $('#cmpBanner').hidden=!cmp;const st=Store.status();$('#photoNote').textContent=st.email?'Photos are saved on this phone and backed up to your private storage.':'Photos are saved on this phone. Sign in under Plan › Setup to back them up and sync.'}
$('#cmpBtn').onclick=()=>{cmp=[];rPhotos()};$('#cmpCancel').onclick=()=>{cmp=null;rPhotos()};
$('#pgrid').addEventListener('click',e=>{const b=e.target.closest('[data-pid]');if(!b)return;const p=S.photos.find(x=>x.id===b.dataset.pid);if(!p)return;
 if(cmp){const i=cmp.indexOf(p.id);if(i>=0)cmp.splice(i,1);else cmp.push(p.id);if(cmp.length===2){const [a,c]=cmp.map(id=>S.photos.find(x=>x.id===id));cmp=null;rPhotos();openCompare(a,c)}else rPhotos();return}
 openPhoto(p)});
function openPhoto(p){openSheet(`${nice(p.d)} · ${p.drill}`,`<img class="big-img" src="${BLANK}" data-ph="${esc(p.id)}" alt="Target photo"><div class="mets" style="margin:10px 0">${p.dist?`<span>${esc(p.dist)} yd</span>`:''}${p.rds?`<span>${esc(p.rds)} rds</span>`:''}${p.grp?`<span>${esc(p.grp)}″ group</span>`:''}<span>${esc(byId[p.drill]?.n||'General')}</span></div>${p.notes?`<p>${esc(p.notes)}</p>`:''}<div class="row"><button class="pri" id="phC">Compare with…</button><button id="phD">Delete</button></div>`,b=>{
  b.querySelector('#phC').onclick=()=>{cmp=[p.id];closeSheet();location.hash='#photos';rPhotos();toast('Now tap one more photo')};
  const del=b.querySelector('#phD');del.onclick=async()=>{if(del.dataset.c!=='1'){del.dataset.c='1';del.textContent='Tap again to delete';return}try{await api.delPhoto(p);closeSheet();toast('Deleted')}catch(e){toast('Couldn’t delete')}}})}
function openCompare(a,c){if((a.d||'')>(c.d||''))[a,c]=[c,a];const cap=p=>`${esc(nice(p.d))} · ${esc(p.drill)}${p.dist?' · '+esc(p.dist)+' yd':''}${p.grp?' · '+esc(p.grp)+'″':''}`;
 let diff='Add group sizes to both photos to see the change.';const ga=parseFloat(a.grp),gc=parseFloat(c.grp);if(ga>0&&gc>0){const dd=gc-ga;diff=`Group ${ga}″ → ${gc}″: <b style="color:${dd<=0?'var(--ok)':'var(--or2)'}">${dd<=0?'':'+'}${dd.toFixed(1)}″ (${(dd/ga*100).toFixed(0)}%)</b>`}
 if((a.dist||'')!==(c.dist||''))diff+=' <span class="mut">· different distances</span>';
 openSheet('Compare targets',`<div class="chips" role="group" aria-label="Compare view"><button data-m="side" aria-pressed="true">Side by side</button><button data-m="slide" aria-pressed="false">Slider</button></div><div class="diff">${diff}</div><div id="cmpV"></div>`,b=>{
  const side=()=>`<div class="cmpw"><figure><img src="${BLANK}" data-ph="${esc(a.id)}" alt="Earlier target"><figcaption><b>Before</b> · ${cap(a)}</figcaption></figure><figure><img src="${BLANK}" data-ph="${esc(c.id)}" alt="Later target"><figcaption><b>After</b> · ${cap(c)}</figcaption></figure></div>`;
  const slide=()=>`<div class="sld"><img src="${BLANK}" data-ph="${esc(c.id)}" alt="Later target"><img id="sTop" src="${BLANK}" data-ph="${esc(a.id)}" alt="Earlier target" style="clip-path:inset(0 50% 0 0)"><div class="ln" id="sLn" style="left:50%"></div><span class="tg" style="left:8px">Before · ${esc(nice(a.d))}</span><span class="tg" style="right:8px">After · ${esc(nice(c.d))}</span></div><input type="range" id="sR" min="0" max="100" value="50" aria-label="Slide between before and after" style="margin-top:10px">`;
  const v=b.querySelector('#cmpV');const set=m=>{v.innerHTML=m==='side'?side():slide();$$('[data-m]',b).forEach(x=>x.setAttribute('aria-pressed',x.dataset.m===m));const r=v.querySelector('#sR');if(r)r.oninput=()=>{v.querySelector('#sTop').style.clipPath=`inset(0 ${100-r.value}% 0 0)`;v.querySelector('#sLn').style.left=r.value+'%'}};
  set('side');b.querySelector('.chips').onclick=e=>{const x=e.target.closest('[data-m]');if(x)set(x.dataset.m)}})}


/* ================= ARSENAL ================= */
const KINDN={fire:'Firearms',optic:'Optics',can:'Suppressors'};
const KIND1={fire:'Firearm',optic:'Optic',can:'Suppressor'};
const FTYPES=[['pistol','Pistol'],['pcc','PCC / 9mm carbine'],['rifle','Rifle (AR)'],['sbr','Short-barrel AR'],['bolt','Bolt-action'],['pdw','PDW'],['other','Other']];
const OTYPES=[['reddot','Red dot'],['holo','Holographic'],['prism','Prism'],['lpvo','LPVO'],['scope','Scope'],['mag','Magnifier'],['irons','Iron sights']];
const CLICKU=[['MOA','MOA per click'],['MIL','MIL per click']];
const CAT=(window.RB_CATALOG||[]);const CATBY=Object.fromEntries(CAT.map(c=>[c.id,c]));
const FIELDS={
 fire:[['type','Type','sel',FTYPES],['cal','Caliber','text','9mm, 5.56 NATO, 300 BLK'],['barrel','Barrel (in)','num'],['twist','Twist','text','1:7'],['gas','Gas system / action','text','Carbine, mid-length…'],['thread','Muzzle thread','text','1/2x28'],['opticId','Optic','ref','optic'],['sightHeight','Sight height (in)','num','Bore center to optic center'],['zero','Zero','text','15 yd, 50/200…'],['startRounds','Rounds before tracking','int'],['cleanEvery','Clean every (rounds)','int']],
 optic:[['otype','Type','sel',OTYPES],['footprint','Footprint / mount','text','RMR, Aimpoint Micro…'],['reticle','Reticle','text','2 MOA dot, ACSS…'],['dot','Dot size (MOA)','num'],['click','Adjustment per click','num','0.5'],['clickUnit','Click unit','sel',CLICKU],['mag','Magnification','text','1x, 1-6x, 3x'],['battery','Battery type','text','CR2032'],['batteryDate','Battery changed','date'],['mountedOn','Mounted on','ref','fire']],
 can:[['cal','Caliber rating','text','5.56, .30 cal'],['mount','Mount system','text','HUB, Q Quickie…'],['thread','Thread / adapter','text','1/2x28'],['length','Length (in)','num'],['weight','Weight (oz)','num'],['usedOn','Usually on','ref','fire'],['poi','Point-of-impact shift with it on','text','e.g. 1 MOA low, 0.5 right'],['startRounds','Rounds before tracking','int'],['cleanEvery','Clean every (rounds)','int']]
};
const SEED=[['saint16',''],['recce11','Runs with and without the Huxwrx Ventum 556'],['ddm4pdw300','Muzzle: Q Cherry Bomb. Runs with and without the Q Trash Panda'],['kuna',''],['ventum556',''],['trashpanda','On the DDM4 300 BLK via the Q Cherry Bomb']];
const fromCat=(c,extra={})=>{const r={cat:c.k,name:c.name,catalogId:c.id,v:c.v||0,src:c.src||''};for(const f of FIELDS[c.k])if(c[f[0]]!=null)r[f[0]]=String(c[f[0]]);if(c.sh)r.shHint=c.sh;if(c.notes)r.notes=c.notes;return{...r,...extra}};
function gunRounds(g){const k=g.cat==='can'?'can':'gun';return(+g.startRounds||0)+S.log.filter(x=>x[k]===g.id).reduce((a,x)=>a+(+x.rds||0),0)}
function dueItems(){const out=[];for(const g of S.guns){const r=gunRounds(g);if(g.cat!=='optic'&&+g.cleanEvery>0&&r-(+g.cleanAt||0)>=+g.cleanEvery)out.push({name:g.name,msg:`cleaning due (${r-(+g.cleanAt||0)} rounds since last)`});if(g.cat==='optic'&&g.batteryDate){const d=parse(g.batteryDate);if(d&&(today()-d)/864e5>365)out.push({name:g.name,msg:'optic battery is over a year old'})}}return out}
function defaultGun(firearm){const g=S.guns.find(x=>x.cat==='fire'&&x.type===firearm);return g?g.id:''}
function gunOpts(sel,cat){const list=S.guns.filter(g=>g.cat===cat);return`<option value="">${cat==='can'?'None':'—'}</option>`+list.map(g=>`<option value="${esc(g.id)}" ${g.id===sel?'selected':''}>${esc(g.name)}</option>`).join('')}
const lab=(list,v)=>(list.find(x=>x[0]===v)||[,''])[1];
function opticFor(g){if(g.opticId){const o=S.guns.find(x=>x.id===g.opticId);if(o)return o.name}const o=S.guns.find(x=>x.cat==='optic'&&x.mountedOn===g.id);return o?o.name:(g.optic||'')}
function subLine(g){if(g.cat==='fire')return[lab(FTYPES,g.type),g.cal,g.barrel&&g.barrel+'″',g.twist&&g.twist+' twist',opticFor(g)].filter(Boolean).join(' · ');
 if(g.cat==='optic')return[lab(OTYPES,g.otype),g.reticle,g.click&&`${g.click} ${g.clickUnit||'MOA'}/click`,g.mag,g.mountedOn&&gunName(g.mountedOn)&&'on '+gunName(g.mountedOn)].filter(Boolean).join(' · ');
 return[g.cal,g.length&&g.length+'″',g.weight&&g.weight+' oz',g.usedOn&&gunName(g.usedOn)&&'on '+gunName(g.usedOn)].filter(Boolean).join(' · ')}
function rArsenal(){const el=$('#arsList');$('#seedGun').hidden=S.guns.length>0;
 if(!S.guns.length){el.innerHTML='<div class="empty">Nothing here yet. Tap “Add my setups” to load your rifles, the Kuna and your suppressors with their specs, then add your pistols and optics.</div>';return}
 el.innerHTML=Object.keys(KINDN).map(cat=>{const list=S.guns.filter(g=>g.cat===cat).sort((a,b)=>(a.name||'').localeCompare(b.name||''));if(!list.length)return'';
  return`<h3 class="ptitle">${KINDN[cat]}</h3>`+list.map(g=>{const r=gunRounds(g);const since=r-(+g.cleanAt||0);const due=+g.cleanEvery>0&&since>=+g.cleanEvery;const bat=g.batteryDate&&(today()-parse(g.batteryDate))/864e5>365;
   return`<div class="gun"><div class="gh"><div><b>${esc(g.name)}</b><span>${esc(subLine(g))}</span></div>${cat!=='optic'?`<div class="rc2"><b>${r}</b><span>rounds</span></div>`:''}</div>${g.notes?`<p class="sm mut" style="margin:6px 0 0">${esc(g.notes)}</p>`:''}<div class="mets" style="margin-top:8px">${cat!=='optic'&&+g.cleanEvery?`<span class="${due?'due':''}">${due?'Clean now':'Clean in '+(+g.cleanEvery-since)} · every ${esc(g.cleanEvery)}</span>`:''}${g.zero?`<span>zero ${esc(g.zero)}</span>`:''}${g.sightHeight?`<span>sight ${esc(g.sightHeight)}″</span>`:''}${cat==='optic'&&g.battery?`<span>${esc(g.battery)}</span>`:''}${g.batteryDate?`<span class="${bat?'due':''}">battery ${esc(nice(g.batteryDate))}</span>`:''}${g.poi?`<span>POI ${esc(g.poi)}</span>`:''}${g.catalogId&&!+g.v?'<span>specs unconfirmed</span>':''}</div><div class="row" style="margin-top:10px"><button data-ge="${esc(g.id)}">Edit</button>${+g.cleanEvery&&cat!=='optic'?`<button data-gc="${esc(g.id)}">Mark cleaned</button>`:''}</div></div>`}).join('')}).join('')}
function fieldHTML(f,g){const [k,l,t,x]=f;const v=g[k]??'';
 if(t==='sel')return`<label>${l}<select data-f="${k}">${x.map(([a,b])=>`<option value="${a}" ${v===a?'selected':''}>${b}</option>`).join('')}</select></label>`;
 if(t==='ref')return`<label>${l}<select data-f="${k}">${gunOpts(v,x)}</select></label>`;
 if(t==='date')return`<label>${l}<input type="date" data-f="${k}" value="${esc(v)}"></label>`;
 if(t==='num'||t==='int')return`<label>${l}<input type="number" data-f="${k}" min="0" step="${t==='int'?'1':'any'}" inputmode="${t==='int'?'numeric':'decimal'}" value="${esc(v)}" placeholder="${esc(x||'')}"></label>`;
 return`<label>${l}<input data-f="${k}" value="${esc(v)}" placeholder="${esc(x||'')}"></label>`}
function catSearch(q,kind){const ts=q.toLowerCase().split(/\s+/).filter(Boolean);if(!ts.length)return[];const hit=c=>{const s=(c.name+' '+(c.cal||'')+' '+(c.reticle||'')).toLowerCase();return ts.every(t=>s.includes(t))};let r=CAT.filter(c=>c.k===kind&&hit(c));if(r.length<3)r=r.concat(CAT.filter(c=>c.k!==kind&&hit(c)));return r.slice(0,8)}
function openGunForm(g0){let g=g0?{...g0}:{cat:'fire',type:'pistol'};const isNew=!g.id;
 const body=()=>`<label class="w2">Search the catalog<input id="cq" type="search" autocomplete="off" placeholder="e.g. Holosun 507C, Saint, Trash Panda"></label><div id="cres" class="cres w2"></div>
 <div class="seg2 w2" role="group" aria-label="Kind">${Object.keys(KIND1).map(k=>`<button type="button" data-kind="${k}" aria-pressed="${g.cat===k}">${KIND1[k]}</button>`).join('')}</div>
 <div id="srcLine" class="w2 sm">${g.catalogId?(+g.v?`Specs from the catalog, checked against the maker${g.src?` — <a href="${esc(g.src)}" target="_blank" rel="noopener">source</a>`:''}.`:'Specs from the catalog, not yet checked against the maker — confirm the click value and twist before relying on holdovers.'):'Search above, or fill in the fields yourself.'}</div>
 <label class="w2">Name<input data-f="name" required value="${esc(g.name||'')}" placeholder="${g.cat==='fire'?'e.g. Glock 19 MOS':g.cat==='optic'?'e.g. Holosun 507C':'e.g. Q Trash Panda'}"></label>
 ${FIELDS[g.cat].map(f=>fieldHTML(f,g)).join('')}
 ${g.cat==='fire'&&g.shHint?`<p class="w2 sm mut" style="margin:-4px 0 0">${esc(g.shHint)}</p>`:''}
 <label class="w2">Notes<input data-f="notes" value="${esc(g.notes||'')}"></label>
 <button class="pri big w2" type="submit">${isNew?'Add':'Save'}</button>${isNew?'':'<button type="button" class="w2" id="gDel">Remove from Arsenal</button>'}`;
 const read=b=>{$$('[data-f]',b).forEach(e=>{g[e.dataset.f]=e.value.trim()})};
 openSheet(isNew?'Add to Arsenal':g.name,`<form class="form" id="gf"></form>`,b=>{const form=b.querySelector('#gf');
  const draw=()=>{form.innerHTML=body();bind()};
  const bind=()=>{const q=form.querySelector('#cq'),res=form.querySelector('#cres');
   q.oninput=()=>{const r=catSearch(q.value,g.cat);res.innerHTML=r.map(c=>`<button type="button" data-cid="${c.id}"><b>${esc(c.name)}</b><span>${esc(KIND1[c.k])} · ${esc([c.cal,c.barrel&&c.barrel+'″',c.twist,c.reticle,c.click&&c.click+' '+(c.clickUnit||'MOA')+'/click',c.length&&c.length+'″'].filter(Boolean).join(' · '))}${c.v?' · checked':''}</span></button>`).join('')||(q.value.trim()?'<p class="sm mut">Not in the catalog — fill in the fields below.</p>':'')};
   res.onclick=e=>{const x=e.target.closest('[data-cid]');if(!x)return;read(form);const c=CATBY[x.dataset.cid];const keep={id:g.id,startRounds:g.startRounds,cleanEvery:g.cleanEvery,cleanAt:g.cleanAt,batteryDate:g.batteryDate,mountedOn:g.mountedOn,usedOn:g.usedOn,opticId:g.opticId,zero:g.zero,sightHeight:g.sightHeight};g={...fromCat(c),...Object.fromEntries(Object.entries(keep).filter(([,v])=>v)),notes:g.notes||c.notes||''};draw()};
   $$('[data-kind]',form).forEach(k=>k.onclick=()=>{read(form);g.cat=k.dataset.kind;draw()});
   const del=form.querySelector('#gDel');if(del)del.onclick=async()=>{if(del.dataset.c!=='1'){del.dataset.c='1';del.textContent='Tap again to remove (log entries stay)';return}await Store.delGun(g.id);closeSheet();toast('Removed')};
   form.onsubmit=async e=>{e.preventDefault();read(form);if(!g.name){toast('Give it a name');return}const keys=new Set(['id','cat','name','notes','catalogId','v','src','shHint','cleanAt','optic',...FIELDS[g.cat].map(f=>f[0])]);const rec=Object.fromEntries(Object.entries(g).filter(([k,v])=>keys.has(k)&&v!==''&&v!=null));rec.name=String(rec.name).slice(0,80);if(rec.notes)rec.notes=String(rec.notes).slice(0,300);
    try{await Store.saveGun(rec);toast(isNew?'Added':'Saved');closeSheet()}catch(err){toast('Couldn’t save')}}};
  draw()})}
$('#addGun').onclick=()=>openGunForm(null);
$('#seedGun').onclick=async()=>{for(const [id,note] of SEED){const c=CATBY[id];if(c)await Store.saveGun(fromCat(c,note?{notes:note}:{}))}toast('Added your setups — add your pistols and optics next')};
$('#arsList').addEventListener('click',async e=>{const ed=e.target.closest('[data-ge]');if(ed){const g=S.guns.find(x=>x.id===ed.dataset.ge);if(g)openGunForm(g);return}const cl=e.target.closest('[data-gc]');if(cl){const g=S.guns.find(x=>x.id===cl.dataset.gc);if(g){await Store.saveGun({...g,cleanAt:String(gunRounds(g))});toast('Marked cleaned')}}});

/* ================= PRINT ================= */
const tPage=k=>{const t=TGT[k];return t?`<div class="pg ${t.o==='p'?'tp':t.o==='l'?'tl':'tt'}">${t.fn()}</div>`:''};
const wrapDoc=(name,body,ap)=>`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(name)}</title><style>${PCSS}.chk{display:inline-block;width:10pt;height:10pt;border:1px solid #333;margin-right:5pt;vertical-align:-1pt}.tag{font-size:9pt;color:#555}</style></head><body>${body}${ap?'<script>addEventListener("load",()=>setTimeout(()=>print(),500))</scr'+'ipt>':''}</body></html>`;
function cardPage(title,rows,sub){const r=[...rows];while(r.length<10)r.push(['','']);return`<div class="pg rcp"><h1>${esc(title)}</h1><p class="mut">${esc(sub||'')}</p><table class="hd"><tr><td>Date</td><td>Range / lane</td><td>Gun + optic</td><td>Ammo</td><td>Suppressor / holster</td></tr><tr><td>&nbsp;</td><td></td><td></td><td></td><td></td></tr></table><table class="lg"><thead><tr><th style="width:34%">Drill</th><th>Rds</th><th>Dist</th><th>Times (best / splits)</th><th>Hits / group</th><th>Photo #</th></tr></thead><tbody>${r.map(x=>`<tr><td>${x[0]?'<span class="chk"></span>'+esc(x[0]):''}</td><td>${esc(x[1]||'')}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody></table><div class="ft"><div><b>Worked</b></div><div><b>Fix next time</b></div><div><b>Next par times</b></div></div></div>`}
function curPhase(en){const s=sessionFor(en,today());return s&&s.kind!=='pre'?s.ph:1}
function dryWeek(en){const p=en.pack,ph=curPhase(en);const order=en.days.slice().sort((a,b)=>((a+6)%7)-((b+6)%7));const list=p.dry[ph]||p.dry[Object.keys(p.dry).pop()];
 const rows=order.map((dw,i)=>{const s=list[i%list.length];return`<tr><td><b>${DAYN[dw]}</b><br>${esc(s[0])} · ${esc(s[1])}</td><td>${s[2].map(id=>`<div><span class="chk"></span>${id} ${esc(byId[id].n)}</div>`).join('')}</td><td></td><td></td></tr>`}).join('');
 return`<div class="pg"><h1>${esc(p.short)} dry-fire week · Phase ${ph}: ${esc(p.phaseNames[ph])}</h1><p><b>Every session:</b> <span class="chk"></span>Ammo in another room <span class="chk"></span>Checked empty ×3 <span class="chk"></span>Safe backstop <span class="chk"></span>Say “dry fire is over” at the end</p><table><thead><tr><th style="width:26%">Day</th><th>Drills</th><th style="width:16%">Par / best</th><th style="width:22%">Notes</th></tr></thead><tbody>${rows}<tr><td><b>${DAYN[en.rangeDay]}</b></td><td>Range day${p.rangeEvery>1?` (every ${p.rangeEvery} weeks)`:''} — see the range packet</td><td></td><td></td></tr></tbody></table><p class="mut">${esc(p.gates[ph])}</p></div>`}
function packBook(p){const sch=Object.keys(p.dry).map(ph=>`<h3>Phase ${ph}: ${esc(p.phaseNames[ph])}</h3><table><tbody>${p.dry[ph].map((s,i)=>`<tr><td>Session ${i+1}</td><td>${esc(s[0])} · ${esc(s[1])}</td><td>${s[2].join(', ')}</td></tr>`).join('')}</tbody></table>`).join('');
 const rc=[...p.range,p.std].map(c=>`<h3>${esc(c.p)} <span class="tag">${esc(c.r)}</span></h3><table><tbody>${c.rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>`).join('');
 const dr=Object.keys(p.cats).map(c=>`<h3>${esc(p.cats[c])}</h3>`+p.drills.filter(d=>p.catOf(d)===c).map(d=>`<details open><summary>${d.id} · ${esc(d.n)} <span class="mut">(${esc(d.w)} · ${esc(d.t)})</span></summary>${drillBody(d)}</details>`).join('')).join('');
 return`<div class="pg"><h1>${esc(p.title)}</h1><p>${esc(p.summary)}</p><p class="mut">${esc(p.needs)}</p><h2>Roadmap</h2>${p.phases.map(x=>`<div class="ph"><b>${esc(x.weeks)} · ${esc(x.title)}</b><br>${esc(x.desc)}<br><i>Gate:</i> ${esc(x.gate)}</div>`).join('')}<h2>Dry-fire sessions</h2>${sch}<h2>Range day cards</h2>${rc}</div><div class="pg"><h2>Fundamentals</h2>${p.fundHTML}<h2>Standards</h2>${p.stdHTML}</div><div class="pg"><h2>Drills</h2>${dr}</div>`}
function packets(){const out=[];for(const en of enrolled()){const p=en.pack,ph=curPhase(en),c=p.range[Math.min(ph,p.range.length)-1];const tg=p.targets[ph]||[];
  out.push({k:p.id+':range',t:`${p.short} range packet`,d:`Phase ${ph} card, pre-filled (${c.r}), plus ${tg.length} target${tg.length===1?'':'s'}`,b:()=>cardPage(`${c.p}`,c.rows,c.r)+tg.map(tPage).join('')});
  out.push({k:p.id+':std',t:`${p.short} Standards Day packet`,d:'Pre-filled test card plus its targets',b:()=>cardPage(p.std.p,p.std.rows,'Cold. First rep counts. Compare to the Standards table.')+(p.targets.std||[]).map(tPage).join('')});
  out.push({k:p.id+':dry',t:`${p.short} dry-fire week sheet`,d:`Phase ${ph}: your ${en.days.length} training days, par blanks, dry-fire target`,b:()=>dryWeek(en)+(p.targets.dry||[]).map(tPage).join('')})}
 out.push({k:'targets',t:'All targets',d:`${Object.keys(TGT).length} targets at true size (letter, landscape and one 11×17)`,b:()=>Object.keys(TGT).map(tPage).join('')});
 out.push({k:'cards',t:'Blank range cards',d:'Two blank cards for any session',b:()=>cardPage('Range card',[],'')+cardPage('Range card',[],'')});
 out.push({k:'book',t:'Full plan book',d:'Every enrolled course: roadmap, sessions, range cards, fundamentals, standards, drills, plus gear and safety notes',b:()=>enrolled().map(e=>packBook(e.pack)).join('')+`<div class="pg"><h2>Other things to consider</h2>${$('#notesBody').innerHTML}</div>`+cardPage('Range card',[],'')});
 return out}
const thumb=`<svg viewBox="0 0 44 56" aria-hidden="true"><rect x="1" y="1" width="42" height="54" rx="3" fill="#fff" stroke="var(--line)"/><circle cx="22" cy="26" r="13" fill="none" stroke="#111" stroke-width="2"/><circle cx="22" cy="26" r="3" fill="#ff5a1f"/></svg>`;
function rPrint(){$('#packs').innerHTML=packets().map(p=>`<div class="pk">${thumb}<div class="tx"><b>${esc(p.t)}</b><span>${esc(p.d)}</span></div><div class="pkb"><button class="pri" data-pk="${p.k}">Print</button><button data-pks="${p.k}">Save</button></div></div>`).join('');
 $('#tpacks').innerHTML=Object.entries(TGT).map(([k,t])=>`<div class="pk"><div class="tx"><b>${esc(t.name)}</b><span>${esc(t.desc)}</span><span class="paper">${esc(t.paper)}</span></div><div class="pkb"><button data-tk="${k}">Print</button><button data-tks="${k}">Save</button></div></div>`).join('');
 $('#buy').innerHTML=(window.RB_BUY||[]).map(([n,d,u])=>`<a class="pk buy" href="${esc(u)}" target="_blank" rel="noopener"><div class="tx"><b>${esc(n)}</b><span>${esc(d)}</span><span class="paper">${esc(new URL(u).hostname.replace('www.',''))}</span></div><span class="go">Open ↗</span></a>`).join('')}
function save(name,body,mode){const html=wrapDoc(name,body,mode==='print');if(mode==='print'){const u=URL.createObjectURL(new Blob([html],{type:'text/html'}));const w=window.open(u,'_blank');setTimeout(()=>URL.revokeObjectURL(u),120000);if(w){toast('Opened — print at 100% / actual size');return}}download(name.replace(/[^\w\s.-]/g,'')+'.html',html,'text/html');toast('Saved — open it and print at 100%')}
document.addEventListener('click',e=>{const a=e.target.closest('[data-pk],[data-pks]');if(a){const k=a.dataset.pk||a.dataset.pks;const p=packets().find(x=>x.k===k);if(p)save(p.t.replace(/[’']/g,''),p.b(),a.dataset.pk?'print':'save');return}const t=e.target.closest('[data-tk],[data-tks]');if(t){const k=t.dataset.tk||t.dataset.tks;save('Target - '+TGT[k].name.replace(/[^\w\s-]/g,''),tPage(k),t.dataset.tk?'print':'save')}});

/* ================= MORE: courses, plan, gear ================= */
function rCourses(){const pc=(S.cfg&&S.cfg.packs)||null;const ens=enrolled();
 $('#courses').innerHTML=PACKS.map(p=>{const en=ens.find(e=>e.pack===p);const st=en&&sessionFor(en,today());
  return`<div class="course ${en?'on':''}"><div class="gh"><div><b>${esc(p.title)}</b><span>${esc(p.summary)}</span></div></div><p class="sm mut" style="margin:6px 0">${esc(p.needs)}</p>${en?`<div class="mets"><span>${st&&st.kind!=='pre'?`Week ${st.wk} · Phase ${st.ph}`:'Starts '+nice(en.start)}</span><span>${en.days.map(d=>DAYN[d].slice(0,3)).join(' ')}</span><span>range ${DAYN[en.rangeDay].slice(0,3)}${p.rangeEvery>1?` · every ${p.rangeEvery} wks`:''}</span>${en.gun&&gunName(en.gun)?`<span>${esc(gunName(en.gun))}</span>`:''}</div>`:''}<div class="row" style="margin-top:10px">${en?`<button data-ce="${p.id}">Change days / gun</button><button data-cp="${p.id}">See the plan</button>`:`<button class="pri" data-ce="${p.id}">Start this course</button><button data-cp="${p.id}">Preview</button>`}</div></div>`}).join('')}
function openEnroll(id){const p=PK[id];const pc=packCfg();const cur=pc[id]&&!pc[id].off?pc[id]:null;const days=cur&&Array.isArray(cur.days)?cur.days.map(Number):p.defaultDays;const rd=cur&&cur.rangeDay!=null?+cur.rangeDay:p.rangeDay;const gun=cur&&cur.gun||defaultGun(p.firearm);
 const nextMon=addDays(today(),(8-today().getDay())%7||7);
 openSheet(cur?p.title:`Start: ${p.title}`,`<form class="form" id="ef"><label class="w2">Start date<input type="date" id="eS" required value="${esc(cur?cur.start||'':ymd(nextMon))}"></label><div class="w2"><label>Dry-fire days</label><div class="daypick">${WEEK.map(d=>`<label><input type="checkbox" value="${d}" ${days.includes(d)?'checked':''}><span>${DAYN[d].slice(0,3)}</span></label>`).join('')}</div><p class="sm mut" style="margin:4px 0 0">Suggested: ${p.defaultDays.map(d=>DAYN[d].slice(0,3)).join(', ')}. Sessions run in order across the days you pick.</p></div><label>Range day<select id="eR">${WEEK.map(d=>`<option value="${d}" ${d===rd?'selected':''}>${DAYN[d]}</option>`).join('')}</select></label><label>Gun<select id="eG">${gunOpts(gun,'fire')}</select></label><button class="pri big w2" type="submit">${cur?'Save':'Start course'}</button>${cur?'<button type="button" class="w2" id="eOff">Leave this course</button>':''}</form><p class="sm mut">${p.rangeEvery>1?`Range days come every ${p.rangeEvery} weeks for this course. `:''}Your log and checkmarks stay if you leave.</p>`,b=>{
  b.querySelector('#ef').addEventListener('submit',e=>{e.preventDefault();const ds=$$('.daypick input',b).filter(x=>x.checked).map(x=>+x.value);if(!ds.length){toast('Pick at least one day');return}const pc2=packCfg();pc2[id]={start:b.querySelector('#eS').value,days:ds,rangeDay:+b.querySelector('#eR').value,gun:b.querySelector('#eG').value};saveCfg(pc2);closeSheet();toast(cur?'Saved':'Course added to Today')});
  const off=b.querySelector('#eOff');if(off)off.onclick=()=>{if(off.dataset.c!=='1'){off.dataset.c='1';off.textContent='Tap again to leave';return}const pc2=packCfg();pc2[id]={...pc2[id],off:true};saveCfg(pc2);closeSheet()}})}
$('#courses').addEventListener('click',e=>{const a=e.target.closest('[data-ce]');if(a){openEnroll(a.dataset.ce);return}const b=e.target.closest('[data-cp]');if(b){planPack=b.dataset.cp;rPlan();$('#m-plan').scrollIntoView({block:'start'})}});
let planPack=null;
function rPlan(){const ens=enrolled();if(!planPack||!PK[planPack])planPack=(ens[0]||{pack:PACKS[0]}).pack.id;const p=PK[planPack];const en=ens.find(e=>e.pack===p);const ph=en?curPhase(en):0;
 $('#planChips').innerHTML=PACKS.map(x=>`<button data-pp="${x.id}" aria-pressed="${x.id===p.id}">${esc(x.short)}</button>`).join('');
 $('#lifeWrap').hidden=p.id!=='pistol';
 const sch=Object.keys(p.dry).map(n=>`<tr><td>Phase ${n}</td><td>${p.dry[n].map((s,i)=>`<b>${esc(s[0])}</b> · ${esc(s[1])}<br><span class="mut sm">${s[2].map(id=>`${id} ${esc(byId[id].n)}`).join(' · ')}</span>`).join('<br>')}</td></tr>`).join('');
 const rc=[...p.range,p.std].map(c=>{const tot=c.rows.reduce((a,r)=>a+(+r[1]||0),0);return`<div class="rc"><h3>${esc(c.p)}<span>${esc(c.r)}</span></h3><table><tbody>${c.rows.map(r=>`<tr><td>${esc(r[0])}</td><td class="n">${esc(r[1])}</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="n"><b>${tot}</b></td></tr></tbody></table></div>`}).join('');
 $('#planBody').innerHTML=`<p class="mut sm">${esc(p.summary)}</p>
 <details class="acc" open><summary>Roadmap</summary><div><p class="mut sm">Move on when you pass the gate, not when the calendar says so.</p><div class="phases">${p.phases.map(x=>`<div class="ph ${x.n===ph?'on':''}"><div class="w">${esc(x.weeks)}</div><h3>${x.n} · ${esc(x.title)}</h3><p>${esc(x.desc)}</p><div class="gate"><b>Gate:</b> ${esc(x.gate)}</div></div>`).join('')}</div></div></details>
 <details class="acc"><summary>Dry-fire sessions</summary><div><table class="stack"><thead><tr><th>Phase</th><th>Sessions, in order across your training days</th></tr></thead><tbody>${sch}</tbody></table><p class="sm mut">Daily block: safety ritual → warm-up → the session’s drills → 5 perfect slow reps → log it and say “dry fire is over.”</p></div></details>
 <details class="acc"><summary>Range day cards</summary><div>${rc}</div></details>
 <details class="acc"><summary>Fundamentals</summary><div>${p.fundHTML}</div></details>
 <details class="acc"><summary>Standards</summary><div>${p.stdHTML}</div></details>`;
 if(p.id==='pistol')requestAnimationFrame(()=>{try{drawLife()}catch(e){}})}
$('#planChips').addEventListener('click',e=>{const b=e.target.closest('[data-pp]');if(!b)return;planPack=b.dataset.pp;rPlan()});
$('#moreNav').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){const t=document.getElementById(b.dataset.go);if(t)t.scrollIntoView({block:'start'})}});
$('#gearTbl').innerHTML=GEAR.map(g=>`<tr><td><b>${g[0]}</b></td><td>${g[1]}</td><td class="n">${g[2]}</td><td><span class="pill ${g[3]==='Must'?'must':''}">${g[3]}</span></td></tr>`).join('');

const life=$('#life');
function drawLife(){if(life.clientWidth<50)return;const W=life.clientWidth,H=life.clientHeight,narrow=W<520,P=narrow?12:24;const x=t=>P+t*(W-2*P)/4;const by=H-96,bh=30;
 const segs=[[0,.5,'#8b929b',narrow?'Draw':'Draw'],[.5,1.2,'#c9b07a','Rack'],[1.2,1.9,'#ff5a1f',narrow?'Aim':'Dot + press']];
 const shots=[[1.9,'L'],[2.15,'L'],[2.5,'C'],[2.75,'C'],[3.1,'R'],[3.35,'R']];
 const r=Math.min(58,W*.085,(by-46)/2);const tc=[[W*.22,'L'],[W*.5,'C'],[W*.78,'R']];const ty=r+14;
 let s='';
 tc.forEach(([cx,l],k)=>{s+=`<circle cx="${cx}" cy="${ty}" r="${r}" fill="#d8c6a0"/><circle cx="${cx}" cy="${ty}" r="${r*.72}" fill="none" stroke="#1f2328" stroke-width="2"/><circle cx="${cx}" cy="${ty}" r="${r*.3}" fill="#1f2328"/><text x="${cx}" y="${ty+r+20}" text-anchor="middle" fill="#c9cdd2" font-size="14" font-weight="600">${l}</text>`;const hx=[[-.12,-.08],[.1,.06]];hx.forEach(([dx,dy])=>{s+=`<circle cx="${cx+dx*r}" cy="${ty+dy*r}" r="${Math.max(3,r*.07)}" fill="#ff5a1f" stroke="#fff" stroke-width="1"/>`})});
 segs.forEach(([a,b,c,l])=>{const w=x(b)-x(a);s+=`<rect x="${x(a)}" y="${by}" width="${w-2}" height="${bh}" rx="4" fill="${c}"/>`;if(w>l.length*9+12)s+=`<text x="${x(a)+8}" y="${by+20}" fill="#16191c" font-size="14" font-weight="700">${l}</text>`});
 for(let i=0;i<shots.length;i++){const [t,l]=shots[i];const prev=i?shots[i-1][0]:null;if(prev!==null){s+=`<rect x="${x(prev)+1}" y="${by+bh/2-3}" width="${x(t)-x(prev)-2}" height="6" rx="3" fill="${l===shots[i-1][1]?'#f1f2f3':'#6b727b'}"/>`}s+=`<line x1="${x(t)}" x2="${x(t)}" y1="${by-14}" y2="${by+bh}" stroke="#ff5a1f" stroke-width="3"/>`;if(!narrow||i%2===0)s+=`<text x="${x(t)}" y="${by-20}" text-anchor="middle" fill="#f1f2f3" font-size="12" font-weight="600">${l}</text>`}
 const ly=by+bh+22;if(!narrow){s+=`<text x="${(x(1.9)+x(2.15))/2}" y="${ly}" text-anchor="middle" fill="#c9cdd2" font-size="12">split .25</text><text x="${(x(2.15)+x(2.5))/2+14}" y="${ly}" text-anchor="middle" fill="#c9cdd2" font-size="12">transition .35</text>`}
 for(let t=0;t<=4;t++){s+=`<line x1="${x(t)}" x2="${x(t)}" y1="${H-26}" y2="${H-18}" stroke="#8b929b"/><text x="${x(t)}" y="${H-4}" text-anchor="${t===0?'start':t===4?'end':'middle'}" fill="#8b929b" font-size="12">${t}.0 s</text>`}
 s+=`<line x1="${x(0)}" x2="${x(4)}" y1="${H-22}" y2="${H-22}" stroke="#4a5058"/>`;
 s+=`<text x="${W-P}" y="${by-38}" text-anchor="end" fill="#ff5a1f" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="${narrow?26:36}">3.35</text>`;
 life.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`}
const lifeRO=new ResizeObserver(drawLife);lifeRO.observe(life);




/* ================= ROUTER ================= */
const SCR=['today','drills','log','photos','arsenal','more'];
function route(){let h=location.hash.slice(1);if(h==='plan'||h==='print')h='more';if(!SCR.includes(h))h='today';$$('.scr').forEach(s=>s.classList.toggle('on',s.id==='s-'+h));$$('.tabs a').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+h?'page':'false'));window.scrollTo(0,0);if(h==='more')requestAnimationFrame(()=>{try{drawLife()}catch(e){}});if(h==='log')requestAnimationFrame(drawCharts)}
addEventListener('hashchange',route);
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(drawCharts,150)});
function renderAll(){rToday();rLog();rPhotos();rArsenal();rPrint();rCourses();rPlan();rAcct()}
rDrills();renderAll();route();
/* ================= ACCOUNT + BACKUP ================= */
function ago(iso){if(!iso)return'never';const s=(Date.now()-new Date(iso))/1000;return s<60?'just now':s<3600?Math.round(s/60)+' min ago':s<86400?Math.round(s/3600)+' h ago':nice(ymd(new Date(iso)))}
function rAcct(){const st=Store.status();const el=$('#acct'),dot=$('#syncDot');
 const lab={local:'Saved on this device',signedout:'Not signed in — saved on this device',idle:'Synced '+ago(st.last),syncing:'Syncing…',offline:'Offline — saved here, will sync later',error:'Sync problem — tap Plan › Setup'}[st.state]||'';
 dot.className='sd '+st.state;dot.title=lab;dot.setAttribute('aria-label',lab);
 if(!st.enabled){el.dataset.v='none';el.innerHTML='<p class="sm">Sync isn’t set up on this copy of the app. Everything is saved on this device; use Export backup to keep a copy.</p>';return}
 if(!st.email){if(el.dataset.v==='in')return;el.dataset.v='in';
  el.innerHTML=`<p class="sm mut">Sign in to back up and sync your log, checkmarks and target photos between devices.</p><form class="form" id="authF"><label class="w2">Email<input type="email" id="aE" autocomplete="username" required></label><label class="w2">Password<input type="password" id="aP" autocomplete="current-password" minlength="8" required></label><button class="pri" type="submit">Sign in</button><button type="button" id="aUp">Create account</button></form><p class="sm" id="aMsg" aria-live="polite"></p>`;
  const go=async up=>{const e=$('#aE').value.trim(),p=$('#aP').value;if(!e||p.length<8){$('#aMsg').textContent='Enter your email and a password of at least 8 characters.';return}$('#aMsg').textContent=up?'Creating account…':'Signing in…';try{if(up){const d=await Store.signUp(e,p);$('#aMsg').textContent=d&&d.session?'Account created — you’re signed in.':'Check your email to confirm the account, then sign in here.'}else{await Store.signIn(e,p)}}catch(err){$('#aMsg').textContent=(err&&err.message)||'Sign-in failed'}};
  $('#authF').addEventListener('submit',ev=>{ev.preventDefault();go(false)});$('#aUp').onclick=()=>go(true);return}
 el.dataset.v='out';el.innerHTML=`<p style="margin:0 0 4px"><b>${esc(st.email)}</b></p><p class="sm" style="margin:0 0 10px">${esc(lab)}${st.pending?` · ${st.pending} change${st.pending>1?'s':''} waiting`:''}${st.state==='error'?`<br><span class="mut">${esc(st.msg)}</span>`:''}</p><div class="row"><button id="aSync">Sync now</button><button id="aOut">Sign out</button></div>`;
 $('#aSync').onclick=()=>Store.sync();const o=$('#aOut');o.onclick=async()=>{if(o.dataset.c!=='1'){o.dataset.c='1';o.textContent='Tap again to sign out';return}await Store.signOut()}}
$('#expBtn').onclick=()=>{download(`range-book-backup-${ymd(today())}.json`,Store.exportJSON(),'application/json');toast('Backup saved (log, checkmarks, settings; photos sync separately)')};
$('#impIn').addEventListener('change',async()=>{const f=$('#impIn').files[0];if(!f)return;try{const n=await Store.importJSON(await f.text());toast(`Imported ${n} item${n===1?'':'s'}`)}catch(e){toast((e&&e.message)||'Import failed')}$('#impIn').value=''});

/* ================= START ================= */
Store.onChange(()=>{pull();renderAll()});
(async()=>{try{await Store.init()}catch(e){toast('Storage unavailable: '+((e&&e.message)||e))}pull();renderAll()})();
if('serviceWorker' in navigator&&location.protocol==='https:'){const hadSW=!!navigator.serviceWorker.controller;let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadSW&&!reloaded){reloaded=true;location.reload()}});navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{})}

}