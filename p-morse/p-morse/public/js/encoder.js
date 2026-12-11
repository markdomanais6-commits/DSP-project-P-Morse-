const wpm=()=>+$('wpm').value,freq=()=>+$('freq').value;
function update(){$('mOut').textContent=enc($('txt').value)||'—'}
$('txt').oninput=update;update();
$('wpm').oninput=$('freq').oninput=()=>{$('wpmv').textContent=wpm()+' WPM';$('freqv').textContent=freq()+' Hz'};
const opts=()=>({wpm:wpm(),freq:freq(),onOn:()=>$('lamp').classList.add('on'),onOff:()=>$('lamp').classList.remove('on')});
$('play').onclick=()=>{playMorse(enc($('txt').value),opts());store.bump('enc',[...$('txt').value.replace(/\s/g,'')].length)};
$('stop').onclick=()=>{stopMorse();$('lamp').classList.remove('on')};
$('dl').onclick=async()=>{const b=await makeWav(enc($('txt').value),wpm(),freq());const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='p-morse.wav';a.click()};
$('say').onclick=()=>say($('txt').value);
if($('cvE'))startWave($('cvE'),()=>isPlaying()?pa:null);
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null;
$('voice').onclick=()=>{
 if(!SR){$('vstatus').textContent='Voice recognition is not supported in this browser. Try Chrome, Edge or Safari.';return}
 if(rec){rec.stop();return}
 $('vstatus').textContent='Starting microphone… allow access if asked.';
 rec=new SR();rec.lang='en-US';rec.interimResults=true;rec.continuous=false;
 rec.onstart=()=>{$('voice').textContent='■ Listening…';$('vstatus').textContent='Say something, like "hello"'};
 rec.onresult=e=>{let s='';for(const r of e.results)s+=r[0].transcript;$('txt').value=s.replace(/[^\w\s.,?'-]/g,'');update();if(e.results[e.results.length-1].isFinal){$('vstatus').textContent='Heard: "'+s+'"';$('play').click()}};
 rec.onerror=e=>{const m={'not-allowed':'Microphone is blocked. Serve the site over http://localhost or https and allow the mic.','service-not-allowed':'Speech service is blocked here.','no-speech':'I did not hear anything. Try again.','audio-capture':'No microphone found.','network':'Speech recognition needs internet (not supported in Brave or Firefox).'};$('vstatus').textContent=m[e.error]||('Voice error: '+e.error)};
 rec.onend=()=>{rec=null;$('voice').textContent='🎤 Speak'};
 try{rec.start()}catch(e){rec=null;$('vstatus').textContent='Could not start voice input: '+e.message}
};
