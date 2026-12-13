'use strict';
/* ================= TODAY ================= */
const PRE=[['p0','Pick a dry-fire spot with a backstop that would stop a round','Somewhere kids won’t walk into; ammo kept in another room'],['p1','Print the dry-fire 3-up target','Gear › Print › Dry-fire week sheet'],['p2','Set up your Arsenal','Gear › Arsenal › Add my setups'],['p3','Ask your range about holster draws, PCCs and rapid fire','Decides how you run range days'],['p4','Add Range Book to your home screen','Safari › Share › Add to Home Screen']];
const KLAB={dry:'Dry fire',range:'Range day',std:'Standards Day',family:'Family talk'};
let view=today();
const it=(i,done)=>`<div class="it ${done.includes(i.k)?'done':''}"><button class="ck" data-k="${esc(i.k)}" aria-label="Mark ${esc(i.label)} done" aria-pressed="${done.includes(i.k)}">${done.includes(i.k)?'✓':''}</button><div class="lb">${esc(i.label)}<span>${i.pack&&i.pack.id!=='pistol'&&!i.extra?`<em class="tg">${esc(i.pack.short)}</em>`:''}${i.extra?'<em class="tg cp">Coach</em>':''}${esc(i.sub)}</span></div>${i.id?`<button class="inf" data-open="${i.id}" aria-label="How to do ${esc(i.label)}">How</button>`:''}</div>`;
const prog=(s,done)=>{const n=s.items.length,dn=s.items.filter(i=>done.includes(i.k)).length;return{n,dn}};
function rToday(){
 const t=today(),key=ymd(view),done=S.done[key]||[],act=activeDays();const isToday=key===ymd(t);
 const ens=enrolled();const plan=dayPlan(view);
 const core=ens.filter(e=>grp(e.pack)==='core').map(en=>sessionFor(en,t));const tp=core.find(s=>s&&s.kind!=='pre')||core.find(Boolean);
 $('#phChip').textContent=!ens.length?'No course':tp&&tp.kind==='pre'?`Starts ${nice(ymd(tp.start))}`:tp?`${tp.pack.short} · Wk ${tp.wk} · ${tp.pack.phaseNames[tp.ph]||'Ph '+tp.ph}`:'Range Book';
 const mon=addDays(view,-((view.getDay()+6)%7));
 $('#wstrip').innerHTML=Array.from({length:7},(_,i)=>{const d=addDays(mon,i),k=ymd(d);const p=dayPlan(d);const mark=p.range?'r':p.dry||p.family?'d':'';return`<button data-day="${k}" class="${k===key?'sel':''} ${k===ymd(t)?'today':''} ${mark}" aria-label="${DAYN[d.getDay()]} ${nice(k)}${p.range?', range day':''}">${DAYN[d.getDay()].slice(0,3)}<b>${d.getDate()}</b>${act.has(k)?'<i></i>':''}</button>`}).join('');
 const primary=plan.range||plan.dry||plan.family;
 $('#tKick').textContent=(isToday?'Today':DAYN[view.getDay()])+` · ${nice(key)}`+(primary?` · ${KLAB[primary.kind]}`:'');
 let cta='',pr='',cards='';
 if(!ens.length){$('#tTitle').textContent='Pick a course';$('#tMeta').textContent='Start with the pistol plan, then add the PCC, skill add-ons or family talks.';cta=`<button class="pri big" data-go="#train">Choose a course</button>`}
 else if(!plan.parts.length&&plan.pre.length){const first=plan.pre.sort((a,b)=>a.start-b.start)[0];
  $('#tTitle').textContent=`Starts ${DAYN[first.start.getDay()]}, ${nice(ymd(first.start))}`;$('#tMeta').textContent='No drills yet. Get these ready before Week 1.';
  cards=`<div class="card"><h3>Before Week 1</h3><div class="items">${PRE.map(([k,l,s])=>it({k,label:l,sub:s,id:null},done)).join('')}</div></div>`}
 else if(!primary){$('#tTitle').textContent=plan.skipped.length?'Skipped':'Rest day';$('#tMeta').textContent=plan.skipped.length?'Nothing lost — the next session picks up where you left off.':'Recover. Glance at your skills, or add a range trip if you get the chance.';cta=`<button class="big" data-go="#progress">See your skills</button>`}
 else{$('#tTitle').textContent=primary.title;$('#tMeta').textContent=primary.meta;
  const {n,dn}=prog(primary,done);pr=`<div class="prog"><i style="width:${n?dn/n*100:0}%"></i></div><div class="sm" style="color:#c9cdd2">${dn} of ${n} done</div>`;
  cta=primary===plan.range?`<button class="pri big" data-go="#range">${isToday?'Open range card':'See range card'}</button>`:`<button class="pri big" data-start="${primary.kind}">${dn&&dn<n?`Continue · ${dn}/${n}`:dn===n?'Run it again':'Start'}</button>`;
  for(const s of [plan.range,plan.dry,plan.family].filter(Boolean)){const {n:sn,dn:sd}=prog(s,done);const main=s===primary;
   cards+=`<div class="card sess"><div class="sh"><span class="kind k-${s.kind}">${KLAB[s.kind]}</span>${s.parts.map(x=>`<span class="pc">${esc(x.pack.short)}</span>`).join('')}<span class="mut sm" style="margin-left:auto">${sd}/${sn}</span></div>${main?'':`<h3>${esc(s.title)}</h3><p class="mut sm" style="margin:0 0 6px">${esc(s.meta)}</p>`}<div class="items">${s.items.map(i=>it(i,done)).join('')}</div>${s.parts.filter(x=>x.pack.gates&&x.pack.gates[x.ph]).map(x=>`<p class="sm gate2"><b>${esc(x.pack.short)}:</b> ${esc(x.pack.gates[x.ph].replace(/^(Gate|Goal|Ongoing): /,''))}</p>`).join('')}${main?'':s.kind==='range'||s.kind==='std'?`<button class="big" data-go="#range">Open range card</button>`:`<button class="big" data-start="${s.kind}">${sd&&sd<sn?`Continue · ${sd}/${sn}`:'Start'}</button>`}</div>`}
  if(plan.pre.length)cards+=`<p class="sm mut">${plan.pre.map(s=>`${esc(s.pack.short)} starts ${nice(ymd(s.start))}`).join(' · ')}</p>`}
 if(ens.length&&!(!plan.parts.length&&plan.pre.length&&!plan.skipped.length)){cta+=`<button class="adjb" data-adjust="${key}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>Adjust ${isToday?'today':'this day'} — skip, move or add a range trip</button>`}
 if(plan.skipped.length)cards=`<div class="skipn">${plan.skipped.map(s=>`<span>${s.of==='family'?'Family talk':'Dry fire'} skipped</span>`).filter((v,i,a)=>a.indexOf(v)===i).join(' · ')}<button data-adjust="${key}">Change</button></div>`+cards;
 $('#tProg').innerHTML=pr;$('#tCta').innerHTML=cta;$('#tSessions').innerHTML=cards;
 $('#tCoach').innerHTML=isToday&&ens.length?coachCard():'';
 let streak=0,d=t;if(!act.has(ymd(d)))d=addDays(d,-1);while(act.has(ymd(d))){streak++;d=addDays(d,-1)}
 const tmon=addDays(t,-((t.getDay()+6)%7));let wkDays=0;for(let i=0;i<7;i++)if(act.has(ymd(addDays(tmon,i))))wkDays++;
 let nx=null;for(let i=0;i<70&&!nx;i++){const c=addDays(t,i);if(daySessions(c).some(s=>s.kind==='std'))nx=c}
 const sk=skillSummary();
 $('#tiles').innerHTML=`<div class="tile"><b>${streak}</b><span>day streak</span></div><div class="tile"><b>${wkDays}/7</b><span>days trained this week</span></div><a class="tile" href="#progress"><b>${sk.n?sk.avg:'—'}</b><span>${sk.n?`skill score · ${sk.n} of ${sk.of} measured`:'skill score — log timed drills'}</span></a><div class="tile"><b>${nx?nice(ymd(nx)):'—'}</b><span>next Standards Day</span></div>`;
 const due=dueItems();$('#tDue').innerHTML=due.length?`<div class="gate">${due.map(x=>`<div><b>${esc(x.name)}:</b> ${esc(x.msg)}</div>`).join('')}</div>`:'';
}
$('#wstrip').addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(!b)return;view=parse(b.dataset.day);rToday()});
$('#s-today').addEventListener('click',e=>{const c=e.target.closest('[data-k]');if(c){const key=ymd(view),cur=[...(S.done[key]||[])];const k=c.dataset.k;api.setDone(key,cur.includes(k)?cur.filter(x=>x!==k):[...cur,k]);rToday();return}
 const o=e.target.closest('[data-open]');if(o){openDrill(o.dataset.open);return}
 const st=e.target.closest('[data-start]');if(st){startSession(view,st.dataset.start);return}
 const g=e.target.closest('[data-go]');if(g){location.hash=g.dataset.go;return}
 const aj=e.target.closest('[data-adjust]');if(aj){openPlanAdjust(parse(aj.dataset.adjust));return}
 const ca=e.target.closest('[data-cadd]');if(ca){const pk=coachPick();if(pk){addExtra(today(),pk.drills);toast('Added to today’s dry fire')}return}
 const cs=e.target.closest('[data-cskip]');if(cs){lsSet('rb-coach-skip',ymd(today()));rToday()}});

/* ================= SESSION RUNNER (dry fire + family) ================= */
const SAFE=['All ammunition is in a different room.','Chamber and magazine well checked empty — three times.','Aiming only at a backstop that would stop a round.','Kids and others are out of the line of fire.'];
const FAMSAFE=['Every real gun is locked away or on an adult.','Using a toy, a picture or the poster — never a real gun.','Keeping it short and calm; praise the steps, not perfection.'];
function startSession(date,kind){const plan=dayPlan(date);const s=plan[kind];if(!s||!s.items.length)return;const key=ymd(date),done=S.done[key]||[];const first=s.items.findIndex(i=>!done.includes(i.k));SES={s,date:key,i:-1,resume:first<0?0:first,logged:0,dn:0};wake(true);renderSes()}
function renderSes(){if(!SES)return;const {s,i}=SES;const n=s.items.length;const fam=s.kind==='family';const T=`${KLAB[s.kind]}: ${s.title}`;
 if(i===-1){const list=fam?FAMSAFE:SAFE;openSheet(T,`<p class="mut" style="margin-top:0">${esc(s.meta)}${s.parts.length>1?` · ${s.parts.map(x=>x.pack.short).join(' + ')}`:''}</p><h3>${fam?'Before you start':'Safety ritual'}</h3>${list.map((t,j)=>`<label class="chk"><input type="checkbox" data-c="${j}"> ${esc(t)}</label>`).join('')}<p class="sm mut">All boxes before the first ${fam?'step':'rep'}.</p><button class="pri big" id="sGo" disabled>Begin</button>`,b=>{const go=b.querySelector('#sGo');b.addEventListener('change',()=>{go.disabled=!$$('[data-c]',b).every(x=>x.checked)});go.onclick=()=>{SES.i=SES.resume;renderSes()}});return}
 if(i>=n){const key=SES.date;openSheet(fam?'Talk complete':'Session complete',`<div class="sec" style="text-align:center"><div class="bigok">✓</div><h2>${SES.dn} of ${n} done</h2>${fam?'<p class="std">Finish on a high note: a hug or high five, and remind them they’ll never be in trouble for telling you.</p>':`<p class="mut">${SES.logged} result${SES.logged===1?'':'s'} logged for ${esc(nice(key))}.</p><p class="std"><b>Say it out loud: “Dry fire is over.”</b> Don’t reload for “one more rep.”</p>`}<button class="pri big" id="sEnd">Close</button></div>`,b=>{b.querySelector('#sEnd').onclick=closeSheet});return}
 const item=s.items[i],d=item.id&&byId[item.id];
 openSheet(T,`<div class="sbar"><i style="width:${(i/n*100).toFixed(0)}%"></i></div><div class="mut sm">${fam?'Step':'Drill'} ${i+1} of ${n}${item.pack?' · '+esc(item.pack.short):''}${item.extra?' · Coach’s pick':''}</div><h2 style="margin:.15em 0 .3em">${esc(item.label)}</h2>
 ${d?`<details class="tbox" ${fam?'open':''}><summary>${fam?'How to run it':'Steps and standard'}</summary>${drillBody(d)}</details>`:''}
 ${item.id&&parOf(item.id)?`<details class="tbox" open><summary>Par timer</summary><div id="sTimer">${timerHTML(parOf(item.id),item.id,'par')}</div></details>`:''}
 ${fam?`<label class="w2" style="margin-top:12px">Notes <span class="mut sm">(optional)</span><input id="qN" placeholder="How did it go?"></label>`:`<details class="tbox" id="qRes"><summary>Log a result <span class="mut sm">(optional)</span></summary>${resultHTML({dry:true,photo:false,drill:item.id||''})}</details>`}
 <div class="row" style="margin-top:14px"><button id="qS">Skip</button><button class="pri" id="qOk">${i+1<n?'Done · next':'Done · finish'}</button></div>`,b=>{
  const rr=b.querySelector('#qRes');const R=rr?mountResult(rr,{}):null;
  const tm=b.querySelector('#sTimer');if(tm)mountTimer(tm.querySelector('.tmr'),{onUse:v=>{if(R){R.add(shotsToStr(v.times));rr.open=true;toast('String added to the result')}}});
  b.querySelector('#qS').onclick=()=>{SES.i++;renderSes()};
  b.querySelector('#qOk').onclick=async()=>{const cur=SES;const key=cur.date,dn=S.done[key]||[];if(!dn.includes(item.k))api.setDone(key,[...dn,item.k]);cur.dn++;
   const base={d:cur.date,type:fam?'Family':'Dry fire',pack:item.pack?item.pack.id:'',drill:item.id||'other',gun:'',can:''};
   try{if(fam){const n=(b.querySelector('#qN').value||'').trim();if(n){await api.addLog({...base,notes:n.slice(0,300)});cur.logged++}}else if(R&&await saveResult(base,R))cur.logged++}catch(e){toast('Couldn’t save that result')}
   SES=cur;SES.i++;renderSes()}})}
