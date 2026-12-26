// Kullanıcılar arası sohbet (Firebase). Yalnızca sohbet açılınca yüklenir.
const FB='https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const ROOMS={genel:'💬 Genel',ags:'📚 AGS',savci:'⚖️ Savcılık'};
let fb=null,user=null,room='genel',unsub=null,isAdmin=false,msgs=[],blocked=read('blocked',[]),view2='';
add('#home .duo','afterend','<button class="card chatEntry" onclick="go(\'rooms\')"><span>💬</span><b>Sohbet Odaları</b><small>AGS · Savcılık · Genel</small></button>');
add('main','beforeend','<section class="page" id="rooms"><div class="muted">TOPLULUK</div><h1>Sohbet<span class="gradient">.</span></h1><div id="roomsBody"></div></section>');
const cb=()=>$('roomsBody');
const errText=e=>({'auth/email-already-in-use':'Bu e-posta zaten kayıtlı. Giriş yap.','auth/invalid-email':'E-posta geçersiz.','auth/weak-password':'Parola en az 6 karakter olmalı.','auth/invalid-credential':'E-posta veya parola yanlış.','auth/too-many-requests':'Çok fazla deneme. Biraz bekle.','auth/network-request-failed':'İnternet bağlantısı yok.','auth/requires-recent-login':'Güvenlik için çıkış yapıp yeniden giriş yap, sonra tekrar dene.','permission-denied':'İzin yok. Çok hızlı yazmış veya engellenmiş olabilirsin.'})[e?.code]||'İşlem yapılamadı. İnternetini kontrol et.';

async function start(){if(fb)return draw();if(!window.FIREBASE_CONFIG){cb().innerHTML='<div class="card muted">Sohbet henüz açılmadı. Çok yakında!</div>';return}
 cb().innerHTML='<div class="card muted">Bağlanılıyor...</div>';
 try{const[app,auth,db]=await Promise.all([import(FB+'app.js'),import(FB+'auth.js'),import(FB+'firestore.js')]);const a=app.initializeApp(window.FIREBASE_CONFIG);fb={auth,db,a:auth.getAuth(a),d:db.getFirestore(a)};
  auth.onAuthStateChanged(fb.a,async u=>{stop();user=u;isAdmin=false;if(u){try{isAdmin=(await db.getDoc(db.doc(fb.d,'admins',u.uid))).exists()}catch{}}draw()})
 }catch{fb=null;cb().innerHTML='<div class="card muted">Bağlanılamadı. İnternetini kontrol et.</div><p><button class="btn" onclick="start()">Tekrar dene</button></p>'}}
function stop(){unsub?.();unsub=null;view2='';msgs=[]}

function draw(){if($('rooms').classList.contains('active')===false||!fb)return;
 if(!user){if(view2==='login')return;view2='login';cb().innerHTML='<div class="card"><input id="cName" class="field" maxlength="24" placeholder="Takma ad (yeni üyelik için)" autocomplete="nickname"><input id="cMail" type="email" class="field" placeholder="E-posta" autocomplete="email"><input id="cPass" type="password" class="field" placeholder="Parola (en az 6 karakter)" autocomplete="current-password"><label class="item"><input type="checkbox" id="cRules"> <span>18 yaşından büyüğüm. Hakaret, taciz, reklam ve kişisel bilgi paylaşmayacağım.</span></label><button class="btn" onclick="signUp()">Üye ol</button> <button class="btn secondary" onclick="signIn()">Giriş yap</button><p><button class="mini" onclick="resetPass()">Parolamı unuttum</button></p></div>';return}
 if(!user.emailVerified){view2='verify';cb().innerHTML=`<div class="card"><p>📧 <b>${esc(user.email)}</b> adresine doğrulama bağlantısı gönderdik. Bağlantıya dokunduktan sonra devam et. Gelmediyse spam klasörüne bak.</p><button class="btn" onclick="checkVerified()">Doğruladım</button> <button class="mini" onclick="resend()">Tekrar gönder</button> <button class="mini" onclick="leave()">Çıkış</button></div>`;return}
 if(view2!=='room'){view2='room';cb().innerHTML='<div class="presetRow" id="roomPick"></div><div class="card" id="msgList"></div><div class="quick"><input id="cText" class="field" maxlength="500" placeholder="Mesaj yaz..." enterkeyhint="send"><button class="btn" onclick="sendMsg()">➤</button></div><p><span class="muted">'+esc(user.displayName||'')+(isAdmin?' · yönetici':'')+'</span> <button class="mini" onclick="leave()">Çıkış</button> <button class="mini" onclick="unblock()">Engelleri kaldır</button> <button class="mini" onclick="removeAccount()">Hesabımı sil</button></p>';$('cText').addEventListener('keydown',e=>{if(e.key==='Enter')sendMsg()});openRoom(room)}}
function openRoom(k){room=k;unsub?.();msgs=[];$('roomPick').innerHTML=Object.entries(ROOMS).map(([id,n])=>`<button class="mini ${id===k?'sel':''}" onclick="openRoom('${id}')">${n}</button>`).join('');drawMsgs();const{db,d}=fb;
 unsub=db.onSnapshot(db.query(db.collection(d,'rooms',k,'messages'),db.orderBy('at','desc'),db.limit(60)),s=>{msgs=s.docs.map(x=>({id:x.id,...x.data()})).reverse();drawMsgs()},e=>{$('msgList').innerHTML=`<p class="muted">${errText(e)}</p>`})}
function drawMsgs(){const box=$('msgList');if(!box)return;const list=msgs.filter(m=>!blocked.includes(m.uid));box.textContent='';
 if(!list.length){box.innerHTML='<p class="muted">Henüz mesaj yok. İlk selamı sen ver 👋</p>';return}
 list.forEach(m=>{const mine=m.uid===user.uid,el=document.createElement('div');el.className='bubble'+(mine?' mine':'');
  const t=m.at?.toDate?.().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})||'';
  el.innerHTML='<small></small><div></div><span></span>';el.children[0].textContent=(mine?'Sen':String(m.name))+' · '+t;el.children[1].textContent=String(m.text);
  const act=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;el.children[2].appendChild(b)};
  if(mine||isAdmin)act('Sil',()=>delMsg(m));if(!mine){act('Bildir',()=>report(m));act('Engelle',()=>block(m))}if(!mine&&isAdmin)act('Uzaklaştır',()=>ban(m));box.appendChild(el)});
 box.scrollTop=box.scrollHeight}

const form=()=>({name:$('cName').value.trim(),mail:$('cMail').value.trim(),pass:$('cPass').value});
async function signUp(){const{name,mail,pass}=form();if(name.length<2)return toast('Takma ad en az 2 karakter');if(!$('cRules').checked)return toast('Kuralları onaylamalısın');
 try{const{auth,db,a,d}=fb,c=await auth.createUserWithEmailAndPassword(a,mail,pass);await auth.updateProfile(c.user,{displayName:name});await db.setDoc(db.doc(d,'users',c.user.uid),{name});await auth.sendEmailVerification(c.user);view2='';draw()}catch(e){toast(errText(e))}}
async function signIn(){const{mail,pass}=form();try{await fb.auth.signInWithEmailAndPassword(fb.a,mail,pass)}catch(e){toast(errText(e))}}
async function resetPass(){const{mail}=form();if(!mail)return toast('Önce e-postanı yaz');try{await fb.auth.sendPasswordResetEmail(fb.a,mail);toast('Parola yenileme e-postası gönderildi')}catch(e){toast(errText(e))}}
async function checkVerified(){try{await user.reload();if(!fb.a.currentUser.emailVerified)return toast('Henüz doğrulanmamış');await fb.a.currentUser.getIdToken(true);user=fb.a.currentUser;view2='';draw()}catch(e){toast(errText(e))}}
async function resend(){try{await fb.auth.sendEmailVerification(user);toast('Gönderildi')}catch(e){toast(errText(e))}}
async function leave(){stop();await fb.auth.signOut(fb.a)}
async function sendMsg(){const i=$('cText'),text=i.value.trim();if(!text)return;const{db,d}=fb,mine=db.doc(d,'users',user.uid);
 try{const snap=await db.getDoc(mine),name=snap.exists()?snap.data().name:(user.displayName||'Üye').slice(0,24);
  const batch=db.writeBatch(d);batch.set(mine,{name,lastSent:db.serverTimestamp()});batch.set(db.doc(db.collection(d,'rooms',room,'messages')),{uid:user.uid,name,text:text.slice(0,500),at:db.serverTimestamp()});i.value='';await batch.commit()
 }catch(e){i.value=text;toast(errText(e))}}
async function delMsg(m){if(!confirm('Mesaj silinsin mi?'))return;try{await fb.db.deleteDoc(fb.db.doc(fb.d,'rooms',room,'messages',m.id))}catch(e){toast(errText(e))}}
async function report(m){if(!confirm('Bu mesaj yöneticiye bildirilsin mi?'))return;const{db,d}=fb;try{await db.addDoc(db.collection(d,'reports'),{by:user.uid,uid:m.uid,name:m.name,text:m.text,room,message:m.id,at:db.serverTimestamp()});toast('Bildirildi. Teşekkürler.')}catch(e){toast(errText(e))}}
function block(m){if(!confirm(m.name+' kişisinin mesajları sana gösterilmesin mi?'))return;blocked.push(m.uid);save('blocked',blocked);drawMsgs()}
function unblock(){blocked=[];save('blocked',blocked);drawMsgs();toast('Engeller kaldırıldı')}
async function ban(m){if(!confirm(m.name+' sohbetten uzaklaştırılsın mı?'))return;try{await fb.db.setDoc(fb.db.doc(fb.d,'banned',m.uid),{at:fb.db.serverTimestamp()});toast('Uzaklaştırıldı')}catch(e){toast(errText(e))}}
async function removeAccount(){if(!confirm('Hesabın ve sohbet mesajların silinsin mi? Geri alınamaz.'))return;const{auth,db,d}=fb,u=user;
 try{stop();for(const k of Object.keys(ROOMS)){const s=await db.getDocs(db.query(db.collection(d,'rooms',k,'messages'),db.where('uid','==',u.uid)));for(const x of s.docs)await db.deleteDoc(x.ref)}await db.deleteDoc(db.doc(d,'users',u.uid));await auth.deleteUser(u);toast('Hesabın silindi')}catch(e){toast(errText(e));view2='';draw()}}

const chatGo=go;go=function(id,fromPop){chatGo(id,fromPop);if(id==='rooms'){view2='';start()}else stop()};
