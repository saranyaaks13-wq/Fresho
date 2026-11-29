const Barcode={stream:null,
async lookup(code){try{const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(code)+'.json');const j=await r.json();return j.status===1?(j.product.product_name||''):''}catch(e){return''}},
stop(){if(this.stream)this.stream.getTracks().forEach(t=>t.stop());this.stream=null},
open(onDone){const m=$('#modal');m.hidden=false;m.innerHTML=`<div class="card"><h2>Scan barcode</h2><video id="cam" playsinline muted></video><p class="note" id="bmsg">Point the camera at the barcode.</p><label>Or type the barcode<input id="bcode" inputmode="numeric"></label><div class="bar"><button class="btn" id="bgo">Use this code</button><button class="btn ghost" id="bx">Close</button></div></div>`;
let done=false;const finish=async c=>{if(done||!c)return;done=true;this.stop();m.hidden=true;toast('Looking up product…');const n=await this.lookup(c);onDone(c,n);toast(n?'Product found: '+n:'Not found — please type the name.')};
$('#bx').onclick=()=>{done=true;this.stop();m.hidden=true};$('#bgo').onclick=()=>finish($('#bcode').value.trim());
if(!('BarcodeDetector' in window)||!navigator.mediaDevices){$('#bmsg').textContent='Camera scanning is not supported here. Enter the code manually.';return}
navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}).then(async s=>{this.stream=s;const v=$('#cam');v.srcObject=s;await v.play();const d=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128']});
const loop=async()=>{if(done)return;try{const r=await d.detect(v);if(r.length)return finish(r[0].rawValue)}catch(e){}setTimeout(loop,400)};loop()}).catch(()=>{$('#bmsg').textContent='Camera permission denied or unavailable. Enter the code manually.'})}};
