// Bildirimler (sunucusuz) ve ana sayfadaki görev kartları
let notifyOn=read('notify',false),sent=read('sent',{});
add('#pinBtn','beforebegin','<button class="btn secondary" id="notifyBtn" onclick="toggleNotify()"></button> ');
const canNotify=()=>notifyOn&&'Notification' in window&&Notification.permission==='granted';
async function notify(title,body,tag){if(!canNotify())return;const o={body,tag,icon:'icon-512.png',badge:'icon-512.png'};try{const r=await navigator.serviceWorker?.getRegistration();if(r)return await r.showNotification(title,o);new Notification(title,o)}catch{}}
async function background(on){try{const c=await caches.open('cigit-settings');on?await c.put('notify',new Response('1')):await c.delete('notify');const r=await navigator.serviceWorker.ready;if(!r.periodicSync)return;on?await r.periodicSync.register('cigit-daily',{minInterval:20*36e5}):await r.periodicSync.unregister('cigit-daily')}catch{}}
async function toggleNotify(){if(notifyOn){notifyOn=false;save('notify',false);background(false);return notifyLabel()}
 if(!('Notification' in window))return toast('Bu cihaz bildirimleri desteklemiyor');
 if(await Notification.requestPermission()!=='granted')return toast('İzin verilmedi. Telefon ayarlarından Çiğit bildirimlerini aç.');
 notifyOn=true;save('notify',true);background(true);notifyLabel();notify('Çiğit bildirimleri açık 🔔','Planlarını ve odak sürelerini haber vereceğim.','test')}
function notifyLabel(){$('notifyBtn').textContent=notifyOn?'🔔 Bildirimler: açık':'🔕 Bildirimleri aç'}
function once(key,title,body){if(!canNotify()||sent[key]===date())return;sent[key]=date();Object.keys(sent).forEach(k=>{if(sent[k]!==date())delete sent[k]});save('sent',sent);notify(title,body,key)}
function checkReminders(){const now=new Date(),hm2=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),mins=t=>+t.slice(0,2)*60+ +t.slice(3);
 agenda.filter(a=>a.date===date()&&a.time).forEach(a=>{const d=mins(a.time)-mins(hm2);if(d<=10&&d>=-5)once('a'+a.id,'📅 '+a.time+' · '+a.text,d>0?d+' dakika sonra':'Zamanı geldi')});
 const open=tasks.filter(t=>!t.done).length;if(now.getHours()>=19&&open)once('evening','🔥 Serini koru',open+' görev seni bekliyor.')}
const finishBefore=reward;reward=function(key,points){finishBefore(key,points);if(key[0]==='f'&&document.hidden)notify('⏱ Odak tamamlandı',points+' dakika bitti. Kısa bir mola ver.','focus')};
setInterval(checkReminders,30000);

// Sıradakiler: Görevler sayfasındaki kartlarla aynı görünüm ve efekt
const homeBefore=render;
render=function(){homeBefore();const plans=agenda.filter(a=>a.date===date()),next=openTasks().slice(0,3);
 $('todayList').innerHTML=(plans.map(a=>`<div class="item task"><span class="pill">${esc(a.time||'PLAN')}</span><div class="itemtext" style="flex:1">${esc(a.text)}</div></div>`).join('')+next.map(t=>`<div class="item task p${[1,2].includes(t.p)?t.p:0}"><input type="checkbox" aria-label="Tamamla" onchange="taskToggle(${t.id})"><div class="itemtext" style="flex:1">${esc(t.text)}</div></div>`).join(''))||'<p class="muted">Her şey tamam. Yeni bir görev ekle.</p>'};
notifyLabel();render();setTimeout(checkReminders,3000);
