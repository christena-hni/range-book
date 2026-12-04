'use strict';
/* ================= RANGE TAB ================= */
const PREP=['Range rules checked: holster draws, PCCs and rapid fire allowed?','Optic on, brightness set; witness marks on the screws unchanged.','Phone charged; tripod or clip for video.'];
function packList(p){const out=[];const byFa={};
 for(const s of p.parts){const fa=s.pack.firearm;const rds=s.items.reduce((a,i)=>a+(+i.rds||0),0);byFa[fa]=byFa[fa]||{rds:0,en:s.en};byFa[fa].rds+=rds;if(grp(s.pack)==='core')byFa[fa].en=s.en}
 for(const [fa,v] of Object.entries(byFa)){const g=S.guns.find(x=>x.id===(v.en&&v.en.gun))||S.guns.find(x=>x.cat==='fire'&&x.type===fa);out.push(`${g?g.name:fa==='pcc'?'PCC':'Pistol'}${g&&g.cal?` · ${g.cal}`:''} — about ${Math.ceil(v.rds/50)*50} rounds`)}
 out.push('Magazines loaded (3–4 per gun)','Eye and ear protection — plugs under muffs indoors');
 const ids=new Set(p.parts.map(s=>s.pack.id));if(ids.has('pistol')||ids.has('onehand'))out.push('Holster and stiff belt');if(ids.has('malf'))out.push('Dummy rounds (have someone else load them)');if(ids.has('lowlight'))out.push('Handheld light, weapon light');if(ids.has('decide'))out.push('Decision targets');
 const tg=new Set();for(const s of p.parts){const t=s.pack.targets||{};for(const k of (s.kind==='std'?t.std:t[s.ph])||[])tg.add(k)}if(tg.size)out.push('Targets: '+[...tg].map(k=>TGT[k]?TGT[k].name:k).join(', '));
 out.push('Lead wipes, tourniquet, stapler or tape');return out}
function rRange(){const t=today();const p=nextRange(t);const el=$('#rgNext');
 if(!p){el.innerHTML=`<div class="card rcard"><div class="kick2">No range day on the calendar</div><h2>Free practice</h2><p class="mut sm" style="margin-top:0">Add a course with range days under Train, or just go live: the timer, camera and log work without a plan.</p><button class="pri big" data-live="free">Go live</button></div>`;$('#rgPrep').innerHTML='';return}
 const isT=p.key===ymd(t);const done=S.done[p.key]||[];const R=p.range;const n=R.items.length,dn=R.items.filter(i=>done.includes(i.k)).length;
 el.innerHTML=`<div class="card rcard"><div class="kick2">${isT?'Today':`${DAYN[p.date.getDay()]} · ${nice(p.key)}`}</div><h2>${esc(R.title)}</h2><p class="mut" style="margin:0 0 10px">${esc(R.meta)}${dn?` · ${dn}/${n} done`:''}</p>
 ${R.parts.map(s=>{const rd=s.items.reduce((a,i)=>a+(+i.rds||0),0);return`<div class="rpart"><div class="rp-h"><span class="pc">${esc(s.pack.short)}</span><b>${esc(s.name||s.title)}</b><span class="mut sm">${rd} rds</span></div><div class="items">${s.items.map(i=>it({...i,pack:null},done)).join('')}</div></div>`}).join('')}
 <div class="rtot"><span>Total</span><b>${R.rds} rounds</b></div>
 <button class="pri big lv-start" data-live="plan"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/></svg>Go live</button>
 <div class="row" style="margin-top:8px"><button data-rprint="1">Print this packet</button><button data-rphoto="1">Add target photo</button></div></div>`;
 const st=lsGet('rb-prep',{});const ck=st.k===p.key?st.c||[]:[];const list=[...packList(p),...PREP];
 $('#rgPrep').innerHTML=`<h3>Pack and check</h3>${list.map((x,i)=>`<label class="chk"><input type="checkbox" data-pp="${i}" ${ck.includes(i)?'checked':''}> ${esc(x)}</label>`).join('')}`;
 $('#rgPrep').onchange=()=>lsSet('rb-prep',{k:p.key,c:$$('[data-pp]:checked',$('#rgPrep')).map(x=>+x.dataset.pp)})}
$('#s-range').addEventListener('click',e=>{const c=e.target.closest('[data-k]');if(c){const p=nextRange(today());if(!p)return;const cur=[...(S.done[p.key]||[])];const k=c.dataset.k;api.setDone(p.key,cur.includes(k)?cur.filter(x=>x!==k):[...cur,k]);rRange();return}
 const o=e.target.closest('[data-open]');if(o){openDrill(o.dataset.open);return}
 const l=e.target.closest('[data-live]');if(l){openLive(l.dataset.live==='plan'?{plan:nextRange(today())}:{});return}
 const pr=e.target.closest('[data-rprint]');if(pr){const p=nextRange(today());if(p)save(`${p.range.title} ${p.key}`,rangePacket(p),'print');return}
 if(e.target.closest('[data-rphoto]')){pickPhoto({},null);return}
 const tl=e.target.closest('[data-tool]');if(tl)openTool(tl.dataset.tool)});
function openTool(k){if(k==='shot')openSheet('Shot timer',timerHTML(2.5,null,'mic'),b=>mountTimer(b.querySelector('.tmr')));
 else if(k==='par')openSheet('Par timer',timerHTML(2.0,null,'par'),b=>mountTimer(b.querySelector('.tmr')));
 else if(k==='call')openCall();else if(k==='mirror')openLive({mirror:true});else if(k==='live')openLive({})}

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

/* ================= LIVE MODE ================= */
const LV={items:[],i:0,key:null,stream:null,facing:lsGet('rb-face','environment'),run:null,shots:[],last:null,rec:null,chunks:[],recAt:null,mirror:false,mt:null,frames:[],panel:''};
const lvq=s=>$(s,$('#live'));
function pickMime(){if(!window.MediaRecorder||!MediaRecorder.isTypeSupported)return'';return['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))||''}
async function openLive(o={}){const plan=o.plan&&o.plan.range?o.plan:null;LV.items=plan?plan.range.items:[];LV.key=plan?plan.key:ymd(today());LV.kind=plan?plan.range.kind:'range';
 const done=S.done[LV.key]||[];const f=LV.items.findIndex(i=>!done.includes(i.k));LV.i=f<0?0:f;LV.mirror=!!o.mirror;LV.last=null;LV.panel='';
 LIVE_ON=true;$('#live').hidden=false;document.body.classList.add('lock');$('#live').classList.toggle('night',!!lsGet('rb-night',false));wake(true);renderLive();await liveMedia()}
async function liveMedia(){stopMedia();const camOn=lsGet('rb-cam',true)||LV.mirror;let st=null;
 if(!navigator.mediaDevices){lvq('#lvStat').textContent='This browser can’t use the microphone or camera';return}
 try{st=await navigator.mediaDevices.getUserMedia({audio:AUDIO,video:camOn?{facingMode:LV.facing,width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}:false})}
 catch(e){if(camOn){try{st=await navigator.mediaDevices.getUserMedia({audio:AUDIO});toast('Camera unavailable — timer only')}catch(e2){}}}
 if(!LIVE_ON){if(st)st.getTracks().forEach(t=>t.stop());return}
 if(!st){lvq('#lvStat').textContent='Microphone blocked — allow it in your phone’s settings';return}
 LV.stream=st;const v=lvq('#lvVid');const vt=st.getVideoTracks();v.srcObject=vt.length?new MediaStream(vt):null;v.classList.toggle('mir',LV.facing==='user');lvq('#lvStage').classList.toggle('off',!vt.length);
 try{v.play().catch(()=>{})}catch(e){}
 try{await micNode(st);MIC.node.port.onmessage=onMicMsg}catch(e){lvq('#lvStat').textContent=(e&&e.message)||'Microphone unavailable'}
 if(LV.mirror&&vt.length)startMirror();else stopMirror();renderLive()}
function stopMedia(){stopMirror();if(LV.rec&&LV.rec.state!=='inactive'){LV.rec.onstop=null;try{LV.rec.stop()}catch(e){}}LV.rec=null;releaseMic();if(LV.stream){LV.stream.getTracks().forEach(t=>t.stop());LV.stream=null}}
function closeLive(){cancelRun();stopMedia();LIVE_ON=false;$('#live').hidden=true;if($('#sheet').hidden)document.body.classList.remove('lock');wake(false);try{speechRec&&speechRec.abort()}catch(e){}rToday();rRange()}
function onMicMsg(e){const d=e.data;if(d.lvl!==undefined){const l=lvq('#lvLvl');if(l)l.style.width=Math.min(100,d.lvl*100)+'%'}if(d.shot!==undefined&&LV.run&&LV.run.tb&&d.shot>LV.run.tb+.18)onLiveShot(d.shot-LV.run.tb)}
const curItem=()=>LV.items[LV.i]||null;
function renderLive(){const n=LV.items.length,itm=curItem();const done=S.done[LV.key]||[];
 lvq('#lvPos').textContent=n?`${LV.i+1} / ${n}`:LV.mirror?'Mirror':'Free practice';
 lvq('#lvName').textContent=itm?itm.label:LV.mirror?'Video mirror':'Free practice';
 const cue=itm&&itm.id&&cueOf(itm.id);lvq('#lvSub').textContent=itm?[itm.pack&&itm.pack.short,+itm.rds?itm.rds+' rds':'',cue?'':(itm.id&&byId[itm.id]?byId[itm.id].std:'')].filter(Boolean).join(' · '):LV.mirror?'Your video, a few seconds late — draw, then watch it back.':'Shot timer + camera. Save any string to the log.';
 lvq('#lvCue').textContent=cue||'';lvq('#lvCue').hidden=!cue;
 lvq('#lvPrev').disabled=!n||LV.i===0;lvq('#lvNext').disabled=!n||LV.i>=n-1;
 const dn=itm&&done.includes(itm.k);const db=lvq('#lvDone');db.hidden=!itm;db.setAttribute('aria-pressed',!!dn);db.textContent=dn?'Done ✓':'Mark done';
 lvq('#lvCam').setAttribute('aria-pressed',!!lsGet('rb-cam',true));lvq('#lvMirB').setAttribute('aria-pressed',LV.mirror);lvq('#lvNight').setAttribute('aria-pressed',$('#live').classList.contains('night'));
 lvq('#lvSens').value=sens();lvq('#lvDelay').value=lsGet('rb-delay',3);lvq('#lvDelV').textContent=lsGet('rb-delay',3)+' s';lvq('#lvRnd').checked=lsGet('rb-rnd',true);lvq('#lvRec').checked=lsGet('rb-rec',true);
 lvq('#lvThm').style.left=(thresh()*100)+'%';
 const after=!!LV.last&&!LV.run;lvq('#lvAfter').hidden=!after;lvq('#lvRp').disabled=!(LV.last&&LV.last.clip);lvq('#lvRp').textContent=LV.last&&LV.last.saving?'Saving clip…':'Replay';
 lvq('#lvPanel').innerHTML=LV.panel}
function liveShots(sh){lvq('#lvShots').innerHTML=sh.map((t,i)=>`<span><b>${i+1}</b> ${t.toFixed(2)}${i?` <em>${(t-sh[i-1]).toFixed(2)}</em>`:''}</span>`).join('')}
async function goLive(){if(LV.run){if(LV.run.tb)finishRun();else cancelRun();return}
 const c=ac();beep(40,.01);if(!MIC){await liveMedia();if(!MIC)return}
 LV.shots=[];LV.last=null;LV.panel='';liveShots([]);lvq('#lvTime').textContent='0.00';lvq('#lvOv').textContent='';
 const vt=LV.stream&&LV.stream.getVideoTracks().length;
 if(vt&&lsGet('rb-rec',true)&&window.MediaRecorder&&!LV.mirror){try{const mt=pickMime();LV.chunks=[];const r=new MediaRecorder(LV.stream,mt?{mimeType:mt,videoBitsPerSecond:2500000}:{videoBitsPerSecond:2500000});r.ondataavailable=e=>{if(e.data&&e.data.size)LV.chunks.push(e.data)};LV.recAt=null;r.onstart=()=>{LV.recAt=ac().currentTime};r.start(250);LV.rec=r}catch(e){LV.rec=null}}
 const run={};LV.run=run;lvq('#lvStat').textContent='Stand by…';lvq('#lvGo').textContent='Stop';$('#live').classList.add('running');renderLive();
 const delay=lsGet('rb-rnd',true)?1500+Math.random()*2500:1200;
 run.to=setTimeout(()=>{if(LV.run!==run)return;const tb=c.currentTime+.05;run.tb=tb;beep(2600,.18,tb);lvq('#lvStat').textContent='GO';MIC.node.port.postMessage({armed:true,th:thresh()});run.end=setTimeout(finishRun,8000);run.cap=setTimeout(finishRun,30000);
  const f=()=>{if(LV.run!==run)return;const e=Math.max(0,c.currentTime-tb);const s=e.toFixed(2);lvq('#lvTime').textContent=s;lvq('#lvOv').textContent=s;run.raf=requestAnimationFrame(f)};run.raf=requestAnimationFrame(f)},delay)}
function onLiveShot(t){const run=LV.run;if(!run)return;LV.shots.push(t);clearTimeout(run.end);run.end=setTimeout(finishRun,4000);liveShots(LV.shots)}
function clearRun(run){clearTimeout(run.to);clearTimeout(run.end);clearTimeout(run.cap);cancelAnimationFrame(run.raf);if(MIC)MIC.node.port.postMessage({armed:false})}
function cancelRun(){const run=LV.run;if(!run)return;clearRun(run);LV.run=null;if(LV.rec&&LV.rec.state!=='inactive'){LV.rec.onstop=null;try{LV.rec.stop()}catch(e){}}LV.rec=null;const g=lvq('#lvGo');if(g){g.textContent='Start';lvq('#lvStat').textContent='Stopped';$('#live').classList.remove('running')}}
function finishRun(){const run=LV.run;if(!run)return;clearRun(run);LV.run=null;$('#live').classList.remove('running');const sh=[...LV.shots];const itm=curItem();
 const sp=sh.slice(1).map((t,i)=>t-sh[i]);const avg=sp.length?sp.reduce((a,b)=>a+b,0)/sp.length:0;
 LV.last={shots:sh,best:sh.length?sh[sh.length-1].toFixed(2):'',avg:sp.length?avg.toFixed(2):'',first:sh.length?sh[0].toFixed(2):'',item:itm,clip:null,saving:!!LV.rec};
 lvq('#lvGo').textContent='Again';lvq('#lvTime').textContent=sh.length?LV.last.best:'0.00';lvq('#lvOv').textContent=sh.length?LV.last.best:'';
 lvq('#lvStat').textContent=sh.length?`${sh.length} shot${sh.length>1?'s':''} · first ${LV.last.first}${sp.length?` · avg split ${LV.last.avg}`:''}`:'No shots heard — raise sensitivity in Settings below';
 const rec=LV.rec;LV.rec=null;const mine=LV.last;
 if(rec){const recAt=LV.recAt;const stopAt=()=>{rec.onstop=async()=>{try{const type=(rec.mimeType||(LV.chunks[0]&&LV.chunks[0].type)||'video/webm').split(';')[0];const blob=new Blob(LV.chunks,{type});LV.chunks=[];const meta={d:ymd(today()),drill:itm&&itm.id||'',label:itm?itm.label:'Free practice',tb:recAt!=null?Math.max(0,run.tb-recAt):0,shots:sh.map(x=>+x.toFixed(3))};const id=await Store.addClip(blob,meta);mine.clip={...meta,id};}catch(e){toast('Couldn’t keep the video clip')}mine.saving=false;if(LV.last===mine&&LIVE_ON)renderLive()};try{rec.stop()}catch(e){mine.saving=false}};
  if(sh.length){const ac0=ac().currentTime,want=run.tb+sh[sh.length-1]+.8;setTimeout(stopAt,Math.max(0,(want-ac0)*1000))}else stopAt()}
 renderLive()}
function saveForm(){const L=LV.last,itm=L.item;return`<form class="lv-form" id="lvF"><div class="lv-row"><label>Time (s)<input id="lfB" type="number" step="0.01" inputmode="decimal" value="${esc(L.best)}"></label><label>Avg split<input id="lfA" type="number" step="0.01" inputmode="decimal" value="${esc(L.avg)}"></label><label>Rounds<input id="lfR" type="number" inputmode="numeric" value="${L.shots.length||esc(itm&&+itm.rds?itm.rds:'')}"></label></div><div class="lv-row"><label>Hits<input id="lfH" placeholder="9/10"></label><label>Group (in)<input id="lfG" type="number" step="0.1" inputmode="decimal"></label><label>Distance (yd)<input id="lfD" type="number" inputmode="numeric"></label></div><label>Notes<input id="lfN" placeholder="What to fix next time"></label><div class="lv-row2"><button type="button" class="lv-mic" id="lfV"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>Say it</button><button class="pri" type="submit">Save to log</button></div><p class="sm" id="lfT" aria-live="polite"></p></form>`}
function bindSave(){const f=lvq('#lvF');if(!f)return;const v=k=>(lvq(k).value||'').trim();
 lvq('#lfV').onclick=()=>listen(t=>{lvq('#lfT').textContent='Heard: “'+t+'”';const r=parseSpoken(t);if(r.hits)lvq('#lfH').value=r.hits;if(r.grp)lvq('#lfG').value=r.grp;if(r.dist)lvq('#lfD').value=r.dist;if(r.best)lvq('#lfB').value=r.best;if(r.avg)lvq('#lfA').value=r.avg;if(r.rds)lvq('#lfR').value=r.rds;if(r.notes)lvq('#lfN').value=r.notes},lvq('#lfV'));
 f.onsubmit=async e=>{e.preventDefault();const itm=LV.last.item;const p=itm&&itm.pack;const en=p&&enrolled().find(x=>x.pack===p);const core=p&&enrolled().find(x=>grp(x.pack)==='core'&&x.pack.firearm===p.firearm);
  const x={d:ymd(today()),type:LV.kind==='std'?'Standards Day':'Range',pack:p?p.id:'',drill:itm&&itm.id||'other',gun:(en&&en.gun)||(core&&core.gun)||defaultGun(p?p.firearm:'pistol'),dist:v('#lfD'),rds:v('#lfR'),best:v('#lfB'),avg:v('#lfA'),hits:v('#lfH').slice(0,20),grp:v('#lfG'),notes:((itm&&!itm.id?itm.label+(v('#lfN')?' — ':''):'')+v('#lfN')).slice(0,300)};
  try{await api.addLog(x);toast('Saved to the log');LV.panel='';LV.last.saved=true;renderLive()}catch(err){toast('Couldn’t save — try again')}}}
// Voice entry: push to talk, then pull numbers out of what was said.
let speechRec=null;
function listen(cb,btn){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){toast('Voice entry isn’t available in this browser');return}
 try{if(speechRec)speechRec.abort()}catch(e){}const r=new R();speechRec=r;r.lang='en-US';r.interimResults=false;r.maxAlternatives=1;if(btn){btn.classList.add('on');btn.lastChild.textContent='Listening…'}
 r.onresult=e=>{const t=e.results[0][0].transcript;cb(t)};r.onerror=e=>{if(e.error!=='aborted')toast(e.error==='not-allowed'?'Allow speech recognition in Settings':'Didn’t catch that — try again')};r.onend=()=>{if(btn){btn.classList.remove('on');btn.lastChild.textContent='Say it'}speechRec=null};try{r.start()}catch(e){toast('Voice entry couldn’t start')}}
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
/* ---------- replay with shot marks ---------- */
const replayHTML=c=>`<div class="rp"><div class="rp-v"><video playsinline preload="auto"></video><div class="rp-t">—</div><div class="rp-s"></div></div><div class="rp-bar" role="slider" aria-label="Scrub" tabindex="0"><div class="rp-win"></div><i class="rp-head"></i></div><div class="rp-c"><button data-rp="play" class="pri">▶ Play</button><button data-rp="back" aria-label="Back one frame">−1f</button><button data-rp="fwd" aria-label="Forward one frame">+1f</button></div><div class="seg3 rp-rate" role="group" aria-label="Speed">${[[1,'1×'],[.5,'½×'],[.25,'¼×']].map(([v,l])=>`<button data-rate="${v}" aria-pressed="${v===.5}">${l}</button>`).join('')}</div><p class="sm mut rp-n">${c.shots&&c.shots.length?`Beep, then ${c.shots.length} shot${c.shots.length>1?'s':''}. Tap a mark to jump to it. The time shows seconds after the beep.`:'No shots were heard on this string.'}</p></div>`;
async function mountReplay(root,c){const v=root.querySelector('video'),bar=root.querySelector('.rp-bar'),head=root.querySelector('.rp-head'),tt=root.querySelector('.rp-t'),ts=root.querySelector('.rp-s');let raf=0,rate=.5;
 const u=await Store.clipURL(c.id);if(!u){root.innerHTML='<div class="empty">This clip isn’t on this device.</div>';return}
 v.src=u;await new Promise(r=>{v.onloadedmetadata=r;setTimeout(r,3000)});
 if(!isFinite(v.duration)){await new Promise(r=>{v.ondurationchange=()=>{if(isFinite(v.duration))r()};v.currentTime=1e7;setTimeout(r,2000)})}
 const D=isFinite(v.duration)&&v.duration>0?v.duration:(c.tb+(c.shots&&c.shots.length?c.shots[c.shots.length-1]:4)+1);const tb=+c.tb||0;const last=c.shots&&c.shots.length?tb+c.shots[c.shots.length-1]:tb+3;
 const w0=Math.max(0,tb-.5),w1=Math.min(D,last+.8);const pct=t=>Math.max(0,Math.min(100,t/D*100));
 root.querySelector('.rp-win').style.cssText=`left:${pct(w0)}%;width:${pct(w1)-pct(w0)}%`;
 bar.insertAdjacentHTML('beforeend',`<button class="mk beep" style="left:${pct(tb)}%" data-t="${tb}" aria-label="Beep"></button>`+(c.shots||[]).map((s,i)=>`<button class="mk" style="left:${pct(tb+s)}%" data-t="${tb+s}" aria-label="Shot ${i+1} at ${s.toFixed(2)} seconds"><span>${i+1}</span></button>`).join(''));
 const show=()=>{const t=v.currentTime;head.style.left=pct(t)+'%';const e=t-tb;tt.textContent=e<0?'—':e.toFixed(2);let k=-1;(c.shots||[]).forEach((s,i)=>{if(e>=s-.02)k=i});ts.textContent=k>=0?`shot ${k+1}${k?` · split ${(c.shots[k]-c.shots[k-1]).toFixed(2)}`:''}`:''};
 const loop=()=>{show();if(!v.paused&&v.currentTime>=w1){v.currentTime=w0}raf=requestAnimationFrame(loop)};
 v.currentTime=w0;v.playbackRate=rate;show();
 root.querySelector('[data-rp=play]').onclick=e=>{if(v.paused){if(v.currentTime>=w1||v.currentTime<w0)v.currentTime=w0;v.playbackRate=rate;v.play().catch(()=>{});e.target.textContent='❚❚ Pause';cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}else{v.pause();e.target.textContent='▶ Play'}};
 v.onpause=()=>{root.querySelector('[data-rp=play]').textContent='▶ Play';show()};
 root.querySelector('[data-rp=back]').onclick=()=>{v.pause();v.currentTime=Math.max(0,v.currentTime-1/30);show()};root.querySelector('[data-rp=fwd]').onclick=()=>{v.pause();v.currentTime=Math.min(D,v.currentTime+1/30);show()};
 $$('[data-rate]',root).forEach(b=>b.onclick=()=>{rate=+b.dataset.rate;v.playbackRate=rate;$$('[data-rate]',root).forEach(x=>x.setAttribute('aria-pressed',x===b))});
 bar.onclick=e=>{const m=e.target.closest('.mk');v.pause();if(m){v.currentTime=Math.max(0,+m.dataset.t-.25)}else{const r=bar.getBoundingClientRect();v.currentTime=(e.clientX-r.left)/r.width*D}show()};
 const obs=new MutationObserver(()=>{if(!root.isConnected){cancelAnimationFrame(raf);try{v.pause();v.removeAttribute('src');v.load()}catch(e){}obs.disconnect()}});obs.observe(document.body,{childList:true,subtree:true})}
/* ---------- delayed mirror ---------- */
function startMirror(){stopMirror();const v=lvq('#lvVid'),cv=lvq('#lvMir');cv.hidden=false;cv.classList.toggle('mir',LV.facing==='user');const pool=[];let w=320,h=180;
 const fit=()=>{if(v.videoWidth){w=320;h=Math.round(320*v.videoHeight/v.videoWidth);if(cv.width!==w){cv.width=w;cv.height=h}}};
 LV.mt=setInterval(()=>{if(!v.videoWidth)return;fit();const now=performance.now(),del=(+lsGet('rb-delay',3))*1000;let fr=pool.length>=del/100+3?pool.shift():null;if(!fr){fr={c:document.createElement('canvas')}}if(fr.c.width!==w){fr.c.width=w;fr.c.height=h}fr.c.getContext('2d').drawImage(v,0,0,w,h);fr.t=now;pool.push(fr);while(pool.length>2&&pool[1].t<=now-del)pool.shift();const show=pool[0];const x=cv.getContext('2d');if(show.t<=now-del+150){x.drawImage(show.c,0,0)}else{x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='16px sans-serif';x.fillText('Buffering '+Math.ceil((show.t-(now-del))/1000)+' s…',12,28)}},100);LV.frames=pool}
function stopMirror(){clearInterval(LV.mt);LV.mt=null;LV.frames=[];const cv=$('#lvMir');if(cv)cv.hidden=true}
/* ---------- live controls ---------- */
$('#live').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!$('#live').contains(b))return;const id=b.id;
 if(id==='lvX')closeLive();
 else if(id==='lvGo')goLive();
 else if(id==='lvPrev'||id==='lvNext'){if(LV.run)cancelRun();LV.i=Math.max(0,Math.min(LV.items.length-1,LV.i+(id==='lvNext'?1:-1)));LV.last=null;LV.panel='';liveShots([]);lvq('#lvTime').textContent='0.00';lvq('#lvOv').textContent='';lvq('#lvStat').textContent='Ready';lvq('#lvGo').textContent='Start';renderLive()}
 else if(id==='lvDone'){const itm=curItem();if(!itm)return;const cur=[...(S.done[LV.key]||[])];const on=cur.includes(itm.k);api.setDone(LV.key,on?cur.filter(x=>x!==itm.k):[...cur,itm.k]);if(!on&&LV.i<LV.items.length-1){LV.i++;LV.last=null;LV.panel='';liveShots([]);lvq('#lvTime').textContent='0.00';lvq('#lvOv').textContent='';lvq('#lvStat').textContent='Ready';lvq('#lvGo').textContent='Start'}renderLive()}
 else if(id==='lvCam'){LV.panel='';lsSet('rb-cam',!lsGet('rb-cam',true));if(!lsGet('rb-cam',true))LV.mirror=false;await liveMedia()}
 else if(id==='lvFlip'){LV.panel='';LV.facing=LV.facing==='user'?'environment':'user';lsSet('rb-face',LV.facing);await liveMedia()}
 else if(id==='lvMirB'){LV.panel='';LV.mirror=!LV.mirror;if(LV.mirror)lsSet('rb-cam',true);await liveMedia()}
 else if(id==='lvNight'){$('#live').classList.toggle('night');lsSet('rb-night',$('#live').classList.contains('night'));renderLive()}
 else if(id==='lvSave'){LV.panel=LV.panel.startsWith('<form')?'':saveForm();renderLive();bindSave()}
 else if(id==='lvRp'){if(!LV.last||!LV.last.clip)return;LV.panel=replayHTML(LV.last.clip);renderLive();mountReplay(lvq('#lvPanel .rp'),LV.last.clip)}
 else if(id==='lvInfo'){const itm=curItem();if(itm&&itm.id&&byId[itm.id]){LV.panel=LV.panel.startsWith('<div class="sec"')?'':drillBody(byId[itm.id]);renderLive()}}});
$('#live').addEventListener('input',e=>{const t=e.target;if(t.id==='lvSens'){lsSet('rb-sens',+t.value);if(MIC)MIC.node.port.postMessage({th:thresh()});lvq('#lvThm').style.left=(thresh()*100)+'%'}if(t.id==='lvDelay'){lsSet('rb-delay',+t.value);lvq('#lvDelV').textContent=t.value+' s'}});
$('#live').addEventListener('change',e=>{const t=e.target;if(t.id==='lvRnd')lsSet('rb-rnd',t.checked);if(t.id==='lvRec')lsSet('rb-rec',t.checked)});
document.addEventListener('keydown',e=>{if(!LIVE_ON)return;if(e.key==='Escape')closeLive();else if(e.key===' '&&!/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||''))){e.preventDefault();goLive()}});
