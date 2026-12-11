$('decBtn').onclick=()=>{const d=dec($('mIn').value);$('tOut').textContent=d||'—';showResult(d)};
$('sayD').onclick=()=>say($('tOut').textContent);
$('playM').onclick=()=>playMorse($('mIn').value.replace(/\s{2,}/g,' / '),{wpm:15,freq:600});
$('dwpm').oninput=()=>$('dwpmv').textContent=$('dwpm').value+' WPM';
$('sens').oninput=()=>$('sensv').textContent=$('sens').value;
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{const t=await decodeAudioFile(f,+$('dwpm').value,+$('sens').value,m=>$('fstatus').textContent=m);
  (($('fOut')||$('aOut')).textContent=t||'—');showResult(t);
  $('fstatus').textContent=t?'Done ('+fileInfo+').':'No Morse detected. Adjust sensitivity or speed and try again.'}
 catch(err){$('fstatus').textContent='Could not read that audio file.'}
 e.target.value=''};
