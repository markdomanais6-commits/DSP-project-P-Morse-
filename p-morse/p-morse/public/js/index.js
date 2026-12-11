function upd(){const m=enc($('txt').value),u=1.2/$('wpm').value;let t=0;for(const c of m)t+=c=='.'?2*u:c=='-'?4*u:2*u;
 $('sChars').textContent=[...$('txt').value.replace(/\s/g,'')].length;$('sDur').textContent=t.toFixed(1)+'s';$('sWpm').textContent=$('wpm').value}
$('txt').addEventListener('input',upd);$('wpm').addEventListener('input',upd);upd();
$('freq').addEventListener('input',()=>{if(!micOn)$('inLbl').textContent=$('freq').value+' Hz'});
setInterval(()=>{$('sDec').textContent=store.get('dec')},500);
