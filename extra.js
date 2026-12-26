// Ek özellikler: sabah planı, rozetler, rapor, tekrar, ruh hali, tema, odak sesi, nefes, profil
let log=read('log',{}),moods=read('moods',{}),me=Object.assign({motto:'',photo:'',theme:'gece',goal:3,focus:25,morning:true},read('me',{}));
const saveMe=()=>save('me',me);
const THEMES={gece:['Gece',1,'#536dfe','#9d8bff','#0b0d1c'],okyanus:['Okyanus',2,'#0f8fb3','#4ee1d0','#06141c'],orman:['Orman',3,'#1f9d63','#9be15d','#08150f'],gunbatimi:['Gün batımı',5,'#e0567a','#ffb454','#180b14'],altin:['Altın',8,'#a97c18','#ffd166','#120f07']};
const level=()=>Math.floor(xp/100)+1;
const add=(where,pos,html)=>document.querySelector(where).insertAdjacentHTML(pos,html);
const sec=t=>`<div class="section"><h2>${t}</h2></div>`;
const dayBack=i=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-i);return d};

add('#taskInput','afterend','<select id="repeatSel" class="field" aria-label="Tekrar"><option value="">Tek seferlik</option><option value="daily">Her gün</option><option value="weekly">Her hafta</option></select>');
add('#journalInner','afterbegin','<div class="card" style="margin-bottom:12px"><b>Bugün nasılsın?</b><div class="moods" id="moodRow"></div><div class="muted" id="moodHist"></div></div>');
add('#focus','beforeend',sec('Odak sesi')+'<div class="card"><select id="soundSel" class="field" onchange="syncNoise()"><option value="">Sessiz</option><option value="rain">Yağmur</option><option value="white">Beyaz gürültü</option><option value="brown">Derin uğultu</option></select><div class="muted">Sayaç çalışırken duyulur.</div></div>'+sec('Nefes molası')+'<div class="card" style="text-align:center"><div id="orb"></div><p class="muted" id="breathText">4 saniye al, 4 tut, 4 ver.</p><button class="btn secondary" id="breathBtn" onclick="breathe()">Başlat</button></div>');
add('#profile .card','beforeend','<p class="muted" id="mottoText"></p><p id="titleText"></p>');
add('#profile','beforeend',sec('Haftalık rapor')+'<div class="card" id="report"></div>'+sec('Rozetler')+'<div class="grid" id="badges"></div>'+sec('Kişiselleştir')+'<div class="card"><label class="muted">Sözün / motton</label><input id="mottoInput" class="field" maxlength="80"><label class="muted">Günlük görev hedefi</label><input id="goalNum" class="field" type="number" min="1" max="20"><label class="muted">Varsayılan odak süresi (dk)</label><input id="focusNum" class="field" type="number" min="5" max="120"><label class="item"><input type="checkbox" id="morningChk"> Sabah planını göster</label><p><button class="btn" onclick="saveMine()">Kaydet</button> <button class="btn secondary" onclick="$(\'photoFile\').click()">Fotoğraf seç</button> <button class="mini" onclick="me.photo=\'\';saveMe();render()">Fotoğrafı kaldır</button><input id="photoFile" type="file" accept="image/*" hidden onchange="setPhoto(this)"></p><label class="muted">Tema (seviye atladıkça açılır)</label><div id="themes"></div></div>');
add('body','beforeend','<div id="morning" hidden><div class="card"><h2>Günaydın ☀️</h2><p class="muted">Bugünün 3 önemli işi ne?</p><input class="field" maxlength="120" placeholder="1."><input class="field" maxlength="120" placeholder="2."><input class="field" maxlength="120" placeholder="3."><button class="btn" onclick="savePlan()">Güne başla</button> <button class="mini" onclick="closePlan()">Sonra</button></div></div>');

function closePlan(){$('morning').hidden=true;save('planned',date())}
function savePlan(){const v=[...document.querySelectorAll('#morning input')].map(i=>i.value.trim()).filter(Boolean);v.reverse().forEach((text,i)=>tasks.unshift({id:Date.now()+i,text,done:false}));save('tasks',tasks);closePlan();render()}

const baseReward=reward;
reward=function(key,points){if(!awards.includes(key)){const d=log[date()]||(log[date()]={t:0,f:0});if(key[0]==='t')d.t++;if(key[0]==='f')d.f+=points;save('log',log)}baseReward(key,points)};
const baseAdd=addTask;
addTask=function(){const r=$('repeatSel').value,n=tasks.length;baseAdd();if(r&&tasks.length>n){tasks[0].repeat=r;save('tasks',tasks);$('repeatSel').value='';render()}};
function renewTasks(){const limit={daily:fmt(dayBack(0)),weekly:fmt(dayBack(6))};let changed=false;tasks.forEach(t=>{if(t.done&&t.repeat&&(!t.doneOn||t.doneOn<limit[t.repeat])){t.done=false;t.doneOn=null;awards=awards.filter(k=>k!=='t'+t.id);changed=true}});if(changed){save('tasks',tasks);save('awards',awards);render()}}

function setMood(m){moods[date()]=m;save('moods',moods);render()}
function setTheme(k){if(level()<THEMES[k][1])return toast('Seviye '+THEMES[k][1]+' olunca açılır');me.theme=k;saveMe();render()}
function saveMine(){me.motto=$('mottoInput').value.trim();me.goal=Math.min(20,Math.max(1,+$('goalNum').value||3));me.focus=Math.min(120,Math.max(5,+$('focusNum').value||25));me.morning=$('morningChk').checked;saveMe();if(!running)duration(me.focus);render();toast('Kaydedildi')}
async function setPhoto(input){const f=input.files[0];input.value='';if(!f)return;try{const img=await createImageBitmap(f),c=document.createElement('canvas'),s=Math.min(img.width,img.height);c.width=c.height=200;c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,200,200);me.photo=c.toDataURL('image/jpeg',.85);saveMe();render()}catch{toast('Fotoğraf açılamadı')}}

const baseRender=render;
render=function(){baseRender();
 const th=THEMES[me.theme]&&level()>=THEMES[me.theme][1]?THEMES[me.theme]:THEMES.gece,st=document.documentElement.style;
 st.setProperty('--blue',th[2]);st.setProperty('--blue2',th[3]);st.setProperty('--bg',th[4]);document.querySelector('meta[name=theme-color]').content=th[4];
 document.querySelectorAll('#taskList .item').forEach((el,i)=>{const r=tasks[i]?.repeat;if(r)el.querySelector('.itemtext').insertAdjacentHTML('beforeend',` <span class="pill">↻ ${r==='daily'?'her gün':'her hafta'}</span>`)});
 const week=[6,5,4,3,2,1,0].map(i=>{const d=dayBack(i),v=log[fmt(d)]||{t:0,f:0};return{n:d.toLocaleDateString('tr-TR',{weekday:'short'}),t:+v.t||0,f:+v.f||0}}),max=Math.max(1,...week.map(w=>w.t));
 $('report').innerHTML=`<div class="chart">${week.map(w=>`<div><small>${w.t}</small><i style="height:${w.t/max*90+3}px"></i><small>${w.n}</small></div>`).join('')}</div><p class="muted">Bu hafta ${week.reduce((a,w)=>a+w.t,0)} görev, ${week.reduce((a,w)=>a+w.f,0)} dakika odak.</p>`;
 const done=Object.values(log).reduce((a,v)=>a+(+v.t||0),0),best=streak(days),B=[['🌱','İlk adım',done>=1],['⚡','10 görev',done>=10],['🏆','50 görev',done>=50],['🔥','3 gün seri',best>=3],['💎','7 gün seri',best>=7],['🎯','5 hedef adımı',goals.flatMap(g=>g.steps||[]).filter(s=>s.done).length>=5],['🧘','100 dk odak',focusTotal>=100],['✍️','5 günlük',notes.filter(n=>n.kind==='journal').length>=5]];
 B.forEach(b=>{if(b[2]&&!me['b'+b[1]]){me['b'+b[1]]=true;saveMe();setTimeout(()=>toast(b[0]+' Rozet açıldı: '+b[1]),2200)}});
 $('badges').innerHTML=B.map(b=>{const on=b[2]||me['b'+b[1]];return `<div class="card badge ${on?'':'locked'}"><span>${on?b[0]:'🔒'}</span>${b[1]}</div>`}).join('');
 $('moodRow').innerHTML=['😄','🙂','😐','😔','😫'].map(m=>`<button class="mini ${moods[date()]===m?'sel':''}" onclick="setMood('${m}')">${m}</button>`).join('');
 $('moodHist').textContent='Son 7 gün: '+[6,5,4,3,2,1,0].map(i=>moods[fmt(dayBack(i))]||'·').join(' ');
 $('themes').innerHTML=Object.entries(THEMES).map(([k,t])=>`<button class="mini theme ${me.theme===k?'sel':''}" onclick="setTheme('${k}')"><i style="background:linear-gradient(135deg,${t[2]},${t[3]})"></i>${t[0]}${level()<t[1]?' 🔒'+t[1]:''}</button>`).join('');
 $('mottoText').textContent=me.motto;$('titleText').textContent=['Yeni başlayan','Azimli','Düzen ustası','Odak kahramanı','Efsane'][Math.min(4,Math.floor((level()-1)/3))]+' · Seviye '+level()+' · '+xp+' XP';
 $('mottoInput').value=me.motto;$('goalNum').value=me.goal;$('focusNum').value=me.focus;$('morningChk').checked=me.morning;
 if(/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(me.photo))['topAvatar','bigAvatar'].forEach(id=>$(id).innerHTML=`<img class="photo" alt="" src="${me.photo}">`);
 const n=log[date()]?.t||0;$('xpText').textContent+=' · Günlük hedef '+Math.min(n,me.goal)+'/'+me.goal+(n>=me.goal?' ✓':'');
};

let noise=null,breath=null;
function syncNoise(){noise?.stop();noise=null;const kind=$('soundSel').value;if(!running||!kind)return;audio=audio||new AudioContext();audio.resume();const buf=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),a=buf.getChannelData(0);let last=0;for(let i=0;i<a.length;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;a[i]=kind==='brown'?last*3.5:w}const src=audio.createBufferSource(),gain=audio.createGain(),low=audio.createBiquadFilter();src.buffer=buf;src.loop=true;low.type='lowpass';low.frequency.value=kind==='rain'?1800:9000;gain.gain.value=kind==='brown'?.25:.08;src.connect(low).connect(gain).connect(audio.destination);src.start();noise=src}
const baseToggle=toggleTimer,baseReset=resetTimer;
toggleTimer=function(){baseToggle();syncNoise()};resetTimer=function(){baseReset();syncNoise()};
setInterval(()=>{if(noise&&!running)syncNoise()},1000);
function breathe(){if(breath){clearInterval(breath);breath=null;$('orb').className='';$('breathBtn').textContent='Başlat';$('breathText').textContent='4 saniye al, 4 tut, 4 ver.';return}let i=0;const step=()=>{const p=i++%3;$('breathText').textContent=['Nefes al…','Tut…','Nefes ver…'][p];$('orb').className=p<2?'big':''};step();breath=setInterval(step,4000);$('breathBtn').textContent='Durdur'}

document.addEventListener('visibilitychange',()=>{if(!document.hidden){renewTasks();render()}});
renewTasks();render();duration(me.focus);
if(me.morning&&read('planned','')!==date()&&new Date().getHours()<15)setTimeout(()=>$('morning').hidden=false,3000);

// Uygulama kilidi
let appPin=read('appPin',null),hiddenAt=0;
add('body','beforeend','<div id="appLock" hidden><div class="card"><h2>🔒 Çiğit kilitli</h2><input id="appPinEntry" type="password" inputmode="numeric" autocomplete="off" class="field" placeholder="PIN"><button class="btn" onclick="openApp()">Aç</button></div></div>');
add('#pinBtn','beforebegin','<button class="btn secondary" id="appPinBtn" onclick="setAppPin()"></button> ');
const lockLabel=()=>$('appPinBtn').textContent=appPin?'Uygulama kilidini kaldır':'Uygulamayı kilitle';
const lockApp=()=>{if(appPin){$('appLock').hidden=false;document.activeElement?.blur()}};
async function openApp(){if(await hash($('appPinEntry').value)!==appPin)return toast('PIN yanlış');$('appPinEntry').value='';$('appLock').hidden=true}
async function setAppPin(){const v=prompt(appPin?'Kaldırmak için mevcut PIN':'Yeni PIN (en az 4 rakam). Unutursan uygulama açılamaz, önce yedek al.');if(v===null)return;if(appPin){if(await hash(v)!==appPin)return toast('PIN yanlış');appPin=null}else{if(!/^\d{4,}$/.test(v))return toast('En az 4 rakam gir');if(prompt('PIN\'i tekrar yaz')!==v)return toast('PIN\'ler eşleşmedi');appPin=await hash(v)}save('appPin',appPin);lockLabel();toast(appPin?'Uygulama kilitlendi':'Kilit kaldırıldı')}
$('appPinEntry').addEventListener('keydown',e=>{if(e.key==='Enter')openApp()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else if(Date.now()-hiddenAt>30000)lockApp()});
lockLabel();lockApp();
