// Şifreli kasa: AES-GCM, anahtar paroladan PBKDF2 ile türetilir. Parola hiçbir yerde saklanmaz.
const APP=['app.js','extra.js','memories.js','profile.js','study.js','quotes.js','nova.js','security.js','zen.js','notify.js','exam.js','chat-config.js','chat.js'];
const vault=(()=>{
 const te=new TextEncoder(),td=new TextDecoder();
 const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 let key=null,salt=null,store={},queue=Promise.resolve();
 const derive=async(pass,s)=>crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:600000,hash:'SHA-256'},await crypto.subtle.importKey('raw',te.encode(pass),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const enc=async(obj,k=key)=>{const iv=crypto.getRandomValues(new Uint8Array(12));return{iv:b64(iv),data:b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,te.encode(JSON.stringify(obj)))))}};
 const dec=async(box,k=key)=>JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(box.iv)},k,un(box.data))));
 const plainKeys=()=>Object.keys(localStorage).filter(k=>k.startsWith('cigit_')&&k!=='cigit_vault');
 const write=()=>queue=queue.catch(()=>{}).then(async()=>{if(key)localStorage.setItem('cigit_vault',JSON.stringify({salt:b64(salt),...await enc(store)}))}).catch(e=>{alert('Kayıt yapılamadı. Telefonda yer açıp tekrar dene.');throw e});
 return{
  get on(){return !!key},
  exists:()=>!!localStorage.getItem('cigit_vault'),
  get:k=>key?(k in store?JSON.parse(store[k]):null):JSON.parse(localStorage.getItem('cigit_'+k)),
  set(k,v){if(key){store[k]=JSON.stringify(v);write()}else localStorage.setItem('cigit_'+k,JSON.stringify(v))},
  flush:()=>queue,
  async unlock(pass){const box=JSON.parse(localStorage.getItem('cigit_vault')),s=un(box.salt),k=await derive(pass,s);store=await dec(box,k);key=k;salt=s;plainKeys().forEach(x=>localStorage.removeItem(x))},
  // Kayıt kimliği açık kalır, içerik şifrelenir
  wrap:async m=>key?{id:m.id,...await enc(m)}:m,
  unwrap:async r=>r.data?dec(r):r,
  async enable(pass,mems,writeMems){const s=crypto.getRandomValues(new Uint8Array(16)),k=await derive(pass,s),data={};plainKeys().forEach(x=>data[x.slice(6)]=localStorage.getItem(x));delete data.pin;delete data.appPin;
   const records=await Promise.all(mems.map(async m=>({id:m.id,...await enc(m,k)}))),box=JSON.stringify({salt:b64(s),...await enc(data,k)});
   localStorage.setItem('cigit_vault',box);try{await dec(JSON.parse(box),k);await writeMems(records)}catch(e){localStorage.removeItem('cigit_vault');throw e}
   plainKeys().forEach(x=>localStorage.removeItem(x))},
  async disable(pass,mems,writeMems){const k=await derive(pass,salt);await dec(JSON.parse(localStorage.getItem('cigit_vault')),k);await queue;Object.entries(store).forEach(([x,v])=>localStorage.setItem('cigit_'+x,v));await writeMems(mems);key=null;localStorage.removeItem('cigit_vault')},
  seal:async obj=>key?{cigitEncrypted:1,salt:b64(salt),...await enc(obj)}:obj,
  async open(file){if(!file?.cigitEncrypted)return file;const pass=await askPass('Yedeğin parolası');return dec(file,await derive(pass,un(file.salt)))}
 }
})();

function askPass(title){return new Promise((ok,no)=>{const box=document.createElement('div');box.className='passBox';box.innerHTML='<form class="card"><h2></h2><input type="password" class="field" autocomplete="off" placeholder="Parola"><button class="btn">Tamam</button> <button type="button" class="mini">Vazgeç</button></form>';box.querySelector('h2').textContent=title;const f=box.querySelector('form'),i=box.querySelector('input'),end=()=>box.remove();f.onsubmit=e=>{e.preventDefault();end();ok(i.value)};box.querySelector('.mini').onclick=()=>{end();no(new Error('cancel'))};document.body.appendChild(box);i.focus()})}
function loadApp(){APP.forEach(src=>{const s=document.createElement('script');s.src=src;s.async=false;document.body.appendChild(s)})}
(function boot(){
 if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
 if(!vault.exists())return loadApp();
 const box=document.createElement('div');box.className='passBox';box.id='unlockBox';box.innerHTML='<form class="card"><h2>🔐 Çiğit</h2><p class="muted" id="unlockMsg">Verilerin şifreli. Parolanı gir.</p><input id="unlockPass" type="password" class="field" autocomplete="current-password" placeholder="Parola"><button class="btn">Aç</button></form>';
 let wrong=0;box.querySelector('form').onsubmit=async e=>{e.preventDefault();const b=box.querySelector('button'),m=box.querySelector('#unlockMsg');b.disabled=true;m.textContent='Açılıyor...';try{await vault.unlock(box.querySelector('input').value);box.remove();loadApp()}catch{await new Promise(r=>setTimeout(r,Math.min(30000,1000*2**wrong++)));m.textContent='Parola yanlış.';b.disabled=false}};
 document.body.appendChild(box);
})();
