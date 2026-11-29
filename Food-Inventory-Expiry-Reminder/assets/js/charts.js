const Charts={list:[],clear(){this.list.forEach(c=>c.destroy());this.list=[]},
make(id,type,labels,sets){const el=document.getElementById(id);if(!el)return;if(!window.Chart){el.replaceWith(Object.assign(document.createElement('p'),{className:'note',textContent:'Charts need Chart.js (go online once to cache it).'}));return}
this.list.push(new Chart(el,{type,data:{labels,datasets:sets},options:{responsive:true,plugins:{legend:{display:sets.length>1||type==='doughnut'}}}}))},
months(n=6){const a=[],d=new Date();for(let i=n-1;i>=0;i--){const x=new Date(d.getFullYear(),d.getMonth()-i,15);a.push(x.toISOString().slice(0,7))}return a}};
