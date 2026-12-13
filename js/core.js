'use strict';
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})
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
 updLog:(id,x)=>Store.updEntry(id,x),
 setDone(date,keys){S.done[date]=keys;Store.setDone(date,keys).catch(()=>toast('Couldn’t save the checkmark'))},
 async addPhoto(file,meta){const blob=await shrink(file,1600,.82);return Store.addPhoto(blob,meta)},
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
const grp=p=>p.group||'core';
const GROUPS=[['core','Core courses','Your main plan for each firearm you train.'],['skill','Skill add-ons','Short courses that add 5–10 minutes to the days you pick and a few rows to range days.'],['family','Family','Safety at home for everyone in the house.']];
const parOf=id=>{const p=drillPack[id];return p&&p.par?p.par[id]:undefined};
const cueOf=id=>{const p=drillPack[id];return p&&p.cue?p.cue[id]:undefined};
const TGT=window.RB_TARGETS||{};
const WEEK=[1,2,3,4,5,6,0];
const mins=s=>parseInt(String(s||'').replace(/[^\d].*$/,''),10)||0;
let SES=null,LIVE_ON=false;
function enrolled(){const c=S.cfg||{};const ps=c.packs;
 if(!ps||typeof ps!=='object')return PK.pistol?[{pack:PK.pistol,start:c.start||null,days:PK.pistol.defaultDays,rangeDay:PK.pistol.rangeDay,gun:'',phase:null}]:[];
 const on=id=>ps[id]&&!ps[id].off?ps[id]:null;
 return PACKS.filter(p=>on(p.id)).map(p=>{const e=ps[p.id];return{pack:p,start:e.start||null,days:Array.isArray(e.days)&&e.days.length?e.days.map(Number):p.defaultDays,rangeDay:rangeCfg().day,gun:e.gun||'',phase:e.phase?+e.phase:null}})}
/* ---------- range trips: one shared, adjustable schedule ----------
   Range days are "trips". The plan says how often (every week … monthly, or when I can) and on which day;
   any date can be skipped or added. Each course takes its range card on every Nth trip of its own
   (pistol every trip, PCC every other), so going less often spreads the cards out instead of losing them. */
const CADENCE=[[1,'Every week'],[2,'Every 2 weeks'],[3,'Every 3 weeks'],[4,'Once a month'],[0,'When I can']];
function rangeCfg(){const c=S.cfg||{};const r=c.range||{};const pd=c.packs&&c.packs.pistol&&c.packs.pistol.rangeDay!=null&&c.packs.pistol.rangeDay!==''?+c.packs.pistol.rangeDay:6;return{every:r.every!=null?+r.every:1,day:r.day!=null?+r.day:pd,anchor:r.anchor||null}}
const schedOf=key=>(((S.cfg||{}).sched||{})[key])||{};
function tripAnchor(){const r=rangeCfg();let a=parse(r.anchor);if(!a){const ss=Object.values((S.cfg||{}).packs||{}).filter(x=>x&&!x.off&&x.start).map(x=>x.start).sort();a=parse(ss[0]||(S.cfg||{}).start)||today()}const d=addDays(a,(r.day-a.getDay()+7)%7);return d}
function isScheduledTrip(date){const r=rangeCfg();if(!r.every||date.getDay()!==r.day)return false;const n=Math.round((date-tripAnchor())/864e5/7);return n>=0&&n%r.every===0}
function isTrip(date){const s=schedOf(ymd(date));if(s.range==='skip')return false;if(s.range==='add')return true;return isScheduledTrip(date)}
let TRIPC={k:null,m:new Map()};
function tripsBetween(a,b){const key=JSON.stringify([(S.cfg||{}).range,(S.cfg||{}).sched,(S.cfg||{}).packs,ymd(today())]);if(TRIPC.k!==key)TRIPC={k:key,m:new Map()};const mk=ymd(a)+'|'+ymd(b);if(TRIPC.m.has(mk))return TRIPC.m.get(mk);
 let n=0;const r=rangeCfg();const seen=new Set();
 if(r.every){let d=tripAnchor();while(d<=b){if(d>=a){const k=ymd(d);seen.add(k);if(schedOf(k).range!=='skip')n++}d=addDays(d,7*r.every)}}
 for(const [k,v] of Object.entries((S.cfg||{}).sched||{}))if(v&&v.range==='add'&&!seen.has(k)){const d=parse(k);if(d>=a&&d<=b)n++}
 TRIPC.m.set(mk,n);return n}
function packCfg(){const c=S.cfg||{};if(c.packs&&typeof c.packs==='object')return JSON.parse(JSON.stringify(c.packs));return{pistol:{start:c.start||ymd(today()),days:PK.pistol.defaultDays,rangeDay:6}}}
function setCfg(patch){const c={...(S.cfg||{}),...patch};if(c.packs&&c.packs.pistol&&c.packs.pistol.start)c.start=c.packs.pistol.start;S.cfg=c;Store.setCfg(c);renderAll()}
function saveCfg(packs){setCfg({packs})}
const kk=(p,k)=>p.legacyKeys?k:p.id+':'+k;
const ID_RE=/\(([A-Z]{1,2}\d)\)/;
const dayOrder=days=>days.slice().sort((a,b)=>((a+6)%7)-((b+6)%7));
function sessionFor(en,date,force){const p=en.pack;const st=parse(en.start)||today();
 if(date<st)return{pack:p,en,kind:'pre',start:st,wk:0,ph:1,items:[]};
 const wk=Math.floor((date-st)/864e5/7)+1,ph=Math.min(en.phase||p.phaseOfWeek(wk),Math.max(...Object.keys(p.dry).map(Number),...(p.phases||[]).map(x=>x.n))),dw=date.getDay();const key=ymd(date),sc=schedOf(key);
 if(p.range&&p.range.length&&(force||isTrip(date))){const n=tripsBetween(st,addDays(date,-1))+1;const ev=Math.max(1,Math.min(p.rangeEvery||1,8));
  if((n-1)%ev===0){const m=Math.floor((n-1)/ev)+1;const std=!!p.std&&(sc.std==='on'||(sc.std!=='off'&&m%Math.max(1,Math.round(p.stdEvery/(p.rangeEvery||1)))===0));const c=std?p.std:p.range[Math.min(ph,p.range.length)-1];
   return{pack:p,en,wk,ph,kind:std?'std':'range',title:std?'Standards Day':'Range day',name:c.p,meta:c.r,card:c,trip:m,items:c.rows.map((r,i)=>({k:kk(p,'r'+i),label:r[0].replace(/\s*\([A-Z]{1,2}\d\)/,''),sub:(+r[1]?r[1]+' rds':'setup'),rds:r[1],id:(r[0].match(ID_RE)||[])[1]||null,pack:p}))}}}
 if(force)return null;
 const order=dayOrder(en.days);const di=order.indexOf(dw);if(di<0)return null;
 const fam=grp(p)==='family';if(sc[fam?'family':'dry']==='skip')return{pack:p,en,wk,ph,kind:'skipped',of:fam?'family':'dry',items:[]};
 const list=p.dry[ph]||p.dry[Object.keys(p.dry).pop()];const s=list[((wk-1)*order.length+di)%list.length];
 return{pack:p,en,wk,ph,kind:fam?'family':'dry',name:s[0],mins:mins(s[1]),title:(fam?'Family talk: ':'Dry fire: ')+s[0],meta:`${s[1]} · ${fam?'no real guns':'safety ritual first'}`,items:s[2].filter(id=>byId[id]).map(id=>({k:kk(p,id),label:`${id} ${byId[id].n}`,sub:byId[id].t,id,pack:p}))}}
function daySessions(date,force){return enrolled().map(en=>sessionFor(en,date,force)).filter(Boolean)}
const RANK=p=>p.id==='ready'?0:grp(p)==='core'?1+(p.order||0)/100:2+(p.order||0)/100;
const extrasFor=key=>(((S.cfg||{}).extra||{})[key]||[]).filter(id=>byId[id]);
// One merged plan per day: a single dry-fire session, a single range day and a family card across every course.
function dayPlan(date,force){const key=ymd(date);const ss=daySessions(date,force);const pre=ss.filter(s=>s.kind==='pre'),skipped=ss.filter(s=>s.kind==='skipped'),live=ss.filter(s=>s.kind!=='pre'&&s.kind!=='skipped');
 const out={date,key,pre,skipped,parts:live,dry:null,range:null,family:null,trip:isTrip(date)};
 const dry=live.filter(s=>s.kind==='dry').sort((a,b)=>RANK(a.pack)-RANK(b.pack));const ex=force?[]:extrasFor(key);
 if(dry.length||ex.length){const items=[...dry.flatMap(s=>s.items),...ex.map(id=>({k:'x:'+id,label:`${id} ${byId[id].n}`,sub:'Coach’s pick · '+byId[id].t,id,pack:drillPack[id],extra:true}))];
  const m=dry.reduce((a,s)=>a+(s.mins||0),0)+ex.length*5;const names=dry.filter(s=>s.pack.id!=='ready').map(s=>s.name);
  out.dry={kind:'dry',parts:dry,items,title:names.length?names.join(' + '):dry.length?dry[0].name:'Coach’s pick',meta:`~${m} min · ${items.length} drill${items.length===1?'':'s'}`,mins:m}}
 const rg=live.filter(s=>s.kind==='range'||s.kind==='std').sort((a,b)=>RANK(a.pack)-RANK(b.pack));
 if(rg.length){const items=rg.flatMap(s=>s.items.map(i=>({...i,sub:(rg.length>1?s.pack.short+' · ':'')+i.sub})));const rds=items.reduce((a,i)=>a+(+i.rds||0),0);const std=rg.some(s=>s.kind==='std');
  out.range={kind:std?'std':'range',parts:rg,items,title:std?'Standards Day':'Range day',meta:`~${rds} rounds · ${rg.map(s=>s.pack.short).join(' + ')}`,rds}}
 const fm=live.filter(s=>s.kind==='family');
 if(fm.length)out.family={kind:'family',parts:fm,items:fm.flatMap(s=>s.items),title:fm.map(s=>s.name).join(' + '),meta:`${fm.reduce((a,s)=>a+(s.mins||0),0)} min · no real guns`};
 return out}
function nextRange(from,limit=120){for(let i=0;i<limit;i++){const d=addDays(from||today(),i);if(!isTrip(d))continue;const p=dayPlan(d);if(p.range)return p}return null}
// What the range card would be if you went on this date (used for "when I can" and ad-hoc trips).
function tripPlan(date){const p=dayPlan(date,true);return p.range?p:null}
function setSched(key,patch){const sc={...((S.cfg||{}).sched||{})};const v={...(sc[key]||{}),...patch};for(const k of Object.keys(v))if(v[k]==null)delete v[k];if(Object.keys(v).length)sc[key]=v;else delete sc[key];setCfg({sched:sc})}
function activeDays(){const set=new Set();for(const [k,v] of Object.entries(S.done))if(v&&v.length)set.add(k);for(const x of S.log)if(x.d)set.add(x.d);return set}
function addExtra(date,ids){const key=ymd(date);const ex={...((S.cfg||{}).extra||{})};const cut=ymd(addDays(today(),-14));for(const k of Object.keys(ex))if(k<cut)delete ex[k];ex[key]=[...new Set([...(ex[key]||[]),...ids])].slice(0,6);setCfg({extra:ex})}
function curPhase(en){const s=sessionFor(en,today());return s&&s.kind!=='pre'?s.ph:1}

/* ================= SHEET ================= */
let RET=null;
function openSheet(title,html,mount){stopTimer();$('#shT').textContent=title;const b=$('#shB');b.innerHTML=html;b.scrollTop=0;$('#sheet').hidden=false;document.body.classList.add('lock');if(mount)mount(b)}
function closeSheet(){stopTimer();if(!LIVE_ON){releaseMic();wake(false)}$('#sheet').hidden=true;if(!LIVE_ON)document.body.classList.remove('lock');$('#shB').innerHTML='';SES=null;RET=null}
$('#shX').onclick=()=>{if(RET){const f=RET;RET=null;f()}else closeSheet()};
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')$('#shX').click()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#sheet').hidden)$('#shX').click()});
const seg=(name,opts,cur)=>`<div class="subnav" role="tablist" aria-label="${esc(name)}">${opts.map(([k,l])=>`<button role="tab" data-sv="${k}" aria-selected="${k===cur}">${esc(l)}</button>`).join('')}</div>`;
