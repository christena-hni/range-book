'use strict';
/* ================= TRAIN: courses + drills ================= */
const drillBody=d=>`<div class="sec"><p>${esc(d.why)}</p>${d.age?`<p class="mut"><b>Who:</b> ${esc(d.age)}</p>`:''}<p><b>Setup:</b> ${esc(d.set)}</p><ol>${d.st.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="std"><b>${d.age?'Goal':'Standard'}:</b> ${esc(d.std)}</p><p><b>Common errors:</b> ${esc(d.err)}</p><p class="mut"><b>Next:</b> ${esc(d.nx)}</p></div>`;
function openDrill(id){const d=byId[id];if(!d)return;const p=drillPack[id];const fam=grp(p)==='family';const added=extrasFor(ymd(today())).includes(id);
 openSheet(`${d.id} · ${d.n}`,`<p class="mut sm" style="margin-top:0">${esc(p.short)} · ${esc(d.w)} · ${esc(d.t)}</p><div class="acts">${parOf(id)?'<button data-a="timer">Par timer</button>':''}${fam?'':'<button data-a="log">Log result</button>'}${/Range|Club/.test(d.w)&&!fam?'<button data-a="photo">Target photo</button>':''}${fam?'':`<button data-a="add" ${added?'disabled':''}>${added?'On today ✓':'Add to today'}</button>`}</div><div id="dTimer"></div>${drillBody(d)}`,b=>{
  const tb=b.querySelector('[data-a=timer]');if(tb)tb.onclick=()=>{const h=$('#dTimer');if(h.innerHTML){stopTimer();h.innerHTML='';return}h.innerHTML=timerHTML(parOf(id),id,'par');mountTimer(h.querySelector('.tmr'),{onUse:v=>openLogForm({drill:id,strs:[shotsToStr(v.times)]},()=>openDrill(id))})};
  const lb=b.querySelector('[data-a=log]');if(lb)lb.onclick=()=>openLogForm({drill:id},()=>openDrill(id));
  const pb=b.querySelector('[data-a=photo]');if(pb)pb.onclick=()=>pickPhoto({drill:id},()=>openDrill(id));
  const ab=b.querySelector('[data-a=add]');if(ab)ab.onclick=()=>{addExtra(today(),[id]);ab.disabled=true;ab.textContent='On today ✓';toast('Added to today’s dry fire')}})}
let filt='all',pfilt='all';
function rDrills(){const q=$('#dq').value.trim().toLowerCase();let h='';
 for(const p of PACKS){if(pfilt!=='all'&&pfilt!==p.id)continue;let ph='';
  for(const c of Object.keys(p.cats)){const list=p.drills.filter(d=>p.catOf(d)===c&&(filt==='all'||(filt==='Home'&&/Home/.test(d.w))||(filt==='Range'&&/Range|Club/.test(d.w)))&&(!q||(d.id+' '+d.n+' '+d.why+' '+d.st.join(' ')).toLowerCase().includes(q)));if(!list.length)continue;
   ph+=`<div class="cat">${esc(p.cats[c])}</div>`+list.map(d=>`<button class="dr" data-open="${d.id}"><span class="id">${d.id}</span><span class="nm">${esc(d.n)}<span>${esc(d.w)} · ${esc(d.t)}</span></span>${parOf(d.id)?'<span class="pt" title="Has a par time">⏱</span>':''}</button>`).join('')}
  if(ph)h+=`<h3 class="ptitle">${esc(p.title)}</h3>`+ph}
 $('#dlist').innerHTML=h||'<div class="empty">No drills match.</div>'}
$('#pchips').innerHTML=[['all','All courses'],...PACKS.map(p=>[p.id,p.short])].map(([k,v])=>`<button data-p="${k}" aria-pressed="${k==='all'}">${esc(v)}</button>`).join('');
$('#chips').innerHTML=[['all','Anywhere'],['Home','At home'],['Range','At the range']].map(([k,v])=>`<button data-f="${k}" aria-pressed="${k==='all'}">${v}</button>`).join('');
$('#pchips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pfilt=b.dataset.p;$$('#pchips button').forEach(x=>x.setAttribute('aria-pressed',x===b));rDrills()});
$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;filt=b.dataset.f;$$('#chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));rDrills()});
$('#dq').addEventListener('input',rDrills);
$('#dlist').addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)openDrill(b.dataset.open)});

/* ---------- courses ---------- */
function courseStatus(p,en){if(!en)return'';const st=sessionFor(en,today());return st&&st.kind!=='pre'?`Week ${st.wk} · ${p.phaseNames[st.ph]||'Phase '+st.ph}`:'Starts '+nice(en.start)}
function rCourses(){const ens=enrolled();
 $('#courses').innerHTML=GROUPS.map(([g,t,d])=>{const list=PACKS.filter(p=>grp(p)===g);if(!list.length)return'';
  return`<h3 class="grp">${esc(t)}</h3><p class="sm mut grp-d">${esc(d)}</p><div class="clist">${list.map(p=>{const en=ens.find(e=>e.pack===p);return`<button class="course ${en?'on':''}" data-co="${p.id}"><span class="co-t"><b>${esc(p.title)}</b><span>${esc(p.summary)}</span></span>${en?`<span class="co-s"><i></i>${esc(courseStatus(p,en))}</span>`:'<span class="co-a">+ Add</span>'}</button>`}).join('')}</div>`}).join('')}
$('#courses').addEventListener('click',e=>{const b=e.target.closest('[data-co]');if(b)openCourse(b.dataset.co)});
function courseBody(p,ph){
 const sch=Object.keys(p.dry).map(n=>`<tr><td>${esc(p.phaseNames[n]||'Phase '+n)}</td><td>${p.dry[n].map(s=>`<b>${esc(s[0])}</b> · ${esc(s[1])}<br><span class="mut sm">${s[2].map(id=>`${id} ${esc(byId[id].n)}`).join(' · ')}</span>`).join('<br>')}</td></tr>`).join('');
 const cards=[...(p.range||[]),...(p.std?[p.std]:[])];
 const rc=cards.map(c=>{const tot=c.rows.reduce((a,r)=>a+(+r[1]||0),0);return`<div class="rc"><h3>${esc(c.p)}<span>${esc(c.r)}</span></h3><table><tbody>${c.rows.map(r=>`<tr><td>${esc(r[0])}</td><td class="n">${esc(r[1])}</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="n"><b>${tot}</b></td></tr></tbody></table></div>`}).join('');
 const fam=grp(p)==='family';
 return`${p.id==='pistol'?`<div class="lifebox"><h2 style="color:#fff;margin:0">Draw. Rack. Dot. <span style="color:var(--or)">Press.</span></h2><p class="sm" style="color:#c9cdd2;margin:.3em 0 0">The whole plan trains this timeline: draw, rack, find the dot, pair on three targets.</p><div class="fig" role="img" aria-label="Lifecycle timeline: draw 0.5 s, rack 0.7 s, dot and first press 0.7 s, then pairs on left, center and right targets with 0.25 s splits and 0.35 s transitions, finishing at 3.35 s."></div><div class="legend"><span><i style="background:#8b929b"></i>Draw 0.5 s</span><span><i style="background:#c9b07a"></i>Rack 0.7 s</span><span><i style="background:#ff5a1f"></i>Dot + press 0.7 s</span><span><i style="background:#f1f2f3"></i>Splits .25 · transitions .35</span><span>This is a fast run (3.35 s). Standards: Baseline 5.5 s · Solid 4.4 s · Advanced 3.6 s</span></div></div>`:''}
 <details class="acc" open><summary>Roadmap</summary><div><p class="mut sm">Move on when you reach the ${fam?'goal':'gate'}, not when the calendar says so.</p><div class="phases">${p.phases.map(x=>`<div class="ph ${x.n===ph?'on':''}"><div class="w">${esc(x.weeks)}</div><h3>${x.n} · ${esc(x.title)}</h3><p>${esc(x.desc)}</p><div class="gate"><b>${fam?'Goal':'Gate'}:</b> ${esc(x.gate)}</div></div>`).join('')}</div></div></details>
 <details class="acc"><summary>${fam?'Weekly talks':'Dry-fire sessions'}</summary><div><table class="stack"><thead><tr><th>Phase</th><th>Sessions, in order across your days</th></tr></thead><tbody>${sch}</tbody></table>${fam?'':'<p class="sm mut">Daily block: safety ritual → the session’s drills → 5 perfect slow reps → log it and say “dry fire is over.” Add-on courses merge into the same session.</p>'}</div></details>
 ${rc?`<details class="acc"><summary>Range day cards</summary><div><p class="sm mut">These rows merge into one range card with your other courses.</p>${rc}</div></details>`:''}
 <details class="acc"><summary>${fam?'How it works':'Fundamentals'}</summary><div>${p.fundHTML}</div></details>
 <details class="acc"><summary>${fam?'Goals':'Standards'}</summary><div>${p.stdHTML}</div></details>
 <details class="acc"><summary>All drills (${p.drills.length})</summary><div class="dl">${p.drills.map(d=>`<button class="dr" data-open="${d.id}"><span class="id">${d.id}</span><span class="nm">${esc(d.n)}<span>${esc(d.w)} · ${esc(d.t)}</span></span></button>`).join('')}</div></details>`}
function openCourse(id){const p=PK[id];const en=enrolled().find(e=>e.pack===p);const ph=en?curPhase(en):0;const fam=grp(p)==='family';
 openSheet(p.title,`<p style="margin-top:0">${esc(p.summary)}</p><p class="sm mut">${esc(p.needs)}</p>
 ${en?`<div class="mets" style="margin:8px 0"><span class="on">${esc(courseStatus(p,en))}</span><span>${en.days.map(d=>DAYN[d].slice(0,3)).join(' ')}</span>${p.range&&p.range.length?`<span>range card ${esc(tripShare(p))}</span>`:''}${en.gun&&gunName(en.gun)?`<span>${esc(gunName(en.gun))}</span>`:''}</div>`:''}
 <div class="row" style="margin:12px 0 6px">${en?`<button data-ce="1">Change ${fam?'day':'days'}${fam||grp(p)==='skill'?'':' / gun'}</button>`:`<button class="pri" data-ce="1">${fam?'Start family talks':'Start this course'}</button>`}<button data-cb="1">Print the book</button></div>
 ${en?paceHTML(p,en):''}
 ${courseBody(p,ph)}`,b=>{
  b.querySelectorAll('[data-ph]').forEach(x=>x.onclick=()=>{const pc2=packCfg();pc2[id]={...pc2[id],phase:x.dataset.ph?+x.dataset.ph:null};if(!x.dataset.ph)delete pc2[id].phase;saveCfg(pc2);toast(x.dataset.ph?`Holding phase ${x.dataset.ph}`:'Phase follows the calendar');openCourse(id)});
  const rep=b.querySelector('[data-rep]');if(rep)rep.onclick=()=>{if(rep.dataset.c!=='1'){rep.dataset.c='1';rep.textContent='Tap again to repeat this week';return}pushBack([id]);toast('Pushed back a week');openCourse(id)};
  b.querySelector('[data-ce]').onclick=()=>openEnroll(id,()=>openCourse(id));
  b.querySelector('[data-cb]').onclick=()=>save(p.title,packBook(p),'print');
  b.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){RET=null;const back=()=>openCourse(id);openDrill(o.dataset.open);RET=back}});
  const fig=b.querySelector('.fig');if(fig)requestAnimationFrame(()=>drawLife(fig))})}
function openEnroll(id,back){const p=PK[id];const pc=packCfg();const cur=pc[id]&&!pc[id].off?pc[id]:null;const days=cur&&Array.isArray(cur.days)?cur.days.map(Number):p.defaultDays;const rd=cur&&cur.rangeDay!=null?+cur.rangeDay:p.rangeDay;const gun=cur&&cur.gun||defaultGun(p.firearm);
 const g=grp(p),fam=g==='family',skill=g==='skill',hasRange=!!(p.range&&p.range.length);
 const nextMon=addDays(today(),(8-today().getDay())%7||7);
 openSheet(cur?p.title:`Start: ${p.title}`,`<form class="form" id="ef"><label class="w2">Start date<input type="date" id="eS" required value="${esc(cur?cur.start||'':ymd(nextMon))}"></label><div class="w2"><label>${fam?'Talk day':'Training days'}</label><div class="daypick">${WEEK.map(d=>`<label><input type="checkbox" value="${d}" ${days.includes(d)?'checked':''}><span>${DAYN[d].slice(0,3)}</span></label>`).join('')}</div><p class="sm mut" style="margin:4px 0 0">Suggested: ${p.defaultDays.map(d=>DAYN[d].slice(0,3)).join(', ')}.${skill?' Its drills join your dry-fire session on these days.':fam?' One short talk a week works best.':' Sessions run in order across the days you pick.'}</p></div>${fam||skill?'':`<label>Gun<select id="eG">${gunOpts(gun,'fire')}</select></label>`}<button class="pri big w2" type="submit">${cur?'Save':fam?'Start family talks':'Start course'}</button>${cur?'<button type="button" class="w2" id="eOff">Leave this course</button>':''}</form><p class="sm mut">${hasRange?`Range trips: <b>${esc(cadName())}</b> (change it on the Range tab). This course’s card comes ${esc(tripShare(p))}. `:''}Your log and checkmarks stay if you leave.</p>`,b=>{
  RET=back||null;
  b.querySelector('#ef').addEventListener('submit',e=>{e.preventDefault();const ds=$$('.daypick input',b).filter(x=>x.checked).map(x=>+x.value);if(!ds.length){toast('Pick at least one day');return}const pc2=packCfg();const gn=b.querySelector('#eG');pc2[id]={...(pc2[id]&&!pc2[id].off?pc2[id]:{}),start:b.querySelector('#eS').value,days:ds,rangeDay:rd,gun:gn?gn.value:''};delete pc2[id].off;saveCfg(pc2);toast(cur?'Saved':'Added to your plan');if(back){RET=null;back()}else closeSheet()});
  const off=b.querySelector('#eOff');if(off)off.onclick=()=>{if(off.dataset.c!=='1'){off.dataset.c='1';off.textContent='Tap again to leave';return}const pc2=packCfg();pc2[id]={...pc2[id],off:true};saveCfg(pc2);closeSheet();toast('Left the course')}})}

/* ---------- lifecycle figure ---------- */
function drawLife(life){if(!life||life.clientWidth<50)return;const W=life.clientWidth,H=life.clientHeight,narrow=W<520,P=narrow?12:24;const x=t=>P+t*(W-2*P)/4;const by=H-96,bh=30;
 const segs=[[0,.5,'#8b929b','Draw'],[.5,1.2,'#c9b07a','Rack'],[1.2,1.9,'#ff5a1f',narrow?'Aim':'Dot + press']];
 const shots=[[1.9,'L'],[2.15,'L'],[2.5,'C'],[2.75,'C'],[3.1,'R'],[3.35,'R']];
 const r=Math.min(58,W*.085,(by-46)/2);const tc=[[W*.22,'L'],[W*.5,'C'],[W*.78,'R']];const ty=r+14;
 let s='';
 tc.forEach(([cx,l])=>{s+=`<circle cx="${cx}" cy="${ty}" r="${r}" fill="#d8c6a0"/><circle cx="${cx}" cy="${ty}" r="${r*.72}" fill="none" stroke="#1f2328" stroke-width="2"/><circle cx="${cx}" cy="${ty}" r="${r*.3}" fill="#1f2328"/><text x="${cx}" y="${ty+r+20}" text-anchor="middle" fill="#c9cdd2" font-size="14" font-weight="600">${l}</text>`;[[-.12,-.08],[.1,.06]].forEach(([dx,dy])=>{s+=`<circle cx="${cx+dx*r}" cy="${ty+dy*r}" r="${Math.max(3,r*.07)}" fill="#ff5a1f" stroke="#fff" stroke-width="1"/>`})});
 segs.forEach(([a,b,c,l])=>{const w=x(b)-x(a);s+=`<rect x="${x(a)}" y="${by}" width="${w-2}" height="${bh}" rx="4" fill="${c}"/>`;if(w>l.length*9+12)s+=`<text x="${x(a)+8}" y="${by+20}" fill="#16191c" font-size="14" font-weight="700">${l}</text>`});
 for(let i=0;i<shots.length;i++){const [t,l]=shots[i];const prev=i?shots[i-1][0]:null;if(prev!==null)s+=`<rect x="${x(prev)+1}" y="${by+bh/2-3}" width="${x(t)-x(prev)-2}" height="6" rx="3" fill="${l===shots[i-1][1]?'#f1f2f3':'#6b727b'}"/>`;s+=`<line x1="${x(t)}" x2="${x(t)}" y1="${by-14}" y2="${by+bh}" stroke="#ff5a1f" stroke-width="3"/>`;if(!narrow||i%2===0)s+=`<text x="${x(t)}" y="${by-20}" text-anchor="middle" fill="#f1f2f3" font-size="12" font-weight="600">${l}</text>`}
 const ly=by+bh+22;if(!narrow)s+=`<text x="${(x(1.9)+x(2.15))/2}" y="${ly}" text-anchor="middle" fill="#c9cdd2" font-size="12">split .25</text><text x="${(x(2.15)+x(2.5))/2+14}" y="${ly}" text-anchor="middle" fill="#c9cdd2" font-size="12">transition .35</text>`;
 for(let t=0;t<=4;t++)s+=`<line x1="${x(t)}" x2="${x(t)}" y1="${H-26}" y2="${H-18}" stroke="#8b929b"/><text x="${x(t)}" y="${H-4}" text-anchor="${t===0?'start':t===4?'end':'middle'}" fill="#8b929b" font-size="12">${t}.0 s</text>`;
 s+=`<line x1="${x(0)}" x2="${x(4)}" y1="${H-22}" y2="${H-22}" stroke="#4a5058"/><text x="${W-P}" y="${by-38}" text-anchor="end" fill="#ff5a1f" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="${narrow?26:36}">3.35</text>`;
 life.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`}
