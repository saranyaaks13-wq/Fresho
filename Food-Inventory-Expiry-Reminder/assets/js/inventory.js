const CATS=['Fruits','Vegetables','Dairy Products','Meat and Seafood','Grains','Bakery','Beverages','Frozen Food','Packaged Food','Others'];
const ICON={Fruits:'🍎',Vegetables:'🥦','Dairy Products':'🧀','Meat and Seafood':'🐟',Grains:'🌾',Bakery:'🍞',Beverages:'🥤','Frozen Food':'🧊','Packaged Food':'📦',Others:'🍽️'};
const UNITS=['pieces','kg','grams','litres','ml','packets','bottles','cans'],LOCS=['Fridge','Freezer','Pantry','Counter','Other'];
const opt=(a,v)=>a.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('');
const Inventory={
all(){return Store.items()},avail(){return this.all().filter(i=>i.state==='available')},
card(i){const s=Expiry.status(i.expiry),live=i.state==='available';return `<article class="card item ${s.k}"><div class="thumb">${i.img?`<img src="${i.img}" alt="">`:ICON[i.cat]||'🍽️'}</div>
<div class="info"><h3>${esc(i.name)}</h3><p>${esc(i.cat)}, ${esc(i.loc)}</p><p><b>${i.qty} ${esc(i.unit)}</b></p>${live?`<span class="badge ${s.k}">${s.l}: ${Expiry.label(s.n)}</span>`:`<span class="badge" style="background:#667">${i.state}</span>`}${i.notes?`<p class="note">${esc(i.notes)}</p>`:''}</div>
${live?`<div class="acts"><button data-act="dec" data-id="${i.id}" aria-label="Decrease">−</button><button data-act="inc" data-id="${i.id}" aria-label="Increase">+</button><button data-act="eat" data-id="${i.id}">Consumed</button>${s.n<0?`<button data-act="toss" data-id="${i.id}">Discard</button>`:''}<button data-act="edit" data-id="${i.id}">Edit</button><button data-act="del" data-id="${i.id}">Delete</button></div>`:`<div class="acts"><button data-act="del" data-id="${i.id}">Delete</button></div>`}</article>`},
update(id,fn){const a=this.all(),i=a.find(x=>x.id===id);if(!i)return;fn(i);Store.saveItems(a)},
list(){const f=App.filters;let a=this.avail().filter(i=>(!f.q||i.name.toLowerCase().includes(f.q.toLowerCase()))&&(!f.cat||i.cat===f.cat)&&(!f.loc||i.loc===f.loc));
a.sort((x,y)=>f.sort==='name'?x.name.localeCompare(y.name):x.expiry.localeCompare(y.expiry));
return `<h1>Inventory</h1><div class="bar"><input id="fq" placeholder="Search food name" value="${esc(f.q)}"><select id="fc"><option value="">All categories</option>${opt(CATS,f.cat)}</select><select id="fl"><option value="">All locations</option>${opt(LOCS,f.loc)}</select><select id="fs"><option value="expiry" ${f.sort==='expiry'?'selected':''}>Sort: expiry date</option><option value="name" ${f.sort==='name'?'selected':''}>Sort: name</option></select></div>
<div id="items">${a.map(i=>this.card(i)).join('')||'<p class="card">No items match. Add food to start tracking expiry dates.</p>'}</div>`},
form(){const e=App.editing?this.all().find(x=>x.id===App.editing):null,v=e||App.prefill||{},today=new Date().toISOString().slice(0,10);
return `<h1>${e?'Edit':'Add'} food item</h1><form class="card" id="ff" novalidate><button type="button" class="btn ghost full" data-act="scan">📷 Scan barcode</button>
<label>Food name *<input name="name" value="${esc(v.name||'')}" required maxlength="80"></label><label>Category<select name="cat">${opt(CATS,v.cat)}</select></label>
<label>Quantity *<input name="qty" type="number" min="0.01" step="any" value="${v.qty??1}"></label><label>Unit<select name="unit">${opt(UNITS,v.unit)}</select></label>
<label>Purchase date<input name="bought" type="date" value="${v.bought||today}"></label><label>Expiry date *<input name="expiry" type="date" value="${v.expiry||''}"></label>
<label>Storage<select name="loc">${opt(LOCS,v.loc)}</select></label><label>Photo (optional)<input name="img" type="file" accept="image/*"></label>
<label class="full">Notes<textarea name="notes" maxlength="300">${esc(v.notes||'')}</textarea></label><p class="err full" id="fe"></p>
<div class="bar full"><button class="btn">${e?'Save changes':'Add item'}</button>${e?'<button type="button" class="btn ghost" data-act="cancel">Cancel</button>':''}</div></form>`},
photo(file){return new Promise(res=>{if(!file||!file.size)return res(null);const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,240/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.8))};im.onerror=()=>res(null);im.src=fr.result};fr.readAsDataURL(file)})},
async submit(f){const d=Object.fromEntries(new FormData(f)),err=m=>{$('#fe').textContent=m;return false};d.name=d.name.trim();
if(!d.name)return err('Enter a food name.');if(!(+d.qty>0))return err('Quantity must be greater than 0.');if(!d.expiry)return err('Choose an expiry date.');if(d.bought&&d.bought>d.expiry)return err('Expiry date cannot be before the purchase date.');
const img=await this.photo(d.img),a=this.all(),id=App.editing;delete d.img;
if(id){const i=a.find(x=>x.id===id);Object.assign(i,d,{qty:+d.qty});if(img)i.img=img}else a.push(Object.assign(d,{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),qty:+d.qty,img:img||'',state:'available',added:new Date().toISOString(),doneAt:''}));
if(!Store.saveItems(a))return;toast(id?'Changes saved':'Item added');App.editing=null;App.prefill=null;App.show(id?'inventory':'dashboard')}};
