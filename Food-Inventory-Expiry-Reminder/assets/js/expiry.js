const Expiry={
days(d,now){const t=now?new Date(now):new Date();t.setHours(0,0,0,0);return Math.round((new Date(d+'T00:00:00')-t)/864e5)},
status(d,now){const n=this.days(d,now);return n<0?{k:'expired',l:'Expired',n}:n===0?{k:'today',l:'Expiring Today',n}:n<=3?{k:'soon',l:'Expiring Soon',n}:{k:'fresh',l:'Fresh',n}},
label(n){return n<0?Math.abs(n)+' day(s) ago':n===0?'today':n===1?'tomorrow':'in '+n+' days'}};
if(typeof module!=='undefined')module.exports=Expiry;
