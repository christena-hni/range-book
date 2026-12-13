'use strict';
/* ================= RANGE TAB ================= */
const PREP=['Range rules checked: holster draws, PCCs and rapid fire allowed?','Optic on, brightness set; witness marks on the screws unchanged.','Phone charged — it’s your shot timer and target camera.'];
function packList(p){const out=[];const byFa={};
 for(const s of p.parts){const fa=s.pack.firearm;const rds=s.items.reduce((a,i)=>a+(+i.rds||0),0);byFa[fa]=byFa[fa]||{rds:0,en:s.en};byFa[fa].rds+=rds;if(grp(s.pack)==='core')byFa[fa].en=s.en}
 for(const [fa,v] of Object.entries(byFa)){const g=S.guns.find(x=>x.id===(v.en&&v.en.gun))||S.guns.find(x=>x.cat==='fire'&&x.type===fa);out.push(`${g?g.name:fa==='pcc'?'PCC':'Pistol'}${g&&g.cal?` · ${g.cal}`:''} — about ${Math.ceil(v.rds/50)*50} rounds`)}
 out.push('Magazines loaded (3–4 per gun)','Eye and ear protection — plugs under muffs indoors');
 const ids=new Set(p.parts.map(s=>s.pack.id));if(ids.has('pistol')||ids.has('onehand'))out.push('Holster and stiff belt');if(ids.has('malf'))out.push('Dummy rounds (have someone else load them)');if(ids.has('lowlight'))out.push('Handheld light, weapon light');if(ids.has('decide'))out.push('Decision targets');
 const tg=new Set();for(const s of p.parts){const t=s.pack.targets||{};for(const k of (s.kind==='std'?t.std:t[s.ph])||[])tg.add(k)}if(tg.size)out.push('Targets: '+[...tg].map(k=>TGT[k]?TGT[k].name:k).join(', '));
 out.push('Lead wipes, tourniquet, stapler or tape');return out}
// The card the Range tab shows: the next planned trip, or — with no trip planned — what you'd run if you went today.
function rangeNow(){const t=today();const p=nextRange(t,rangeCfg().every?120:1);if(p)return{p,hypo:false};const h=tripPlan(t);return h?{p:h,hypo:true}:{p:null,hypo:false}}
function goingToday(){const t=today();const {p,hypo}=rangeNow();if(!p)return null;const k=ymd(t);if(p.key===k&&!hypo)return p;addTrip(k,!hypo&&p.key!==k&&p.date-t<7*864e5?p.key:null);return dayPlan(t)}
function rRange(){const t=today();const {p,hypo}=rangeNow();const el=$('#rgNext');
 const cad=`<div class="cadl"><span>Range trips: <b>${esc(cadName())}</b></span><button class="mini" data-cad="1">Change</button></div>`;
 if(!p){el.innerHTML=cad+`<div class="card rcard"><div class="kick2">No range courses yet</div><h2>Free practice</h2><p class="mut sm" style="margin-top:0">Add a course under Train, or just go live: the shot timer and log work without a plan.</p><button class="pri big" data-live="free">Go live</button></div>`;$('#rgPrep').innerHTML='';return}
 const isT=p.key===ymd(t)&&!hypo;const key=hypo?ymd(t):p.key;const done=S.done[key]||[];const R=p.range;const n=R.items.length,dn=R.items.filter(i=>done.includes(i.k)).length;
 el.innerHTML=cad+`<div class="card rcard"><div class="rc-top"><div class="kick2">${hypo?'Your next trip — whenever you go':isT?'Today':`${DAYN[p.date.getDay()]} · ${nice(p.key)}`}</div>${hypo?'':`<button class="mini" data-adjust="${p.key}">Move / skip</button>`}</div><h2>${esc(R.title)}</h2><p class="mut" style="margin:0 0 10px">${esc(R.meta)}${dn?` · ${dn}/${n} done`:''}</p>
 ${hypo||isT?'':`<button class="big" data-going="1" style="margin-bottom:6px">Going today instead</button>`}
 ${R.parts.map(s=>{const rd=s.items.reduce((a,i)=>a+(+i.rds||0),0);return`<div class="rpart"><div class="rp-h"><span class="pc">${esc(s.pack.short)}</span><b>${esc(s.name||s.title)}</b><span class="mut sm">${rd} rds</span></div><div class="items">${s.items.map(i=>it({...i,pack:null},done)).join('')}</div></div>`}).join('')}
 <div class="rtot"><span>Total</span><b>${R.rds} rounds</b></div>
 <button class="pri big lv-start" data-live="plan"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/></svg>${hypo||!isT?'I’m at the range — go live':'Go live'}</button>
 <div class="row" style="margin-top:8px"><button data-rprint="1">Print this packet</button><button data-rlog="1">Log a result</button></div></div>`;
 const st=lsGet('rb-prep',{});const ck=st.k===key?st.c||[]:[];const list=[...packList(p),...PREP];
 $('#rgPrep').innerHTML=`<h3>Pack and check</h3>${list.map((x,i)=>`<label class="chk"><input type="checkbox" data-pp="${i}" ${ck.includes(i)?'checked':''}> ${esc(x)}</label>`).join('')}`;
 $('#rgPrep').onchange=()=>lsSet('rb-prep',{k:key,c:$$('[data-pp]:checked',$('#rgPrep')).map(x=>+x.dataset.pp)})}
$('#s-range').addEventListener('click',e=>{const c=e.target.closest('[data-k]');if(c){let {p,hypo}=rangeNow();if(!p)return;if(hypo)p=goingToday();const cur=[...(S.done[p.key]||[])];const k=c.dataset.k;api.setDone(p.key,cur.includes(k)?cur.filter(x=>x!==k):[...cur,k]);rRange();return}
 const o=e.target.closest('[data-open]');if(o){openDrill(o.dataset.open);return}
 const l=e.target.closest('[data-live]');if(l){if(l.dataset.live==='plan'){const p=goingToday();openLive(p?{plan:p}:{})}else openLive({});return}
 if(e.target.closest('[data-going]')){goingToday();toast('Moved to today');rRange();return}
 if(e.target.closest('[data-cad]')){openRangeSched();return}
 const aj=e.target.closest('[data-adjust]');if(aj){openPlanAdjust(parse(aj.dataset.adjust));return}
 const pr=e.target.closest('[data-rprint]');if(pr){const {p}=rangeNow();if(p)save(`${p.range.title} ${p.key}`,rangePacket(p),'print');return}
 if(e.target.closest('[data-rlog]')){openLogForm({});return}
 const tl=e.target.closest('[data-tool]');if(tl)openTool(tl.dataset.tool)});
function openTool(k){if(k==='shot')openSheet('Shot timer',timerHTML(2.5,null,'mic'),b=>mountTimer(b.querySelector('.tmr')));
 else if(k==='par')openSheet('Par timer',timerHTML(2.0,null,'par'),b=>mountTimer(b.querySelector('.tmr')));
 else if(k==='call')openCall();else if(k==='log')openLogForm({});else if(k==='live')openLive({})}

/* ---------- random call ---------- */
const SHAPES=['circle','square','triangle'];
function nextCall(mode,prev){let x;do{if(mode==='3')x=['L','C','R'][Math.random()*3|0];else if(mode==='5')x=String(1+(Math.random()*5|0));else{const r=Math.random();x=r<.18?'No shoot':r<.55?String(1+(Math.random()*6|0)):`${Math.random()<.5?'Solid':'Hollow'} ${SHAPES[Math.random()*3|0]}`}}while(x===prev);return x}
function openCall(){let mode=lsGet('rb-callm','3'),prev=null,auto=null;
 openSheet('Random call',`<div class="call"><div class="seg3" role="group" aria-label="Targets">${[['3','L · C · R'],['5','1 – 5'],['dec','Decision']].map(([k,l])=>`<button data-cm="${k}" aria-pressed="${k===mode}">${l}</button>`).join('')}</div><div class="callx" id="cx" aria-live="assertive">—</div><div class="sm mut" id="cxs"></div><button class="pri big" id="cGo">Next call</button><label class="chk" style="border:0"><input type="checkbox" id="cSay" ${lsGet('rb-calls',true)?'checked':''}> Say it out loud</label><label class="chk" style="border:0"><input type="checkbox" id="cAuto"> Call every <select id="cEv" style="width:auto;min-height:36px;display:inline-block">${[3,4,5,6,8].map(s=>`<option ${s===4?'selected':''}>${s}</option>`).join('')}</select> s</label><p class="sm mut">Eyes go to the call first; the gun follows. Decision mode uses the Decision target — on “No shoot,” present and hold with your finger straight.</p></div>`,b=>{
  const say=t=>{if(!b.querySelector('#cSay').checked||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t==='L'?'left':t==='C'?'center':t==='R'?'right':t);u.rate=1.1;speechSynthesis.speak(u)}catch(e){}};
  const go=()=>{const seq=mode==='dec'?[nextCall(mode,prev)]:[];if(mode!=='dec'){let p=null;for(let i=0;i<(mode==='3'?4:5);i++){const x=nextCall(mode,p);seq.push(x);p=x}}prev=seq[seq.length-1];b.querySelector('#cx').textContent=seq.join(' – ');b.querySelector('#cx').classList.toggle('ns',seq[0]==='No shoot');say(seq.join(', '))};
  b.querySelector('#cGo').onclick=go;b.querySelector('#cSay').onchange=e=>lsSet('rb-calls',e.target.checked);
  const setAuto=()=>{clearInterval(auto);auto=null;if(b.querySelector('#cAuto').checked){go();auto=setInterval(()=>{if(!b.isConnected||$('#sheet').hidden){clearInterval(auto);return}go()},(+b.querySelector('#cEv').value)*1000)}};
  b.querySelector('#cAuto').onchange=setAuto;b.querySelector('#cEv').onchange=setAuto;
  $$('[data-cm]',b).forEach(x=>x.onclick=()=>{mode=x.dataset.cm;lsSet('rb-callm',mode);$$('[data-cm]',b).forEach(y=>y.setAttribute('aria-pressed',y===x));b.querySelector('#cxs').textContent=mode==='dec'?'Numbers 1–6, shape and fill, or No shoot.':'';go()});
  b.querySelector('#cxs').textContent=mode==='dec'?'Numbers 1–6, shape and fill, or No shoot.':''})}

/* ================= LIVE MODE (shot timer at the range) =================
   Audio only: the mic times every string and keeps it for the drill you're on.
   Save turns the strings into one log entry, with hits, group and a target photo. */
const LV={items:[],i:0,key:null,kind:'range',run:null,shots:[],strs:{},panel:'',R:null,closing:0};
const lvq=s=>$(s,$('#live'));
const curItem=()=>LV.items[LV.i]||null;
const curStrs=()=>(LV.strs[LV.i]=LV.strs[LV.i]||[]);
const unsaved=()=>Object.values(LV.strs).reduce((a,s)=>a+s.length,0);
async function openLive(o={}){const plan=o.plan&&o.plan.range?o.plan:null;LV.items=plan?plan.range.items:[];LV.key=plan?plan.key:ymd(today());LV.kind=plan?plan.range.kind:'range';
 const done=S.done[LV.key]||[];const f=LV.items.findIndex(i=>!done.includes(i.k));LV.i=f<0?0:f;LV.strs={};LV.panel='';LV.R=null;LV.closing=0;
 LIVE_ON=true;$('#live').hidden=false;document.body.classList.add('lock');$('#live').classList.toggle('night',!!lsGet('rb-night',false));wake(true);resetRun();renderLive();
 try{await micNode();MIC.node.port.onmessage=onMicMsg}catch(e){lvq('#lvStat').textContent=(e&&e.message)||'Microphone blocked — allow it in your phone’s settings'}}
function closeLive(){const n=unsaved();if(n&&Date.now()-LV.closing>4000){LV.closing=Date.now();toast(`${n} unsaved time${n>1?'s':''} — tap Close again to discard`);return}
 cancelRun();releaseMic();LIVE_ON=false;$('#live').hidden=true;if($('#sheet').hidden)document.body.classList.remove('lock');wake(false);try{speechRec&&speechRec.abort()}catch(e){}LV.R=null;rToday();rRange()}
function onMicMsg(e){const d=e.data;if(d.lvl!==undefined){const l=lvq('#lvLvl');if(l)l.style.width=Math.min(100,d.lvl*100)+'%'}if(d.shot!==undefined&&LV.run&&LV.run.tb&&d.shot>LV.run.tb+.18)onLiveShot(d.shot-LV.run.tb)}
function resetRun(){LV.shots=[];liveShots([]);lvq('#lvTime').textContent='0.00';lvq('#lvStat').textContent='Ready';lvq('#lvGo').textContent='Start'}
function renderLive(){const n=LV.items.length,itm=curItem();const done=S.done[LV.key]||[];
 lvq('#lvPos').textContent=n?`Drill ${LV.i+1} of ${n}`:'Free practice';
 lvq('#lvName').textContent=itm?itm.label:'Free practice';
 const cue=itm&&itm.id&&cueOf(itm.id);lvq('#lvSub').textContent=itm?[itm.pack&&itm.pack.short,+itm.rds?itm.rds+' rds':'',cue?'':(itm.id&&byId[itm.id]?byId[itm.id].std:'')].filter(Boolean).join(' · '):'Shot timer on every string. Save them to the log with hits, group and a photo.';
 lvq('#lvCue').textContent=cue||'';lvq('#lvCue').hidden=!cue;
 lvq('#lvPrev').disabled=!n||LV.i===0;lvq('#lvNext').disabled=!n||LV.i>=n-1;
 const dn=itm&&done.includes(itm.k);const db=lvq('#lvDone');db.hidden=!itm;db.setAttribute('aria-pressed',!!dn);db.textContent=dn?'Done ✓':'Mark done';
 lvq('#lvNight').setAttribute('aria-pressed',$('#live').classList.contains('night'));
 lvq('#lvSens').value=sens();lvq('#lvRnd').checked=lsGet('rb-rnd',true);lvq('#lvThm').style.left=(thresh()*100)+'%';
 const ss=curStrs(),st=strStats(ss);
 lvq('#lvStrs').innerHTML=ss.length?`<div class="lv-sh"><b>This drill</b><span>${st.n} string${st.n>1?'s':''} · best ${f2(st.best)} · avg ${f2(st.mean)}</span></div><div class="lv-sl">${ss.map((s,i)=>`<span class="lv-s"><b>${i+1}</b>${f2(s.t)}${s.first?`<em>first ${f2(s.first)}</em>`:''}<button data-rmstr="${i}" aria-label="Remove string ${i+1}">×</button></span>`).join('')}</div>`:'';
 const sv=lvq('#lvSave');sv.hidden=!ss.length&&!LV.panel.startsWith('<form');sv.textContent=LV.panel.startsWith('<form')?'Hide result':`Save result${ss.length?` · ${ss.length} string${ss.length>1?'s':''}`:''}`;
 if(lvq('#lvPanel').dataset.p!==LV.panel){lvq('#lvPanel').innerHTML=LV.panel;lvq('#lvPanel').dataset.p=LV.panel;if(LV.panel.startsWith('<form'))bindSave();else LV.R=null}}
function liveShots(sh){lvq('#lvShots').innerHTML=sh.map((t,i)=>`<span><b>${i+1}</b> ${t.toFixed(2)}${i?` <em>${(t-sh[i-1]).toFixed(2)}</em>`:''}</span>`).join('')}
async function goLive(){if(LV.run){if(LV.run.tb)finishRun();else cancelRun();return}
 const c=ac();beep(40,.01);if(!MIC){try{await micNode();MIC.node.port.onmessage=onMicMsg}catch(e){lvq('#lvStat').textContent='Microphone blocked — allow it in your phone’s settings';return}}
 LV.shots=[];liveShots([]);lvq('#lvTime').textContent='0.00';
 const run={};LV.run=run;lvq('#lvStat').textContent='Stand by…';lvq('#lvGo').textContent='Stop';$('#live').classList.add('running');
 const delay=lsGet('rb-rnd',true)?1500+Math.random()*2500:1200;
 run.to=setTimeout(()=>{if(LV.run!==run)return;const tb=c.currentTime+.05;run.tb=tb;beep(2600,.18,tb);lvq('#lvStat').textContent='GO';MIC.node.port.postMessage({armed:true,th:thresh()});run.end=setTimeout(finishRun,8000);run.cap=setTimeout(finishRun,30000);
  const f=()=>{if(LV.run!==run)return;lvq('#lvTime').textContent=Math.max(0,c.currentTime-tb).toFixed(2);run.raf=requestAnimationFrame(f)};run.raf=requestAnimationFrame(f)},delay)}
function onLiveShot(t){const run=LV.run;if(!run)return;LV.shots.push(t);clearTimeout(run.end);run.end=setTimeout(finishRun,4000);liveShots(LV.shots)}
function clearRun(run){clearTimeout(run.to);clearTimeout(run.end);clearTimeout(run.cap);cancelAnimationFrame(run.raf);if(MIC)MIC.node.port.postMessage({armed:false})}
function cancelRun(){const run=LV.run;if(!run)return;clearRun(run);LV.run=null;$('#live').classList.remove('running');const g=lvq('#lvGo');if(g){g.textContent='Start';lvq('#lvStat').textContent='Stopped'}}
function finishRun(){const run=LV.run;if(!run)return;clearRun(run);LV.run=null;$('#live').classList.remove('running');const sh=[...LV.shots];
 lvq('#lvGo').textContent='Next string';
 if(!sh.length){lvq('#lvTime').textContent='0.00';lvq('#lvStat').textContent='No shots heard — raise sensitivity below, or type the time when you save';renderLive();return}
 const s=shotsToStr(sh);if(LV.R)LV.R.add(s);else curStrs().push(s);
 lvq('#lvTime').textContent=f2(s.t);lvq('#lvStat').textContent=`${sh.length} shot${sh.length>1?'s':''} · first ${f2(s.first)}${s.sp.length?` · avg split ${f2(s.sp.reduce((a,b)=>a+b,0)/s.sp.length)}`:''} · kept`;
 renderLive()}
function saveFormHTML(){const itm=curItem();const heard=curStrs().reduce((a,s)=>a+(s.n||0),0);
 return`<form class="lv-form" id="lvF">${resultHTML({live:true,drill:itm&&itm.id||'',rds:heard||(itm&&+itm.rds?itm.rds:'')})}${itm?`<label class="chk"><input type="checkbox" id="lvMk" checked> Mark this drill done${LV.i<LV.items.length-1?' and go to the next':''}</label>`:''}<button class="pri big" type="submit">Save to log</button></form>`}
function bindSave(){const f=lvq('#lvF');if(!f)return;LV.R=mountResult(f,{strs:curStrs(),ref:true,onChange:()=>{if(LV.R)renderLive()}});
 f.onsubmit=async e=>{e.preventDefault();const itm=curItem();const p=itm&&itm.pack;const en=p&&enrolled().find(x=>x.pack===p);const core=p&&enrolled().find(x=>grp(x.pack)==='core'&&x.pack.firearm===p.firearm);
  const base={d:ymd(today()),type:LV.kind==='std'?'Standards Day':'Range',pack:p?p.id:'',drill:itm&&itm.id||'other',gun:(en&&en.gun)||(core&&core.gun)||defaultGun(p?p.firearm:'pistol'),can:''};
  const btn=f.querySelector('[type=submit]');btn.disabled=true;btn.textContent='Saving…';
  try{const ok=await saveResult(base,LV.R);if(!ok){toast('Nothing to save yet');btn.disabled=false;btn.textContent='Save to log';return}
   if(itm&&!itm.id){/* setup rows log under "other" with the row name */}
   toast('Saved to the log');LV.strs[LV.i]=[];LV.panel='';LV.R=null;
   const mk=f.querySelector('#lvMk');if(itm&&mk&&mk.checked){const cur=[...(S.done[LV.key]||[])];if(!cur.includes(itm.k))api.setDone(LV.key,[...cur,itm.k]);if(LV.i<LV.items.length-1){LV.i++;resetRun()}}
   renderLive()}catch(err){btn.disabled=false;btn.textContent='Save to log';toast((err&&err.name==='QuotaExceededError')?'This phone is out of storage for photos':'Couldn’t save — try again')}}}
function moveLive(d){if(LV.run)cancelRun();LV.i=Math.max(0,Math.min(LV.items.length-1,LV.i+d));LV.panel='';LV.R=null;resetRun();renderLive()}
$('#live').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!$('#live').contains(b))return;const id=b.id;
 if(b.dataset.rmstr!==undefined){curStrs().splice(+b.dataset.rmstr,1);if(LV.R)LV.R.draw();renderLive();return}
 if(id==='lvX')closeLive();
 else if(id==='lvGo')goLive();
 else if(id==='lvPrev')moveLive(-1);else if(id==='lvNext')moveLive(1);
 else if(id==='lvDone'){const itm=curItem();if(!itm)return;const cur=[...(S.done[LV.key]||[])];const on=cur.includes(itm.k);api.setDone(LV.key,on?cur.filter(x=>x!==itm.k):[...cur,itm.k]);if(!on&&LV.i<LV.items.length-1&&!curStrs().length)moveLive(1);else renderLive()}
 else if(id==='lvNight'){$('#live').classList.toggle('night');lsSet('rb-night',$('#live').classList.contains('night'));renderLive()}
 else if(id==='lvSave'){LV.panel=LV.panel.startsWith('<form')?'':saveFormHTML();renderLive();if(LV.panel)lvq('#lvPanel').scrollIntoView({behavior:'smooth',block:'start'})}
 else if(id==='lvInfo'){const itm=curItem();if(itm&&itm.id&&byId[itm.id]){LV.panel=LV.panel.startsWith('<div class="sec"')?'':drillBody(byId[itm.id]);renderLive()}}});
$('#live').addEventListener('input',e=>{const t=e.target;if(t.id==='lvSens'){lsSet('rb-sens',+t.value);if(MIC)MIC.node.port.postMessage({th:thresh()});lvq('#lvThm').style.left=(thresh()*100)+'%'}});
$('#live').addEventListener('change',e=>{const t=e.target;if(t.id==='lvRnd')lsSet('rb-rnd',t.checked)});
document.addEventListener('keydown',e=>{if(!LIVE_ON)return;if(e.key==='Escape')closeLive();else if(e.key===' '&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test((e.target.tagName||''))){e.preventDefault();goLive()}});
