$('chart').innerHTML=Object.keys(M).map(k=>`<div data-k="${k}"><b>${k}</b><span>${M[k]}</span></div>`).join('');
document.querySelectorAll('.chart div').forEach(e=>{e.onclick=()=>playMorse(M[e.dataset.k],{wpm:15,freq:600})});
