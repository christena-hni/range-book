'use strict';

/* ================= SETTINGS ================= */
$('#gearTbl').innerHTML=GEAR.map(g=>`<tr><td><b>${g[0]}</b></td><td>${g[1]}</td><td class="n">${g[2]}</td><td><span class="pill ${g[3]==='Must'?'must':''}">${g[3]}</span></td></tr>`).join('');
function applyTheme(){const t=lsGet('rb-theme','auto');if(t==='auto')document.documentElement.removeAttribute('data-theme');else document.documentElement.dataset.theme=t;$$('#themeSeg [data-th]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.th===t))}
$('#themeSeg').addEventListener('click',e=>{const b=e.target.closest('[data-th]');if(!b)return;lsSet('rb-theme',b.dataset.th);applyTheme()});
applyTheme();
$('#verTxt').textContent='version 2.4.1';
const NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
if(NATIVE){document.documentElement.classList.add('native');const ib=$('#installBox');if(ib)ib.hidden=true}

/* ================= ROUTER ================= */
const SCR=['today','train','range','progress','gear','settings'];
const SUBS={train:['courses','drills'],progress:['skills','log','targets'],gear:['arsenal','print','shop']};
const LEGACY={drills:'train/drills',log:'progress/log',photos:'progress/targets',arsenal:'gear/arsenal',more:'train',plan:'train',print:'gear/print'};
const lastSub={};
function route(){let h=location.hash.slice(1);if(LEGACY[h])h=LEGACY[h];let [scr,sub]=h.split('/');if(!SCR.includes(scr))scr='today';
 if(SUBS[scr]){if(!SUBS[scr].includes(sub))sub=lastSub[scr]||SUBS[scr][0];lastSub[scr]=sub}
 $$('.scr').forEach(s=>s.classList.toggle('on',s.id==='s-'+scr));
 $$('.tabs a').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+scr?'page':'false'));
 $('#setBtn').setAttribute('aria-current',scr==='settings'?'page':'false');
 if(SUBS[scr]){$$(`#s-${scr} .subnav [data-sv]`).forEach(b=>b.setAttribute('aria-selected',b.dataset.sv===sub));$$(`#s-${scr} .sub`).forEach(p=>p.hidden=p.id!==`${scr}-${sub}`)}
 window.scrollTo(0,0);
 if(scr==='progress'){if(sub==='log')requestAnimationFrame(drawCharts);if(sub==='skills')rSkills()}
 if(scr==='range')rRange()}
addEventListener('hashchange',route);
document.addEventListener('click',e=>{const b=e.target.closest('.subnav [data-sv]');if(!b)return;const scr=b.closest('.scr').id.slice(2);location.hash=`#${scr}/${b.dataset.sv}`});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(drawCharts,150)});
function rSched(){const ens=enrolled();$('#schedBox').innerHTML=`<p style="margin-top:0">Range trips: <b>${esc(cadName())}</b></p><p class="sm mut">Dry-fire days: ${ens.filter(e=>grp(e.pack)!=='family').map(e=>`${esc(e.pack.short)} ${e.days.map(d=>DAYN[d].slice(0,3)).join(' ')}`).join(' · ')||'—'}. Change them per course under Train.</p><div class="row"><button data-sch="cad">Range schedule</button><button data-sch="push">Busy week? Push everything back a week</button></div><p class="sm mut" style="margin-bottom:0">For a single day, use Adjust on Today. To slow one course down, open it under Train › Pace.</p>`}
$('#schedBox').addEventListener('click',e=>{const b=e.target.closest('[data-sch]');if(!b)return;if(b.dataset.sch==='cad')openRangeSched();else{if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Tap again — every course moves out 7 days';return}pushBack(enrolled().map(x=>x.pack.id));toast('Every course pushed back a week')}});
function renderAll(){rToday();rRange();rCourses();rSkills();rLog();rPhotos();rArsenal();rPrint();rAcct();rSched()}
/* ================= ACCOUNT + BACKUP ================= */
function ago(iso){if(!iso)return'never';const s=(Date.now()-new Date(iso))/1000;return s<60?'just now':s<3600?Math.round(s/60)+' min ago':s<86400?Math.round(s/3600)+' h ago':nice(ymd(new Date(iso)))}
function rAcct(){const st=Store.status();const el=$('#acct'),dot=$('#syncDot');
 const lab={local:'Saved on this device',signedout:'Not signed in — saved on this device',idle:'Synced '+ago(st.last),syncing:'Syncing…',offline:'Offline — saved here, will sync later',error:'Sync problem — open Settings'}[st.state]||'';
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
rDrills();renderAll();route();
// Video was removed in 2.1: clear any clips left on this phone.
if(!lsGet('rb-clips-gone',false))Store.clips().then(cs=>Promise.all(cs.map(c=>Store.delClip(c.id)))).then(()=>lsSet('rb-clips-gone',true)).catch(()=>{});
Store.onChange(()=>{pull();renderAll()});
(async()=>{try{await Store.init()}catch(e){toast('Storage unavailable: '+((e&&e.message)||e))}pull();renderAll()})();
if(!NATIVE&&'serviceWorker' in navigator&&location.protocol==='https:'){const hadSW=!!navigator.serviceWorker.controller;let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadSW&&!reloaded&&!LIVE_ON&&!SES){reloaded=true;location.reload()}});navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{})}
