const Store={
get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},
set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){alert('Could not save: browser storage is full or blocked. Try smaller images.');return false}},
clean(a){return Array.isArray(a)?a.filter(i=>i&&typeof i==='object'&&i.id&&i.name&&/^\d{4}-\d{2}-\d{2}$/.test(i.expiry)).map(i=>({id:String(i.id),name:String(i.name),cat:i.cat||'Others',qty:Number(i.qty)||0,unit:i.unit||'pieces',bought:i.bought||'',expiry:i.expiry,loc:i.loc||'Pantry',img:i.img||'',notes:i.notes||'',state:['available','consumed','discarded'].includes(i.state)?i.state:'available',added:i.added||new Date().toISOString(),doneAt:i.doneAt||''})):[]},
items(){return this.clean(this.get('fi.items',[]))},saveItems(a){return this.set('fi.items',a)},
settings(){return Object.assign({theme:'green',custom:{},assets:{},notify:false,notified:{}},this.get('fi.settings',{}))},saveSettings(s){return this.set('fi.settings',s)}};
