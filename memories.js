// Hatıralar: fotoğraflar IndexedDB'de saklanır
const PHOTO=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
let mems=[],picked=[],editing=null,favOnly=false,view=null;
const dbp=new Promise((ok,no)=>{const r=indexedDB.open('cigit',1);r.onupgradeneeded=()=>r.result.createObjectStore('memories',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function tx(mode,fn){const db=await dbp;return new Promise((ok,no)=>{const t=db.transaction('memories',mode),out=fn(t.objectStore('memories'));t.oncomplete=()=>ok(out?.result);t.onerror=t.onabort=()=>no(t.error)})}
async function getAll(){return Promise.all((await tx('readonly',s=>s.getAll())).map(vault.unwrap))}
async function writeRecords(list){await tx('readwrite',s=>{s.clear();list.forEach(m=>s.put(m))})}
async function putMem(m){const r=await vault.wrap(m);await tx('readwrite',s=>s.put(r))}
async function loadMems(){mems=(await getAll()).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);drawMems();render()}
async function replaceMems(list){await writeRecords(await Promise.all(list.map(vault.wrap)))}

async function shrink(file){const img=await createImageBitmap(file),k=Math.min(1,1280/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}
async function pickPhotos(input){const files=[...input.files];input.value='';let failed=0;for(const f of files){if(picked.length>=10){toast('Bir hatıraya en fazla 10 fotoğraf');break}try{picked.push(await shrink(f))}catch{failed++}}if(failed)toast(failed+' fotoğraf açılamadı');drawPicked()}
function drawPicked(){$('picked').innerHTML=picked.map((p,i)=>`<button onclick="picked.splice(${i},1);drawPicked()" aria-label="Fotoğrafı çıkar"><img src="${p}" alt=""><span>✕</span></button>`).join('')}
function openForm(m){editing=m||null;picked=m?[...m.photos]:[];$('memTitle').value=m?.title||'';$('memNote').value=m?.note||'';$('memDate').value=m?.date||date();$('memForm').hidden=false;drawPicked();$('memForm').scrollIntoView({behavior:'smooth'})}
function closeForm(){$('memForm').hidden=true;editing=null;picked=[]}
async function saveMem(){const title=$('memTitle').value.trim(),note=$('memNote').value.trim();if(!picked.length&&!note&&!title)return toast('Fotoğraf veya not ekle');const m={id:editing?.id||Date.now(),title,note,date:$('memDate').value||date(),fav:editing?.fav||false,photos:picked};try{await putMem(m)}catch{return toast('Kaydedilemedi, telefonda yer açmayı dene')}navigator.storage?.persist?.();closeForm();await loadMems();toast('Hatıra kaydedildi 💜')}
async function favMem(id){const m=mems.find(x=>x.id===id);m.fav=!m.fav;await putMem(m);drawMems()}
async function delMem(id){if(!confirm('Bu hatıra ve fotoğrafları silinsin mi?'))return;await tx('readwrite',s=>s.delete(id));await loadMems()}

function drawMems(){
 const q=$('memSearch').value.toLocaleLowerCase('tr-TR'),list=mems.filter(m=>(!favOnly||m.fav)&&(m.title+' '+m.note).toLocaleLowerCase('tr-TR').includes(q));
 $('favBtn').classList.toggle('sel',favOnly);$('memCount').textContent=mems.length+' hatıra · '+mems.reduce((a,m)=>a+m.photos.length,0)+' fotoğraf';
 const today=date(),old=mems.find(m=>m.date<today&&m.date.slice(5)===today.slice(5));
 $('onThisDay').innerHTML=old?`<div class="card" style="margin-bottom:10px">✨ <b>Geçmişte bugün:</b> ${esc(old.title||'Bir hatıran')} (${old.date.slice(0,4)})</div>`:'';
 let month='';
 $('memList').innerHTML=list.map(m=>{const d=new Date(m.date+'T12:00'),mo=d.toLocaleDateString('tr-TR',{month:'long',year:'numeric'}),head=mo!==month?`<div class="section"><h2>${month=mo}</h2></div>`:'';
  return head+`<div class="card mem">${m.photos.length?`<div class="shots n${Math.min(m.photos.length,3)}">${m.photos.slice(0,3).map((p,i)=>`<button onclick="openView(${m.id},${i})" aria-label="Fotoğrafı büyüt"><img src="${p}" alt="" loading="lazy">${i===2&&m.photos.length>3?`<span>+${m.photos.length-3}</span>`:''}</button>`).join('')}</div>`:''}<div class="memBody"><b>${esc(m.title||'Adsız hatıra')}</b><div class="muted">${d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'})}</div>${m.note?`<p>${esc(m.note)}</p>`:''}<button class="mini" onclick="favMem(${m.id})">${m.fav?'❤️':'🤍'}</button> <button class="mini" onclick="openForm(mems.find(x=>x.id===${m.id}))">Düzenle</button> <button class="mini" onclick="delMem(${m.id})">Sil</button></div></div>`}).join('')||`<div class="card muted">${mems.length?'Eşleşen hatıra yok.':'İlk hatıranı ekle: bir fotoğraf seç, birkaç kelime yaz.'}</div>`;
}

function showShot(){$('viewImg').src=view.m.photos[view.i];$('viewNo').textContent=(view.i+1)+' / '+view.m.photos.length;$('viewSave').href=view.m.photos[view.i]}
function openView(id,i){view={m:mems.find(x=>x.id===id),i};history.pushState({id:'vault',n:(history.state?.n||0)+1},'');$('viewer').hidden=false;showShot()}
function step(d){view.i=(view.i+d+view.m.photos.length)%view.m.photos.length;showShot()}
addEventListener('popstate',()=>{$('viewer').hidden=true});
let startX=0;$('viewer').addEventListener('touchstart',e=>startX=e.touches[0].clientX,{passive:true});$('viewer').addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-startX;if(Math.abs(d)>50)step(d<0?1:-1)});

// Eski fikir kayıtlarını kaybetmeden hatıralara taşı
(async()=>{const old=notes.filter(n=>n.kind==='vault');try{if(old.length){for(const n of old)await putMem({id:n.id,title:n.title,note:n.body,date:n.date,fav:false,photos:[]});notes=notes.filter(n=>n.kind!=='vault');save('notes',notes)}await loadMems()}catch{toast('Hatıralar açılamadı')}})();
