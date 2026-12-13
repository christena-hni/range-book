'use strict';
/* ================= RESULT EDITOR (shared by live mode, log form, sessions) =================
   One result = one drill: every string's time (with first shot and splits when the timer heard them),
   hits, group, distance, rounds, notes and an optional target photo with pattern tags. */
const f2=v=>(+v).toFixed(2);
function strStats(strs){const ts=strs.map(s=>+s.t).filter(v=>v>0);const fs=strs.map(s=>+s.first).filter(v=>v>0);const sp=strs.flatMap(s=>s.sp||[]).filter(v=>v>0);
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 return{n:ts.length,best:ts.length?Math.min(...ts):null,mean:ts.length?mean(ts):null,first:fs.length?Math.min(...fs):null,avg:sp.length?mean(sp):null}}
// Parse "2.91 2.85, 3.02" into strings
const parseTimes=s=>String(s||'').split(/[\s,;/]+/).map(x=>parseFloat(x)).filter(v=>v>0&&v<300).map(t=>({t:+t.toFixed(2)}));
const shotsToStr=sh=>{const sp=sh.slice(1).map((t,i)=>+(t-sh[i]).toFixed(3));return{t:+(+sh[sh.length-1]).toFixed(2),first:+(+sh[0]).toFixed(2),sp,n:sh.length}};
const VOICE=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
/* ---------- what to log for each drill ----------
   Each drill gets a profile: the fields that matter for it. Everything else sits under "More fields". */
const PROF={
 reps:{f:['reps'],tip:'Count the clean reps out of your total, like 8/10.'},
 timed:{f:['times','hits','dist','rds','photo'],dry:['times','reps'],tip:'Add the time of each clean rep (every shot a hit); your fastest becomes the Best time. Leave out runs with a miss.'},
 multi:{f:['times','first','split','hits','dist','rds','photo'],dry:['times','first','split'],tip:'Add the total time of each clean string (every shot a hit). The shot timer also fills in first shot and splits. Leave out runs with a miss.'},
 split:{f:['split','times','hits','dist','rds','photo'],dry:['split','reps'],tip:'Average split is the number that matters here — the shot timer fills it in.'},
 trans:{f:['trans','times','hits','dist','rds','photo'],dry:['trans','reps'],tip:'Log your average transition time (target to target).'},
 group:{f:['group','dist','rds','hits','photo'],dry:['reps'],tip:'Measure the group edge to edge, minus one bullet width, and note the distance.'},
 hits:{f:['hits','dist','rds','photo'],dry:['reps'],tip:'Hits out of shots fired, like 11/12.'},
 check:{f:[],tip:'Write what you found or decided.'},
 count:{f:['count'],tip:'How many reps you did.'}};
const DRILLPROF={F1:'reps',F2:'reps',F3:'reps',F4:'reps',F5:'reps',F6:'hits',F7:'hits',F8:'group',D1:'reps',D2:'timed',D3:'timed',D4:'count',D5:'multi',S1:'split',S2:'split',S3:'multi',S4:'multi',S5:'multi',S6:'group',T1:'reps',T2:'trans',T3:'trans',T4:'trans',T5:'hits',B1:'multi',B2:'check',C1:'group',C2:'multi',C3:'trans',C4:'timed',
 KF1:'reps',KF2:'reps',KF3:'reps',KF4:'reps',KM1:'timed',KS1:'split',KS2:'multi',KS3:'group',KT1:'reps',KT2:'trans',KX1:'check',KX2:'group',KX3:'multi',KR1:'timed',KB1:'multi',KB2:'check',
 MR1:'timed',MR2:'timed',MR3:'timed',MR4:'timed',MR5:'hits',OH1:'group',OH2:'group',OH3:'timed',OH4:'timed',OH5:'timed',OH6:'timed',LL1:'reps',LL2:'reps',LL3:'check',LL4:'reps',LL5:'timed',MV1:'reps',MV2:'hits',MV3:'timed',MV4:'hits',DC1:'hits',DC2:'hits',DC3:'reps',DC4:'check',DC5:'check',RD1:'timed',RD2:'timed',CC1:'check',CC2:'check',CC3:'count',CC4:'timed',CC5:'check'};
function profFor(id,dry){const k=DRILLPROF[id]||(parOf(id)?'timed':byId[id]&&/Range|Club/.test(byId[id].w)?'hits':'reps');const P=PROF[k];return{key:k,f:(dry&&P.dry)||(dry?P.f.filter(x=>!['dist','rds','photo','group'].includes(x)):P.f),tip:P.tip}}
const ALLF=['times','first','split','trans','reps','hits','group','dist','rds','count','photo'];
function resultHTML(o={}){const dry=!!o.dry;const pr=o.drill?profFor(o.drill,dry):null;let main=pr?pr.f:ALLF.filter(k=>!['trans','reps','count'].includes(k)&&!(dry&&['group','dist','rds','photo'].includes(k)));const d=o.drill&&byId[o.drill];if(o.live&&!main.includes('times'))main=['times',...main];
 const avgIs=main.includes('trans')?'trans':'split';
 const F={
  times:`<div class="rs-sec"><div class="rs-h"><b>Times</b><span class="mut sm">each ${pr&&pr.key==='multi'?'string':'rep'}, in seconds</span></div><div class="rs-list" data-r="list"></div><div class="rs-add"><input data-r="tin" inputmode="decimal" placeholder="${o.live?'Add a time the timer missed':'Type times, e.g. 2.91 2.85 3.02'}" aria-label="Add times"><button type="button" data-r="tadd">Add</button></div><div class="rs-sum sm" data-r="sum"></div><label class="rs-bestl">Best time (s)<input data-r="best" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(o.best||'')}"></label></div>`,
  first:`<label>First shot (s)<input data-r="first" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(o.first||'')}"></label>`,
  split:avgIs==='split'?`<label>Avg split (s)<input data-r="avg" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(o.avg||'')}"></label>`:'',
  trans:avgIs==='trans'?`<label>Avg transition (s)<input data-r="avg" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(o.avg||'')}"></label>`:'',
  reps:main.includes('hits')?'':`<label>Clean reps<input data-r="hits" placeholder="8/10" value="${esc(o.hits||'')}"></label>`,
  hits:main.includes('reps')&&!main.includes('hits')?'':`<label>Hits<input data-r="hits" placeholder="9/10" value="${esc(o.hits||'')}"></label>`,
  group:`<label>Group (in)<input data-r="grp" type="number" step="0.1" min="0" inputmode="decimal" value="${esc(o.grp||'')}"></label>`,
  dist:`<label>Distance (yd)<input data-r="dist" type="number" step="1" min="0" inputmode="numeric" value="${esc(o.dist||'')}"></label>`,
  rds:main.includes('count')?'':`<label>Rounds fired<input data-r="rds" type="number" step="1" min="0" inputmode="numeric" value="${esc(o.rds||'')}"></label>`,
  count:`<label>Reps done<input data-r="rds" type="number" step="1" min="0" inputmode="numeric" value="${esc(o.rds||'')}"></label>`,
  photo:o.photo===false?'':`<div class="rs-sec rs-ph"><div class="rs-h"><b>Target photo</b><span class="mut sm">optional</span></div><div data-r="phv"></div><input type="file" accept="image/*" data-r="file" hidden><button type="button" class="rs-cam" data-r="ph"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg><span>Add target photo</span></button><div data-r="tags" hidden><div class="sm mut" style="margin:8px 0 4px">Pattern you see — feeds Coach’s pick</div><div class="chips wrap">${Object.entries(PAT).map(([k,v])=>`<button type="button" data-tag="${k}" aria-pressed="${String(o.tags||'').split(',').includes(k)}">${esc(v[0])}</button>`).join('')}</div></div></div>`};
 // fields that hold the same data must appear once: avg (split/trans), hits (hits/reps), rds (rds/count)
 const extra=ALLF.filter(k=>!main.includes(k)&&!(k==='trans'&&avgIs!=='trans')&&!(k==='split'&&avgIs!=='split')&&!(k==='reps'&&(main.includes('hits')||!main.includes('reps')))&&!(k==='count'&&!main.includes('count'))&&!(k==='photo'&&(dry||o.photo===false)));
 const extra2=extra.filter(k=>!(k==='hits'&&main.includes('reps'))&&!(k==='rds'&&main.includes('count')));
 const blocks=ks=>{const sec=ks.filter(k=>['times','photo'].includes(k)).map(k=>F[k]).join('');const inl=ks.filter(k=>!['times','photo'].includes(k)).map(k=>F[k]).filter(Boolean).join('');return(ks.includes('times')?F.times:'')+(inl?`<div class="rs-grid">${inl}</div>`:'')+(ks.includes('photo')?F.photo:'')};
 return`<div class="rs" data-r="root">${d?`<div class="rs-std sm"><b>${esc(o.drill)} ${esc(d.n)}</b>${d.std?` · Standard: ${esc(d.std)}`:''}${pr?`<br><span class="mut">${esc(pr.tip)}</span>`:''}</div>`:''}
 ${blocks(main)}<label class="rs-notes">${pr&&pr.key==='check'?'What you found or decided':'Notes'}<input data-r="notes" placeholder="${pr&&pr.key==='check'?'e.g. replaced holster, drawstring cut':'What to fix next time'}" value="${esc(o.notes||'')}"></label>
 ${extra2.length?`<details class="rs-more"><summary>More fields</summary>${blocks(extra2.filter(k=>k!=='times'))}${extra2.includes('times')?F.times:''}</details>`:''}
 ${VOICE&&o.voice!==false?`<button type="button" class="rs-mic" data-r="mic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>Say it: “9 of 10, 2.5 inch group, 15 yards”</span></button><p class="sm" data-r="heard" aria-live="polite"></p>`:''}
 </div>`}
function mountResult(root,init={}){const q=k=>root.querySelector(`[data-r="${k}"]`);const st={strs:init.ref?init.strs:(init.strs||[]).map(s=>({...s})),file:init.file||null,url:null,photoId:init.photoId||'',photoGone:false};const touched=new Set();
 { const s0=strStats(st.strs);for(const [k,c] of [['best',s0.best],['first',s0.first],['avg',s0.avg]]){const e=q(k);if(!e)continue;if(e.value&&(c==null||f2(c)!==f2(+e.value)))touched.add(k);e.addEventListener('input',()=>touched.add(k))} }
 function draw(){const L=q('list');if(L)L.innerHTML=st.strs.length?st.strs.map((s,i)=>`<span class="rs-s"><b>${i+1}</b><span>${f2(s.t)}<em>${s.first?`first ${f2(s.first)}`:''}${s.sp&&s.sp.length?` · splits ${s.sp.map(x=>x.toFixed(2).replace(/^0/,'')).join(' ')}`:''}</em></span><button type="button" data-rm="${i}" aria-label="Remove ${i+1}">×</button></span>`).join(''):'<span class="mut sm">None yet.</span>';
  const s=strStats(st.strs);const sm=q('sum');if(sm)sm.innerHTML=s.n?`<b>${s.n}</b> × · best <b>${f2(s.best)}</b> · average ${f2(s.mean)}${s.first?` · first shot ${f2(s.first)}`:''}${s.avg?` · avg split ${f2(s.avg)}`:''}`:'';
  const set=(k,v)=>{const e=q(k);if(e&&!touched.has(k)&&(v!=null||e.dataset.auto==='1')){e.value=v==null?'':f2(v);e.dataset.auto='1'}};set('best',s.best);set('first',s.first);set('avg',s.avg);if(init.onChange)init.onChange()}
 if(q('list'))q('list').onclick=e=>{const b=e.target.closest('[data-rm]');if(!b)return;st.strs.splice(+b.dataset.rm,1);draw()};
 const add=()=>{const v=parseTimes(q('tin').value);if(!v.length){toast('Type a time like 2.85');return}st.strs.push(...v);q('tin').value='';draw()};
 if(q('tadd')){q('tadd').onclick=add;q('tin').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add()}})}
 const fi=q('file');
 const showPh=(src,label)=>{q('phv').innerHTML=`<div class="rs-thumb"><img src="${src}" alt="Target photo"><button type="button" data-r="phx">${label||'Remove'}</button></div>`;q('ph').lastChild.textContent='Replace photo';q('tags').hidden=false;
  q('phx').onclick=()=>{if(st.file){st.file=null;if(st.url)URL.revokeObjectURL(st.url);st.url=null}else st.photoGone=true;q('phv').innerHTML='';q('ph').lastChild.textContent='Add target photo';q('tags').hidden=true}};
 if(fi){q('ph').onclick=()=>{fi.value='';fi.click()};
  fi.onchange=()=>{const f=fi.files[0];if(!f)return;st.file=f;if(st.url)URL.revokeObjectURL(st.url);st.url=URL.createObjectURL(f);showPh(st.url)};
  q('tags').onclick=e=>{const t=e.target.closest('[data-tag]');if(t)t.setAttribute('aria-pressed',t.getAttribute('aria-pressed')!=='true')};
  if(st.file){st.url=URL.createObjectURL(st.file);showPh(st.url)}else if(st.photoId){Store.photoURL(st.photoId).then(u=>{if(u&&!st.file&&!st.photoGone)showPh(u,'Unlink')}).catch(()=>{})}}
 const mic=q('mic');if(mic)mic.onclick=()=>listen(t=>{q('heard').textContent='Heard: “'+t+'”';const r=parseSpoken(t);const put=(k,v)=>{const e=q(k);if(e&&v){e.value=v;touched.add(k)}};put('hits',r.hits);put('grp',r.grp);put('dist',r.dist);put('rds',r.rds);put('avg',r.avg);if(r.best){if(q('list'))st.strs.push({t:+r.best});else put('best',r.best)}if(r.notes)put('notes',((q('notes').value?q('notes').value+' — ':'')+r.notes));draw()},mic);
 draw();
 return{st,draw,add(s){st.strs.push(s);draw()},
  values(){const v=k=>{const e=q(k);return e?e.value.trim():''};if(q('tin')&&q('tin').value.trim())add();
   return{best:v('best'),first:v('first'),avg:v('avg'),hits:v('hits').slice(0,20),grp:v('grp'),dist:v('dist'),rds:v('rds'),notes:v('notes').slice(0,300),
    strings:st.strs.map(s=>f2(s.t)).join(' '),shots:st.strs.some(s=>s.sp||s.first)?JSON.stringify(st.strs.map(s=>[s.first||null,...(s.sp||[])])):'',
    tags:$$('[data-tag][aria-pressed=true]',root).map(x=>x.dataset.tag).join(',')}},
  done(){if(st.url)URL.revokeObjectURL(st.url)}}}
// Rebuild strings from a saved entry (times + first shot and splits when the timer recorded them).
function strsOf(x){const ts=String(x.strings||'').split(/\s+/).filter(Boolean).map(Number).filter(v=>v>0);let sh=[];try{sh=JSON.parse(x.shots||'[]')}catch(e){}return ts.map((t,i)=>{const r=sh[i];return r?{t,first:r[0]||undefined,sp:r.length>1?r.slice(1):undefined}:{t}})}
// Save a result (new, or an edit when id is given), uploading a new target photo first and linking the two.
async function saveResult(base,R,id){const v=R.values();const x={...base,best:v.best,first:v.first,avg:v.avg,hits:v.hits,grp:v.grp,dist:v.dist,rds:v.rds,notes:v.notes,strings:v.strings,shots:v.shots};
 if(!id&&!x.best&&!x.hits&&!x.avg&&!x.notes&&!x.grp&&!x.strings&&!x.rds&&!R.st.file)return false;
 if(R.st.file)x.photo=await api.addPhoto(R.st.file,{d:x.d,drill:x.drill,dist:x.dist,rds:x.rds,grp:x.grp,notes:x.notes,tags:v.tags});
 else if(R.st.photoGone)x.photo='';else if(!id)x.photo='';
 else if(R.st.photoId&&v.tags!==undefined){const p=S.photos.find(p=>p.id===R.st.photoId);if(p&&(p.tags||'')!==v.tags&&Store.updPhoto)try{await Store.updPhoto(p.id,{tags:v.tags})}catch(e){}}
 if(id)await api.updLog(id,x);else await api.addLog(x);R.done();return true}
// Voice entry: push to talk, then pull numbers out of what was said.
let speechRec=null;
function listen(cb,btn){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){toast('Voice entry isn’t available in this browser');return}
 try{if(speechRec)speechRec.abort()}catch(e){}const r=new R();speechRec=r;r.lang='en-US';r.interimResults=false;r.maxAlternatives=1;const lab=btn&&btn.querySelector('span');const was=lab&&lab.textContent;if(btn){btn.classList.add('on');if(lab)lab.textContent='Listening…'}
 r.onresult=e=>cb(e.results[0][0].transcript);r.onerror=e=>{if(e.error!=='aborted')toast(e.error==='not-allowed'?'Allow speech recognition in your phone’s settings':'Didn’t catch that — try again')};r.onend=()=>{if(btn){btn.classList.remove('on');if(lab)lab.textContent=was}speechRec=null};try{r.start()}catch(e){toast('Voice entry couldn’t start')}}
const NUMW={zero:0,oh:0,one:1,two:2,to:2,too:2,three:3,four:4,for:4,five:5,six:6,seven:7,eight:8,ate:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100};
function wordsToNums(t){const w=t.toLowerCase().replace(/[,]/g,' ').replace(/(\d)\s*(?:inch(?:es)?|")/g,'$1 inch').split(/\s+/).filter(Boolean);const out=[];let i=0;
 const isN=x=>x in NUMW&&!['to','too','for','oh','ate'].includes(x)||/^\d+(\.\d+)?$/.test(x);
 while(i<w.length){let x=w[i];const ctxNum=(x in NUMW)&&(['to','too','for','oh','ate'].includes(x)?(i>0&&(w[i-1]==='point'||/^(hits?|group|time|split|was|is|of|out)$/.test(w[i-1]))&&!(x==='for'&&i+1<w.length&&!isN(w[i+1]))):true);
  if(/^\d+(\.\d+)?$/.test(x)||ctxNum||(x==='point'&&i+1<w.length&&(isN(w[i+1])||w[i+1] in NUMW))){let n=null,s='';
   if(x!=='point'){if(/^\d/.test(x)){n=+x}else{n=NUMW[x];if(n>=20&&n<100&&i+1<w.length&&NUMW[w[i+1]]>0&&NUMW[w[i+1]]<10){n+=NUMW[w[i+1]];i++}}i++}else n=0;
   if(w[i]==='point'){i++;while(i<w.length&&(/^\d$/.test(w[i])||(w[i] in NUMW&&NUMW[w[i]]<10))){s+=/^\d$/.test(w[i])?w[i]:NUMW[w[i]];i++}}
   else if(w[i]==='and'&&w[i+1]==='a'&&w[i+2]==='half'){s='5';i+=3}
   out.push(s?`${n}.${s}`:String(n))}else{out.push(x);i++}}
 return out.join(' ')}
function parseSpoken(t){const s=wordsToNums(t);const r={};let m;
 if(m=s.match(/(\d+)\s*(?:out of|of|for|\/)\s*(\d+)/))r.hits=`${m[1]}/${m[2]}`;else if(/\b(all|every)\b[\w\s]*\bhits?\b|\bclean\b/.test(s))r.hits='all';else if(m=s.match(/\bhits?\s*(\d+)/))r.hits=m[1];
 if(m=s.match(/(\d+(?:\.\d+)?)\s*inch(?:es)?\s*group/)||s.match(/group\s*(?:of|is|was|size)?\s*(\d+(?:\.\d+)?)(?![\d.])(?!\s*(?:yards?|yds?|rounds?))/)||s.match(/(\d+\.\d+)\s*group/))r.grp=m[1];
 if(m=s.match(/(\d+)\s*(?:yards?|yds?)\b/)||s.match(/distance\s*(\d+)/))r.dist=m[1];
 if(m=s.match(/splits?\s*(?:of|is|was|average)?\s*(\d*\.\d+|\d+)/))r.avg=m[1].startsWith('.')?'0'+m[1]:m[1];
 if(m=s.match(/(?:time|total|best)\s*(?:of|is|was)?\s*(\d+(?:\.\d+)?)/)||s.match(/(\d+\.\d+)\s*seconds?/))r.best=m[1];
 if(m=s.match(/(\d+)\s*rounds?/))r.rds=m[1];
 if(m=t.match(/\bnotes?\b[:\s]+(.+)$/i))r.notes=m[1].trim();else if(!Object.keys(r).length)r.notes=t.trim();
 return r}
