const M={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.','.':'.-.-.-',',':'--..--','?':'..--..'};
const R={};for(const k in M)R[M[k]]=k;
const $=id=>document.getElementById(id);
const enc=t=>t.toUpperCase().split(/\s+/).filter(Boolean).map(w=>[...w].map(c=>M[c]).filter(Boolean).join(' ')).join(' / ');
const dec=m=>m.trim().split(/\s*\/\s*|\s{3,}/).map(w=>w.split(/\s+/).map(c=>R[c]||(c?'?':'')).join('')).join(' ');
const store={get(k){try{return+localStorage.getItem('pm-'+k)||0}catch(e){return 0}},bump(k,n=1){try{localStorage.setItem('pm-'+k,this.get(k)+n)}catch(e){}}};
// theme
function setTheme(t){document.documentElement.dataset.theme=t;if($('themeIc')){$('themeIc').textContent=t=='light'?'☾':'☀';$('themeTx').textContent=t=='light'?'Dark mode':'Light mode'}try{localStorage.setItem('pm-theme',t)}catch(e){}}
(function(){let s=null;try{s=localStorage.getItem('pm-theme')}catch(e){}setTheme(s==='light'?'light':'dark');const b=$('theme');if(b)b.onclick=()=>setTheme(document.documentElement.dataset.theme==='light'?'dark':'light')})();
// audio engine
let AC,pa,cur=null,tms=[];
function schedule(m,ctx,dest,t0,f,u){
 let t=t0,cl='',ls=0;const g=ctx.createGain();g.gain.value=0;g.connect(dest);
 const o=ctx.createOscillator();o.frequency.value=f;o.connect(g);o.start(t0);const ev=[],lt=[];
 const endL=()=>{if(cl){lt.push([ls,t-u,R[cl]]);cl=''}};
 for(const ch of m){
  if(ch=='.'||ch=='-'){const d=(ch=='.'?1:3)*u;g.gain.setTargetAtTime(.6,t,.003);g.gain.setTargetAtTime(0,t+d,.003);ev.push([t,d,ch]);if(!cl)ls=t;cl+=ch;t+=d+u}
  else{endL();t+=2*u}
 }
 endL();o.stop(t+.1);return{ev,lt,end:t,o}
}
function nowText(s){const e=$('nowText');if(e)e.textContent=s}
function nowPlaying(l){
 document.querySelectorAll('.chart div.on').forEach(e=>e.classList.remove('on'));
 const nl=$('nowLetter'),nc=$('nowCode');
 if(l){const e=document.querySelector('.chart div[data-k="'+l+'"]');if(e)e.classList.add('on');if(nl){nl.textContent=l;nl.classList.add('on')}if(nc)nc.textContent=M[l]||''}
 else{if(nl)nl.classList.remove('on');if(nc)nc.textContent=''}
}
async function playMorse(morse,o={}){
 stopMorse();nowText('');AC=AC||new (window.AudioContext||window.webkitAudioContext)();await AC.resume();
 if(!pa){pa=AC.createAnalyser();pa.fftSize=1024;pa.connect(AC.destination)}
 const s=schedule(morse,AC,pa,AC.currentTime+.05,o.freq||600,1.2/(o.wpm||15));cur=s;const now=AC.currentTime;
 s.ev.forEach(([t,d,c])=>{tms.push(setTimeout(()=>o.onOn&&o.onOn(c),(t-now)*1000));tms.push(setTimeout(()=>o.onOff&&o.onOff(),(t+d-now)*1000))});

 const uu=1.2/(o.wpm||15);let shown='',prev=null;
 s.lt.forEach(([a,b,l])=>{
  if(prev!==null&&a-prev>4*uu)shown+=' ';prev=b;const txt=shown+=l;
  tms.push(setTimeout(()=>{nowPlaying(l);nowText(txt);o.onLetter&&o.onLetter(l)},(a-now)*1000));
  tms.push(setTimeout(()=>nowPlaying(null),(b-now)*1000+40));
 });
 tms.push(setTimeout(()=>nowPlaying(null),(s.end-now)*1000));
 store.bump('plays');
}
function stopMorse(){if(cur){try{cur.o.stop()}catch(e){}cur=null}tms.forEach(clearTimeout);tms=[];nowPlaying(null)}
const isPlaying=()=>!!(cur&&AC&&AC.currentTime<cur.end);
async function makeWav(m,wpm,freq){
 const u=1.2/wpm,sr=22050,oc=new OfflineAudioContext(1,Math.ceil((m.length*4*u+1)*sr),sr);
 schedule(m,oc,oc.destination,.1,freq,u);
 const d=(await oc.startRendering()).getChannelData(0),w=new DataView(new ArrayBuffer(44+d.length*2));
 const S=(o,s)=>[...s].forEach((c,i)=>w.setUint8(o+i,c.charCodeAt(0)));
 S(0,'RIFF');w.setUint32(4,36+d.length*2,true);S(8,'WAVEfmt ');w.setUint32(16,16,true);w.setUint16(20,1,true);w.setUint16(22,1,true);w.setUint32(24,sr,true);w.setUint32(28,sr*2,true);w.setUint16(32,2,true);w.setUint16(34,16,true);S(36,'data');w.setUint32(40,d.length*2,true);
 d.forEach((v,i)=>w.setInt16(44+i*2,Math.max(-1,Math.min(1,v))*32767,true));
 return new Blob([w],{type:'audio/wav'});
}
function say(t){t=(t||'').trim();if(!t||t=='—'||t.indexOf('Decoded text')==0)return;if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';speechSynthesis.speak(u)}
// waveform
function startWave(cv,src){
 const cx=cv.getContext('2d');
 (function loop(){requestAnimationFrame(loop);
  const W=cv.width,H=cv.height;cx.clearRect(0,0,W,H);const a=src();let d=null;
  if(a){d=new Uint8Array(a.fftSize);a.getByteTimeDomainData(d)}
  cx.strokeStyle='rgba(34,211,197,.15)';cx.beginPath();cx.moveTo(0,H/2);cx.lineTo(W,H/2);cx.stroke();
  const gr=cx.createLinearGradient(0,0,W,0);gr.addColorStop(0,'#22d3c5');gr.addColorStop(1,'#a855f7');
  cx.strokeStyle=gr;cx.lineWidth=2;cx.shadowColor='#22d3c5';cx.shadowBlur=8;cx.beginPath();
  for(let i=0;i<W;i+=3){const k=d?d[Math.floor(i/W*d.length)]:128+Math.sin(i/40+performance.now()/600)*4;const y=H/2+(k-128)/128*H*(d?1.3:.5);i?cx.lineTo(i,y):cx.moveTo(i,y)}
  cx.stroke();cx.shadowBlur=0})();
}
// decoder core
function makeDecoder(unitMs,cb){
 const D={on:false,t:0,letter:'',text:'',timer:null};
 const flush=()=>{if(D.letter){const c=R[D.letter]||'?';D.text+=c;D.letter='';store.bump('dec');cb.letter&&cb.letter(c,D.text)}};
 return{D,flush,
  tone(on,now){clearTimeout(D.timer);const u=unitMs();
   if(on){const gap=now-D.t;if(D.t&&!D.on){if(gap>5*u){flush();D.text+=' ';cb.word&&cb.word(D.text)}else if(gap>2*u)flush()}}
   else{D.letter+=(now-D.t)<2*u?'.':'-';cb.sym&&cb.sym(D.letter);D.timer=setTimeout(flush,3*u)}
   D.on=on;D.t=now},
  reset(){clearTimeout(D.timer);D.on=false;D.t=0;D.letter='';D.text=''}};
}
// decoded result: Morse, words, pronunciation of every word
const ARPA={AA:'ɑ',AE:'æ',AH:'ʌ',AO:'ɔ',AW:'aʊ',AY:'aɪ',B:'b',CH:'tʃ',D:'d',DH:'ð',EH:'ɛ',ER:'ɝ',EY:'eɪ',F:'f',G:'ɡ',HH:'h',IH:'ɪ',IY:'i',JH:'dʒ',K:'k',L:'l',M:'m',N:'n',NG:'ŋ',OW:'oʊ',OY:'ɔɪ',P:'p',R:'ɹ',S:'s',SH:'ʃ',T:'t',TH:'θ',UH:'ʊ',UW:'u',V:'v',W:'w',Y:'j',Z:'z',ZH:'ʒ'};
function arpaToIpa(s){return '/'+s.trim().split(/\s+/).map(p=>{const m=p.match(/^([A-Z]+)(\d)?$/);if(!m)return '';let x=ARPA[m[1]]||'';if(m[1]=='AH'&&m[2]=='0')x='ə';if(m[1]=='ER'&&m[2]=='0')x='ɚ';return (m[2]=='1'?'ˈ':m[2]=='2'?'ˌ':'')+x}).join('')+'/'}
const LN={A:'ay',B:'bee',C:'see',D:'dee',E:'ee',F:'eff',G:'jee',H:'aitch',I:'eye',J:'jay',K:'kay',L:'el',M:'em',N:'en',O:'oh',P:'pee',Q:'cue',R:'ar',S:'ess',T:'tee',U:'you',V:'vee',W:'double-you',X:'ex',Y:'why',Z:'zee',0:'zero',1:'one',2:'two',3:'three',4:'four',5:'five',6:'six',7:'seven',8:'eight',9:'nine'};
const pCache={};let pTimer=null,pTok=0,curText='';
async function ipaOf(w){const k=w.toLowerCase().replace(/[^a-z']/g,'');if(k.length<2)return '';if(k in pCache)return pCache[k];let p='';if(!navigator.onLine)return '';
 try{const r=await fetch('https://api.dictionaryapi.dev/v2/entries/en/'+encodeURIComponent(k));if(r.ok){const j=await r.json();for(const e of j){p=e.phonetic||((e.phonetics||[]).find(x=>x.text)||{}).text||'';if(p)break}}}catch(e){}
 if(!p)try{const r=await fetch('https://api.datamuse.com/words?max=1&md=r&sp='+encodeURIComponent(k));const j=await r.json();const tg=(j[0]&&j[0].word===k&&j[0].tags||[]).find(x=>x.indexOf('pron:')==0);if(tg)p=arpaToIpa(tg.slice(5))}catch(e){}
 if(p)pCache[k]=p;return p}
const spellOut=w=>[...w.toUpperCase()].map(c=>LN[c]).filter(Boolean).join(' · ');
function showResult(text){
 if(!$('rMorse'))return;text=(text||'').trim();curText=text;
 const words=text.split(/\s+/).filter(Boolean);
 $('rMorse').textContent=enc(text)||'—';$('rWord').textContent=text||'—';$('rText').textContent=words.length>1?words.length+' words':'';
 const box=$('rIPA');box.innerHTML='';clearTimeout(pTimer);const tok=++pTok;
 if(!words.length){box.textContent='—';return}
 const rows=words.map(w=>{const r=document.createElement('div');r.className='pr';const b=document.createElement('b'),i=document.createElement('i'),s=document.createElement('button');
  b.textContent=w;i.textContent='looking up…';s.className='btn';s.type='button';s.textContent='🔊';s.onclick=()=>say(w);r.append(b,i,s);box.appendChild(r);return i});
 pTimer=setTimeout(async()=>{for(let n=0;n<words.length;n++){const p=await ipaOf(words[n]);if(tok!==pTok)return;rows[n].textContent=p||('say it as: '+(spellOut(words[n])||'—'))}},500);
}
if($('rSay'))$('rSay').onclick=()=>say(curText);
// decode an audio file: finds the tone, cleans the signal, estimates the speed, decodes
let fileInfo='';
function goertzel(d,s,n,k2){let a=0,b=0;for(let i=0;i<n;i++){const x=d[s+i]+k2*a-b;b=a;a=x}return a*a+b*b-k2*a*b}
function decodeSamples(d,sr,wpm,sens){
 // 1. dominant tone, from the loudest frames
 const F=4096,fr=[];for(let s=0;s+F<=d.length;s+=F){let e=0;for(let i=0;i<F;i+=2)e+=d[s+i]*d[s+i];fr.push([e,s])}
 fr.sort((a,b)=>b[0]-a[0]);const top=fr.slice(0,12);let bf=600,bp=-1;
 for(let f=300;f<=1500;f+=10){const k2=2*Math.cos(2*Math.PI*f/sr);let p=0;for(const [,s] of top)p+=goertzel(d,s,F,k2);if(p>bp){bp=p;bf=f}}
 // 2. envelope at that tone
 const win=Math.round(sr*.008),hop=Math.round(sr*.003),k2=2*Math.cos(2*Math.PI*bf/sr),mag=[];
 for(let s=0;s+win<=d.length;s+=hop)mag.push(Math.sqrt(Math.max(0,goertzel(d,s,win,k2)))/win);
 const sm=mag.map((v,i)=>{const a=[mag[i-1]??v,v,mag[i+1]??v].sort((x,y)=>x-y);return a[1]});
 const sorted=[...sm].sort((a,b)=>a-b),p95=sorted[Math.floor(sorted.length*.95)]||0;
 const thr=p95*(0.7-sens*0.006);
 // 3. runs, glitches removed (under 15 ms)
 const ms=hop/sr*1000;let runs=[];
 sm.forEach(v=>{const on=v>thr;if(runs.length&&runs[runs.length-1][0]===on)runs[runs.length-1][1]+=ms;else runs.push([on,ms])});
 for(let ch=true;ch;){ch=false;for(let i=1;i<runs.length-1;i++)if(runs[i][1]<15){runs[i-1][1]+=runs[i][1]+runs[i+1][1];runs.splice(i,2);ch=true;break}}
 while(runs.length&&!runs[0][0])runs.shift();while(runs.length&&!runs[runs.length-1][0])runs.pop();
 const ons=runs.filter(r=>r[0]).map(r=>r[1]).sort((a,b)=>a-b);if(!ons.length)return '';
 // 4. unit length: two clusters (dot, dash) or fall back to the speed slider
 let unit=1200/wpm;const lo=ons[0],hi=ons[ons.length-1];
 if(hi/lo>=2){let c1=lo,c2=hi;const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
  for(let k=0;k<12;k++){const A=[],B=[];ons.forEach(x=>(Math.abs(x-c1)<=Math.abs(x-c2)?A:B).push(x));if(!A.length||!B.length)break;c1=avg(A);c2=avg(B)}
  unit=(c1+c2/3)/2}
 // 5. decode
 let text='',l='';const flush=()=>{if(l){text+=R[l]||'?';l=''}};
 runs.forEach(([on,du])=>{if(on)l+=du<2*unit?'.':'-';else if(du>5*unit){flush();text+=' '}else if(du>2*unit)flush()});flush();
 fileInfo='about '+Math.round(1200/unit)+' WPM at '+bf+' Hz';
 return text.trim();
}
async function decodeAudioFile(f,wpm,sens,setStatus){
 setStatus('Analyzing '+f.name+'…');
 const ac=new (window.AudioContext||window.webkitAudioContext)(),ab=await ac.decodeAudioData(await f.arrayBuffer());
 const n=ab.numberOfChannels,len=ab.length,d=new Float32Array(len);
 for(let c=0;c<n;c++){const x=ab.getChannelData(c);for(let i=0;i<len;i++)d[i]+=x[i]/n}
 await new Promise(r=>setTimeout(r,20));
 const t=decodeSamples(d,ab.sampleRate,wpm,sens);store.bump('dec',t.replace(/\s/g,'').length);return t;
}
