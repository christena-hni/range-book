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
function resultHTML(o={}){const dry=!!o.dry;
 return`<div class="rs" data-r="root">
 <div class="rs-sec"><div class="rs-h"><b>Times</b><span class="mut sm">each string, in seconds</span></div>
  <div class="rs-list" data-r="list"></div>
  <div class="rs-add"><input data-r="tin" inputmode="decimal" placeholder="${o.live?'Add a time the timer missed':'Type times, e.g. 2.91 2.85 3.02'}" aria-label="Add string times"><button type="button" data-r="tadd">Add</button></div>
  <div class="rs-sum sm" data-r="sum"></div></div>
 <div class="rs-grid"><label>Best (s)<input data-r="best" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(o.best||'')}"></label><label>First shot (s)<input data-r="first" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(o.first||'')}"></label><label>Avg split (s)<input data-r="avg" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(o.avg||'')}"></label>
  <label>Hits<input data-r="hits" placeholder="9/10" value="${esc(o.hits||'')}"></label>${dry?'':`<label>Group (in)<input data-r="grp" type="number" step="0.1" min="0" inputmode="decimal" value="${esc(o.grp||'')}"></label><label>Distance (yd)<input data-r="dist" type="number" step="1" min="0" inputmode="numeric" value="${esc(o.dist||'')}"></label><label>Rounds<input data-r="rds" type="number" step="1" min="0" inputmode="numeric" value="${esc(o.rds||'')}"></label>`}
  <label class="w3">Notes<input data-r="notes" placeholder="What to fix next time" value="${esc(o.notes||'')}"></label></div>
 ${o.photo===false?'':`<div class="rs-sec rs-ph"><div class="rs-h"><b>Target photo</b><span class="mut sm">optional</span></div><div data-r="phv"></div><input type="file" accept="image/*" data-r="file" hidden><button type="button" class="rs-cam" data-r="ph"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg><span>Add target photo</span></button>
  <div data-r="tags" hidden><div class="sm mut" style="margin:8px 0 4px">Pattern you see — feeds Coach’s pick</div><div class="chips wrap">${Object.entries(PAT).map(([k,v])=>`<button type="button" data-tag="${k}" aria-pressed="false">${esc(v[0])}</button>`).join('')}</div></div></div>`}
 ${VOICE&&o.voice!==false?`<button type="button" class="rs-mic" data-r="mic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>Say it: “9 of 10, 2.5 inch group, 15 yards”</span></button><p class="sm" data-r="heard" aria-live="polite"></p>`:''}
 </div>`}
function mountResult(root,init={}){const q=k=>root.querySelector(`[data-r="${k}"]`);const st={strs:init.ref?init.strs:(init.strs||[]).map(s=>({...s})),file:null,url:null};const touched=new Set();
 ['best','first','avg'].forEach(k=>{const e=q(k);if(e){if(e.value)touched.add(k);e.addEventListener('input',()=>touched.add(k))}});
 function draw(){const L=q('list');L.innerHTML=st.strs.length?st.strs.map((s,i)=>`<span class="rs-s"><b>${i+1}</b><span>${f2(s.t)}<em>${s.first?`first ${f2(s.first)}`:''}${s.sp&&s.sp.length?` · splits ${s.sp.map(x=>x.toFixed(2).replace(/^0/,'')).join(' ')}`:''}</em></span><button type="button" data-rm="${i}" aria-label="Remove string ${i+1}">×</button></span>`).join(''):'<span class="mut sm">No strings yet.</span>';
  const s=strStats(st.strs);q('sum').innerHTML=s.n?`<b>${s.n}</b> string${s.n>1?'s':''} · best <b>${f2(s.best)}</b> · average ${f2(s.mean)}${s.first?` · first shot ${f2(s.first)}`:''}${s.avg?` · avg split ${f2(s.avg)}`:''}`:'';
  const set=(k,v)=>{const e=q(k);if(e&&!touched.has(k))e.value=v==null?'':f2(v)};set('best',s.best);set('first',s.first);set('avg',s.avg);if(init.onChange)init.onChange()}
 q('list').onclick=e=>{const b=e.target.closest('[data-rm]');if(!b)return;st.strs.splice(+b.dataset.rm,1);draw()};
 const add=()=>{const v=parseTimes(q('tin').value);if(!v.length){toast('Type a time like 2.85');return}st.strs.push(...v);q('tin').value='';draw()};
 q('tadd').onclick=add;q('tin').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add()}});
 const fi=q('file');if(fi){q('ph').onclick=()=>{fi.value='';fi.click()};
  fi.onchange=()=>{const f=fi.files[0];if(!f)return;st.file=f;if(st.url)URL.revokeObjectURL(st.url);st.url=URL.createObjectURL(f);q('phv').innerHTML=`<div class="rs-thumb"><img src="${st.url}" alt="Target photo"><button type="button" data-r="phx">Remove</button></div>`;q('ph').lastChild.textContent='Retake photo';q('tags').hidden=false;
   q('phx').onclick=()=>{st.file=null;URL.revokeObjectURL(st.url);st.url=null;q('phv').innerHTML='';q('ph').lastChild.textContent='Add target photo';q('tags').hidden=true}};
  q('tags').onclick=e=>{const t=e.target.closest('[data-tag]');if(t)t.setAttribute('aria-pressed',t.getAttribute('aria-pressed')!=='true')}}
 const mic=q('mic');if(mic)mic.onclick=()=>listen(t=>{q('heard').textContent='Heard: “'+t+'”';const r=parseSpoken(t);const put=(k,v)=>{const e=q(k);if(e&&v){e.value=v;touched.add(k)}};put('hits',r.hits);put('grp',r.grp);put('dist',r.dist);put('rds',r.rds);put('avg',r.avg);if(r.best){st.strs.push({t:+r.best});}if(r.notes)put('notes',((q('notes').value?q('notes').value+' — ':'')+r.notes));draw()},mic);
 draw();
 return{st,draw,add(s){st.strs.push(s);draw()},
  values(){const v=k=>{const e=q(k);return e?e.value.trim():''};if(q('tin').value.trim())add();
   return{best:v('best'),first:v('first'),avg:v('avg'),hits:v('hits').slice(0,20),grp:v('grp'),dist:v('dist'),rds:v('rds'),notes:v('notes').slice(0,300),
    strings:st.strs.map(s=>f2(s.t)).join(' '),shots:st.strs.some(s=>s.sp)?JSON.stringify(st.strs.map(s=>[s.first||null,...(s.sp||[])])):'',
    tags:$$('[data-tag][aria-pressed=true]',root).map(x=>x.dataset.tag).join(',')}},
  done(){if(st.url)URL.revokeObjectURL(st.url)}}}
// Save a result, uploading its target photo first and linking the two.
async function saveResult(base,R){const v=R.values();const x={...base,best:v.best,first:v.first,avg:v.avg,hits:v.hits,grp:v.grp,dist:v.dist,rds:v.rds,notes:v.notes,strings:v.strings,shots:v.shots,photo:''};
 if(!x.best&&!x.hits&&!x.avg&&!x.notes&&!x.grp&&!x.strings&&!R.st.file)return false;
 if(R.st.file){x.photo=await api.addPhoto(R.st.file,{d:x.d,drill:x.drill,dist:x.dist,rds:x.rds,grp:x.grp,notes:x.notes,tags:v.tags})}
 await api.addLog(x);R.done();return true}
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
