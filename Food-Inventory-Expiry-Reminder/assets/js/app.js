const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
const VIEWS={dashboard:'🏠 Dashboard',inventory:'📦 Inventory',add:'➕ Add food',consume:'⏳ Consume first',stats:'📊 Statistics',alerts:'🔔 Reminders',customize:'🎨 Appearance',data:'💾 Data'};
const App={view:'dashboard',filters:{q:'',cat:'',loc:'',sort:'expiry'},editing:null,prefill:null,
show(v){if(v!=='add'&&v!=='inventory'||v==='inventory'&&this.view!=='inventory'){}if(v==='customize'===false&&this.view==='customize')Custom.load();this.view=v;Charts.clear();$('#menu').innerHTML=Object.entries(VIEWS).map(([k,n])=>`<button data-go="${k}" class="${k===v?'on':''}">${n}</button>`).join('');
const m=$('#view');m.innerHTML=this[v]();if(v==='stats')this.drawStats();if(v==='dashboard')this.drawDash()},
dashboard(){const all=Inventory.all(),av=all.filter(i=>i.state==='available'),st=av.map(i=>Expiry.status(i.expiry).k),c=k=>st.filter(x=>x===k).length,soon=c('soon')+c('today'),
S=(n,l,i)=>`<div class="card stat"><span>${i} ${l}</span><b>${n}</b></div>`,recent=[...av].sort((a,b)=>b.added.localeCompare(a.added)).slice(0,3),up=[...av].filter(i=>Expiry.days(i.expiry)>=0).sort((a,b)=>a.expiry.localeCompare(b.expiry)).slice(0,4);
return `${(w=>`<div class="hero"><div><h1>${esc(w.title)}</h1><p>${esc(w.tag.replace(/\n/g," "))}</p></div><img src="assets/images/fresh-illustration.svg" alt=""></div>`)(Welcome.get(Store.settings()))}<div class="grid">${S(all.length,'Total items logged','🧾')}${S(av.length,'Available','📦')}${S(soon,'Expiring soon','⏰')}${S(c('expired'),'Expired','⚠️')}${S(c('fresh'),'Fresh','🌿')}${S(all.filter(i=>i.state==='consumed').length,'Consumed','✅')}${S(all.filter(i=>i.state==='discarded').length+c('expired'),'Wasted (expired)','🗑️')}</div>
<div class="charts"><div class="card"><h3>Freshness</h3><canvas id="cdash"></canvas></div><div class="card"><h3>Upcoming expiry</h3>${up.map(i=>`<p>${esc(i.name)}: <span class="badge ${Expiry.status(i.expiry).k}">${Expiry.label(Expiry.days(i.expiry))}</span></p>`).join('')||'<p class="note">Nothing expiring soon.</p>'}<h3>Recently added</h3>${recent.map(i=>`<p>${ICON[i.cat]||''} ${esc(i.name)}</p>`).join('')||'<p class="note">No items yet.</p>'}</div></div>`},
drawDash(){const av=Inventory.avail().map(i=>Expiry.status(i.expiry).k),c=k=>av.filter(x=>x===k).length;Charts.make('cdash','doughnut',['Fresh','Soon/Today','Expired'],[{data:[c('fresh'),c('soon')+c('today'),c('expired')],backgroundColor:['#2f9e5f','#e6a100','#c0392b']}])},
inventory(){return Inventory.list()},add(){return Inventory.form()},
consume(){const a=Inventory.avail().sort((x,y)=>x.expiry.localeCompare(y.expiry)).slice(0,5);return `<h1>Consume first</h1><p class="note">These items are closest to their expiry dates.</p>${a.map(i=>Inventory.card(i)).join('')||'<p class="card">Nothing to prioritise yet.</p>'}
<div class="card"><h3>Food-saving ideas</h3><p>Soup or stew for soft vegetables. Smoothies for ripe fruit. Freeze bread, meat or cooked meals before the date. Toast stale bread into croutons. Move older items to the front of the shelf.</p></div>`},
alerts(){const g=Notify.groups(Inventory.all()),S=(t,a)=>a.length?`<div class="card"><h3>${t}</h3>${a.map(i=>`<p>${esc(i.name)} (${Expiry.label(Expiry.days(i.expiry))})</p>`).join('')}</div>`:'';const on=Store.settings().notify;
return `<h1>Reminders</h1><div class="card"><button class="btn" data-act="notify">${on?'Browser notifications are on':'Enable browser notifications'}</button><p class="note">Browsers only show these while the app is open or running in the background. Fully closed apps cannot reliably notify without push services this frontend-only app does not use. Check the in-app list below whenever you open the app.</p></div>
${S('Expired',g.expired)}${S('Expiring tomorrow',g.tomorrow)}${S('Within 3 days',g.three)}${S('Within 7 days',g.seven)}${Object.values(g).some(a=>a.length)?'':'<p class="card">No reminders right now.</p>'}`},
stats(){const all=Inventory.all(),con=all.filter(i=>i.state==='consumed'),saved=con.filter(i=>i.doneAt.slice(0,10)<=i.expiry),waste=all.filter(i=>i.state==='discarded'||i.state==='available'&&Expiry.days(i.expiry)<0);
return `<h1>Statistics</h1><div class="grid"><div class="card stat"><span>Items added</span><b>${all.length}</b></div><div class="card stat"><span>Consumed</span><b>${con.length}</b></div><div class="card stat"><span>Expired or discarded</span><b>${waste.length}</b></div><div class="card stat"><span>Saved (measured)</span><b>${saved.length}</b></div></div>
<p class="note">"Saved" counts items you marked consumed on or before their expiry date. It is a measured count of your logged actions, not an estimate of money or weight. This app does not estimate savings.</p><div class="charts"><div class="card"><h3>Monthly consumption</h3><canvas id="c1"></canvas></div><div class="card"><h3>Wastage trend</h3><canvas id="c2"></canvas></div></div>`},
drawStats(){const all=Inventory.all(),M=Charts.months(),n=(a,f)=>M.map(m=>a.filter(i=>f(i).slice(0,7)===m).length);
Charts.make('c1','bar',M,[{label:'Consumed',data:n(all.filter(i=>i.state==='consumed'),i=>i.doneAt),backgroundColor:'#2f9e5f'}]);
Charts.make('c2','line',M,[{label:'Expired/discarded',data:n(all.filter(i=>i.state==='discarded'||i.state==='available'&&Expiry.days(i.expiry)<0),i=>i.expiry),borderColor:'#c0392b'}])},
customize(){return Custom.view()},
data(){return `<h1>Data</h1><div class="card"><p>Data is stored only in this browser and does not sync between devices. Use export and import to move it.</p><div class="bar"><button class="btn" data-act="export">Export inventory</button><label class="btn ghost" style="flex-direction:row">Import file<input type="file" id="imp" accept="application/json" hidden></label><button class="btn danger" data-act="wipe">Delete all food data</button></div></div>`},
async click(e){const b=e.target.closest('[data-go],[data-act]');if(!b)return;if(b.dataset.go){this.editing=null;this.prefill=null;if(this.view==='customize')Custom.load();return this.show(b.dataset.go)}
const a=b.dataset.act,id=b.dataset.id,done=m=>{toast(m);this.show(this.view)};
if(a==='inc')Inventory.update(id,i=>i.qty=Math.round((i.qty+1)*100)/100),this.show(this.view);
else if(a==='dec')Inventory.update(id,i=>i.qty=Math.max(0,Math.round((i.qty-1)*100)/100)),this.show(this.view);
else if(a==='eat'){Inventory.update(id,i=>{i.state='consumed';i.doneAt=new Date().toISOString()});done('Marked as consumed')}
else if(a==='toss'){Inventory.update(id,i=>{i.state='discarded';i.doneAt=new Date().toISOString()});done('Marked as discarded')}
else if(a==='edit'){this.editing=id;this.show('add')}else if(a==='cancel'){this.editing=null;this.show('inventory')}
else if(a==='del'){if(confirm('Delete this item permanently?')){Store.saveItems(Inventory.all().filter(i=>i.id!==id));done('Item deleted')}}
else if(a==='scan')Barcode.open((c,n)=>{const f=$('#ff');if(n)f.name.value=n;else $('#fe').textContent='Barcode '+c+' not found. Enter the details manually.'})
else if(a==='notify'){toast(await Notify.enable());this.show('alerts')}
else if(a==='tpl'){const s=Store.settings();s.theme=id;s.custom={};Store.saveSettings(s);Custom.load();this.show('customize')}
else if(a==='applyTheme'){Store.saveSettings(Custom.draft);toast('Design applied')}
else if(a==='resetTheme'){const s=Store.settings();s.theme='green';s.custom={};s.assets={};s.welcome={};Store.saveSettings(s);Custom.load();this.show('customize');toast('Default theme restored')}
else if(a==='rmAsset'){Custom.draft.assets[id]='';Store.saveSettings(Custom.draft);Custom.apply(Custom.draft);this.show('customize')}
else if(a==='wstyle'){Custom.draft.welcome=Object.assign(Welcome.get(Custom.draft),{style:id});Welcome.apply(Custom.draft);document.querySelectorAll('[data-act=wstyle]').forEach(x=>x.classList.toggle('ghost',x.dataset.id!==id))}
else if(a==='previewWelcome'){Welcome.apply(Custom.draft);const s=$('#splash');s.style.transition='';s.classList.remove('out')}
else if(a==='export'){const u=URL.createObjectURL(new Blob([JSON.stringify({app:'fresho',version:1,items:Inventory.all()},null,1)],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download='fresho-backup-'+new Date().toISOString().slice(0,10)+'.json';l.click();URL.revokeObjectURL(u)}
else if(a==='wipe'){if(confirm('Permanently delete ALL food items? Export first if unsure.')&&confirm('This cannot be undone. Delete everything?')){Store.saveItems([]);toast('All food data deleted')}}},
init(){document.addEventListener('click',e=>this.click(e));const v=$('#view');
v.addEventListener('submit',e=>{e.preventDefault();Inventory.submit(e.target)});
v.addEventListener('input',e=>{const t=e.target,f=this.filters,m={fq:'q',fc:'cat',fl:'loc',fs:'sort'}[t.id];if(m){f[m]=t.value;const a=$('#items');const pos=t.selectionStart;this.show('inventory');const n=$('#'+t.id);n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}});
v.addEventListener('change',async e=>{if(e.target.id!=='imp')return;try{const j=JSON.parse(await e.target.files[0].text()),a=Store.clean(Array.isArray(j)?j:j.items);if(!a.length)throw 0;if(!confirm('Import '+a.length+' items? Items with the same id are replaced; others are kept.'))return;const m=new Map(Inventory.all().map(i=>[i.id,i]));a.forEach(i=>m.set(i.id,i));Store.saveItems([...m.values()]);toast('Imported '+a.length+' items')}catch(x){toast('Import failed: not a valid inventory file.')}e.target.value=''});
Custom.bind(v);Custom.load();FolderImg.load().then(()=>Custom.load());this.show('dashboard');Notify.check();setInterval(()=>Notify.check(),6e4);
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('service-worker.js').catch(()=>{})}};
addEventListener('DOMContentLoaded',()=>App.init());
addEventListener('DOMContentLoaded',()=>{const s=$('#splash');if(!s)return;const close=()=>{s.classList.add('out');try{sessionStorage.setItem('fi.splash','1')}catch(e){}};
let seen=false;try{seen=sessionStorage.getItem('fi.splash')}catch(e){}if(seen||!Welcome.get(Store.settings()).show){s.style.transition='none';s.classList.add('out')}$('#go').onclick=close});
