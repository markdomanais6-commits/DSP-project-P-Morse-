const dc=makeDecoder(()=>1.2/$('dwpm').value*1000,{sym:s=>$('sym').textContent=s,letter:(c,t)=>{$('sym').textContent='';$('aOut').textContent=t;showResult(t)},word:t=>{if($('auto').checked)say(t.trim().split(' ').pop())}});
let stream,actx,an,micOn=false,state=false,cand=0,candT=0;
startWave($('cv'),()=>micOn?an:null);
(function detect(){requestAnimationFrame(detect);if(!micOn)return;
 const f=new Uint8Array(an.frequencyBinCount);an.getByteFrequencyData(f);
 const bw=actx.sampleRate/an.fftSize,lo=Math.floor(300/bw),hi=Math.ceil(1500/bw);let p=0,pi=0,sum=0;
 for(let i=lo;i<hi;i++){sum+=f[i];if(f[i]>p){p=f[i];pi=i}}
 const on=p>255-$('sens').value*2.2&&p>(sum/(hi-lo))*3,now=performance.now();
 if(on)$('inLbl').textContent=Math.round(pi*bw)+' Hz';
 if(on!==state){if(cand!==(on?1:2)){cand=on?1:2;candT=now}else if(now-candT>15){state=on;dc.tone(state,candT);cand=0}}else cand=0})();
$('mic').onclick=async()=>{
 if(micOn){micOn=false;stream.getTracks().forEach(t=>t.stop());$('mic').textContent='Start listening';$('mic').classList.remove('rec');$('chipMic').className='chip';$('chipTxt').textContent='Mic off';$('status').textContent='Stopped.';return}
 try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
 catch(e){$('status').textContent='Microphone unavailable or blocked. Serve the site over http://localhost or https and allow the mic.';return}
 actx=new AudioContext();an=actx.createAnalyser();an.fftSize=2048;actx.createMediaStreamSource(stream).connect(an);
 micOn=true;state=false;dc.reset();$('mic').textContent='Stop listening';$('mic').classList.add('rec');$('chipMic').className='chip live';$('chipTxt').textContent='Mic live';$('status').textContent='Listening…';
};
$('clr').onclick=()=>{dc.reset();showResult('');$('aOut').textContent='Decoded text appears here…';$('sym').textContent=''};
$('sayL').onclick=()=>say($('aOut').textContent);
$('dwpm').oninput=()=>$('dwpmv').textContent=$('dwpm').value+' WPM';
$('sens').oninput=()=>$('sensv').textContent=$('sens').value;
if($('fileL')&&$('drop')){
 async function loadFile(f){
  if(!f)return;const pl=$('player');if(pl){pl.src=URL.createObjectURL(f);pl.classList.remove('hide')}
  try{const t=await decodeAudioFile(f,+$('dwpm').value,+$('sens').value,m=>$('status').textContent=m);
   dc.reset();$('aOut').textContent=t||'No Morse detected.';showResult(t);
   $('status').textContent=t?'Decoded '+f.name+' ('+fileInfo+').':'No Morse detected. Adjust sensitivity or speed and try again.'}
  catch(e){$('status').textContent='Could not read that audio file.'}
 }
 $('fileL').onchange=e=>{const f=e.target.files[0];e.target.value='';loadFile(f)};
 ['dragenter','dragover'].forEach(ev=>$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.add('over')}));
 ['dragleave','drop'].forEach(ev=>$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.remove('over')}));
 $('drop').addEventListener('drop',e=>loadFile(e.dataTransfer.files[0]));
}
