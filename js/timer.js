'use strict';
/* ================= TIMER (par + microphone shot timer) ================= */
let TMR=null,AC=null,MIC=null;
function ac(){AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}
function beep(f,dur,at){try{const c=ac();const o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=f;g.gain.value=.25;o.connect(g);g.connect(c.destination);const t=at||c.currentTime;o.start(t);o.stop(t+dur);return t}catch(e){return 0}}
function stopTimer(){if(TMR){clearTimeout(TMR.to);clearTimeout(TMR.end);clearTimeout(TMR.cap);cancelAnimationFrame(TMR.raf);if(MIC)MIC.node.port.postMessage({armed:false});TMR=null}}
const WORKLET=`class P extends AudioWorkletProcessor{constructor(){super();this.th=.5;this.ref=.07;this.last=-1;this.armed=false;this.pk=0;this.n=0;this.port.onmessage=e=>Object.assign(this,e.data)}process(inp){const ch=inp[0]&&inp[0][0];if(ch){for(let i=0;i<ch.length;i++){const v=Math.abs(ch[i]);if(v>this.pk)this.pk=v;if(this.armed&&v>=this.th){const t=currentTime+i/sampleRate;if(t-this.last>=this.ref){this.last=t;this.port.postMessage({shot:t})}}}}if(++this.n%12===0){this.port.postMessage({lvl:this.pk});this.pk=0}return true}}registerProcessor('shot-detect',P)`;
const AUDIO={echoCancellation:false,noiseSuppression:false,autoGainControl:false};
// One worklet per AudioContext; the mic can come from its own stream or share the live-mode camera stream.
async function micNode(stream){const c=ac();if(MIC&&(!stream||MIC.stream===stream))return MIC;if(MIC)releaseMic();
 if(!c.audioWorklet)throw new Error('This browser can’t use the microphone timer');let owned=false;
 if(!stream){if(!navigator.mediaDevices)throw new Error('This browser can’t use the microphone timer');stream=await navigator.mediaDevices.getUserMedia({audio:AUDIO});owned=true}
 if(!c._wk){const url=URL.createObjectURL(new Blob([WORKLET],{type:'text/javascript'}));try{await c.audioWorklet.addModule(url)}finally{URL.revokeObjectURL(url)}c._wk=1}
 const src=c.createMediaStreamSource(stream);const node=new AudioWorkletNode(c,'shot-detect');const g=c.createGain();g.gain.value=0;src.connect(node);node.connect(g);g.connect(c.destination);
 MIC={stream,node,src,owned};MIC.node.port.postMessage({th:thresh()});return MIC}
function releaseMic(){if(MIC){if(MIC.owned)MIC.stream.getTracks().forEach(t=>t.stop());try{MIC.node.disconnect();MIC.src.disconnect()}catch(e){}MIC=null}}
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
 function renderShots(final){const last=shots[shots.length-1];q('shots').innerHTML=shots.map((t,i)=>`<span><b>${i+1}</b> ${t.toFixed(2)}${i?` <em>${(t-shots[i-1]).toFixed(2)}</em>`:''}</span>`).join('');if(final){if(!shots.length){q('stat').textContent='No shots heard — raise sensitivity';q('disp').textContent='0.00';return}const sp=shots.slice(1).map((t,i)=>t-shots[i]);const avg=sp.length?sp.reduce((a,b)=>a+b,0)/sp.length:0;q('disp').textContent=last.toFixed(2);q('stat').textContent=`${shots.length} shot${shots.length>1?'s':''} · first ${shots[0].toFixed(2)}${sp.length?` · avg split ${avg.toFixed(2)}`:''}`;q('use').hidden=!opts.onUse;q('use').onclick=()=>opts.onUse({best:last.toFixed(2),avg:sp.length?avg.toFixed(2):'',shots:shots.length,times:[...shots]})}}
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
