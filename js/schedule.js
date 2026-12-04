'use strict';
/* ================= SCHEDULE: adjust a day, range cadence, course pace ================= */
const cadName=()=>{const r=rangeCfg();return r.every?`${CADENCE.find(c=>c[0]===r.every)[1]} on ${DAYN[r.day]}`:'When I can'};
const tripShare=p=>!p.range||!p.range.length?'':(p.rangeEvery||1)<=1?'every range trip':`every ${p.rangeEvery===2?'2nd':p.rangeEvery===3?'3rd':p.rangeEvery+'th'} range trip`;
function nextScheduled(from,days=7){for(let i=1;i<=days;i++){const d=addDays(from,i);if(isTrip(d)&&!schedOf(ymd(d)).range)return d}return null}
function openPlanAdjust(date,back){const key=ymd(date);const plan=dayPlan(date);const sc=schedOf(key);const isT=isTrip(date);const past=date<today();
 const dryOn=plan.dry&&plan.dry.parts.length,drySk=plan.skipped.some(s=>s.of==='dry'),famOn=!!plan.family,famSk=plan.skipped.some(s=>s.of==='family');
 const nx=!isT&&!past?nextScheduled(date,6):null;const rp=isT?plan:tripPlan(date);
 openSheet(`Adjust ${DAYN[date.getDay()]}, ${nice(key)}`,`
 ${dryOn||drySk?`<div class="adj"><div><b>Dry fire</b><span>${drySk?'Skipped':esc(plan.dry.title)}</span></div><button data-adj="dry">${drySk?'Bring it back':'Skip today'}</button></div>`:''}
 ${famOn||famSk?`<div class="adj"><div><b>Family talk</b><span>${famSk?'Skipped':esc(plan.family.title)}</span></div><button data-adj="family">${famSk?'Bring it back':'Skip this week'}</button></div>`:''}
 <div class="adj col"><div><b>Range</b><span>${isT?`Trip planned${rp&&rp.range?` · ${esc(rp.range.meta)}`:''}`:rp?`No trip planned. If you go, you’d run: ${esc(rp.range.meta)}`:'No range courses yet'}</span></div>
 ${isT?`<div class="row"><button data-adj="skipr">Skip this trip</button>${rp&&rp.range&&rp.parts.some(s=>s.pack.std)?`<button data-adj="std">${rp.range.kind==='std'?'Make it a normal range day':'Make it a Standards Day'}</button>`:''}</div><div class="mv"><label>Move it to<input type="date" id="mvD" value="${ymd(addDays(date,1))}"></label><button class="pri" data-adj="move">Move</button></div>`
  :rp?`<button class="pri" data-adj="addr">Add a range trip ${past?'on this day':date.getTime()===today().getTime()?'today':'on this day'}</button>${nx?`<label class="chk" style="border:0"><input type="checkbox" id="adjSkipNx" checked> …and skip the trip on ${DAYN[nx.getDay()]}, ${esc(nice(ymd(nx)))}</label>`:''}`:''}
 </div>
 <div class="row" style="margin-top:14px"><button data-adj="cad">Range schedule · ${esc(cadName())}</button><button data-adj="pace">Course pace</button></div>
 <p class="sm mut">Skipping doesn’t lose anything: range cards and sessions keep their order and pick up where you left off. If you keep missing weeks, hold the phase or repeat a week from Course pace.</p>`,b=>{
  RET=back||null;
  b.addEventListener('click',e=>{const x=e.target.closest('[data-adj]');if(!x)return;const a=x.dataset.adj;const reopen=()=>openPlanAdjust(date,back);
   if(a==='dry'){setSched(key,{dry:drySk?null:'skip'});toast(drySk?'Dry fire is back on':'Skipped — tomorrow picks up where you left off');reopen()}
   else if(a==='family'){setSched(key,{family:famSk?null:'skip'});toast(famSk?'Family talk is back on':'Skipped this week');reopen()}
   else if(a==='skipr'){setSched(key,{range:sc.range==='add'?null:'skip',std:null});toast('Trip skipped — the next one gets this card');reopen()}
   else if(a==='std'){setSched(key,{std:rp.range.kind==='std'?'off':'on'});reopen()}
   else if(a==='move'){const to=b.querySelector('#mvD').value;if(!to||to===key){toast('Pick another day');return}moveTrip(key,to);toast(`Moved to ${nice(to)}`);reopen()}
   else if(a==='addr'){const sk=b.querySelector('#adjSkipNx');addTrip(key,sk&&sk.checked&&nx?ymd(nx):null);toast('Range trip added');reopen()}
   else if(a==='cad')openRangeSched(reopen);
   else if(a==='pace'){location.hash='#train';closeSheet();toast('Open a course to hold its phase or repeat a week')}})})}
function addTrip(key,skipKey){const sc={...((S.cfg||{}).sched||{})};const v={...(sc[key]||{})};if(v.range==='skip')delete v.range;if(!isScheduledTrip(parse(key)))v.range='add';sc[key]=v;if(!Object.keys(v).length)delete sc[key];
 if(skipKey){const w={...(sc[skipKey]||{})};if(w.range==='add')delete w.range;else w.range='skip';if(Object.keys(w).length)sc[skipKey]=w;else delete sc[skipKey]}setCfg({sched:sc})}
function moveTrip(from,to){const sc={...((S.cfg||{}).sched||{})};const f={...(sc[from]||{})};const std=f.std;if(isScheduledTrip(parse(from)))f.range='skip';else delete f.range;delete f.std;if(Object.keys(f).length)sc[from]=f;else delete sc[from];
 const t={...(sc[to]||{})};if(t.range==='skip')delete t.range;if(!isScheduledTrip(parse(to)))t.range='add';if(std)t.std=std;if(Object.keys(t).length)sc[to]=t;else delete sc[to];setCfg({sched:sc})}
function openRangeSched(back){const r=rangeCfg();let ev=r.every,day=r.day;
 openSheet('Range schedule',`<p style="margin-top:0">How often can you realistically get to the range?</p><div class="cad">${CADENCE.map(([v,l])=>`<button data-ev="${v}" aria-pressed="${v===ev}">${l}</button>`).join('')}</div>
 <label id="cadDayL" style="margin-top:12px" ${ev?'':'hidden'}>Usually on<select id="cadDay">${WEEK.map(d=>`<option value="${d}" ${d===day?'selected':''}>${DAYN[d]}</option>`).join('')}</select></label>
 <p class="sm mut" id="cadNote"></p><button class="pri big" id="cadSave">Save</button>
 <div class="sec sm" style="margin-top:14px"><b>How it works.</b> Range cards stay in order — going less often spreads them out instead of skipping any. ${enrolled().filter(e=>e.pack.range&&e.pack.range.length).map(e=>`${esc(e.pack.short)}: ${tripShare(e.pack)}`).join(' · ')}. Dry fire keeps its own days. Got a free afternoon? Add a trip from Today › Adjust or the Range tab. Saving here clears any trips you’d moved or skipped after today.</div>`,b=>{
  RET=back||null;const note=()=>{b.querySelector('#cadNote').textContent=ev?'':'No fixed day. The Range tab always shows the card for your next trip — tap “I’m going today” when you get there.';b.querySelector('#cadDayL').hidden=!ev};note();
  b.querySelector('.cad').onclick=e=>{const x=e.target.closest('[data-ev]');if(!x)return;ev=+x.dataset.ev;$$('[data-ev]',b).forEach(y=>y.setAttribute('aria-pressed',y===x));note()};
  b.querySelector('#cadSave').onclick=()=>{day=+b.querySelector('#cadDay').value;saveCadence(ev,day);toast('Range schedule saved');if(RET){const f=RET;RET=null;f()}else closeSheet()}})}
// Changing cadence: keep past trips (so cards stay in order) by writing them down, then start the new rhythm today.
function saveCadence(ev,day){const r=rangeCfg();const sc={...((S.cfg||{}).sched||{})};const t=today();
 if(r.every){let d=tripAnchor();while(d<t){const k=ymd(d);const v={...(sc[k]||{})};if(v.range!=='skip'){v.range='add';sc[k]=v}else{delete v.range;if(Object.keys(v).length)sc[k]=v;else delete sc[k]}d=addDays(d,7*r.every)}}
 for(const [k,v] of Object.entries(sc))if(k>ymd(t)&&v.range){const w={...v};delete w.range;delete w.std;if(Object.keys(w).length)sc[k]=w;else delete sc[k]}
 const ps=packCfg();if(ps.pistol)ps.pistol.rangeDay=day;
 setCfg({range:{every:ev,day,anchor:ymd(t)},sched:sc,packs:ps})}
function pushBack(ids,days=7){const ps=packCfg();for(const id of ids){if(!ps[id]||ps[id].off)continue;const st=parse(ps[id].start)||today();ps[id].start=ymd(addDays(st,days))}saveCfg(ps)}
function paceHTML(p,en){const n=Object.keys(p.dry).length;const st=sessionFor(en,today());const auto=st&&st.kind!=='pre'?p.phaseOfWeek(st.wk):1;
 return`<div class="sec pace"><b>Pace</b><p class="sm" style="margin:4px 0 8px">The calendar moves you to the next phase each few weeks. If life got busy, hold the phase you’re in until you pass its ${grp(p)==='family'?'goal':'gate'}, or repeat a week.</p>
 <div class="chips wrap" role="group" aria-label="Phase">${[['','Auto · phase '+auto],...Array.from({length:n},(_,i)=>[String(i+1),`Hold phase ${i+1}`])].map(([v,l])=>`<button data-ph="${v}" aria-pressed="${String(en.phase||'')===v}">${esc(l)}</button>`).join('')}</div>
 <div class="row" style="margin-top:8px"><button data-rep="1">Repeat a week</button></div><p class="sm mut" style="margin:6px 0 0">Repeat a week pushes this course’s start back 7 days: this week’s sessions run again and every later phase moves out a week.</p></div>`}
