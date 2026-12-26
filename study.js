// Öğrenci özellikleri: sınav sayacı, ders bazlı odak, haftalık kart, büyüyen Çiğo, açılış turu
const SUBJECTS=['Matematik','Türkçe','Fen','Sosyal','İngilizce','Diğer'];
let study=read('study',{}),subject='Diğer',endAt=0;
add('#home .hero','afterend','<div class="card" id="examCard"></div><div class="card" id="pet"></div>');
add('#focus .timer','afterbegin',`<select id="subjectSel" class="field" aria-label="Ders">${SUBJECTS.map(s=>`<option>${s}</option>`).join('')}</select>`);
add('#focus','beforeend',sec('Ders raporu (bu hafta)')+'<div class="card" id="subjectReport"></div><p><button class="btn" onclick="shareWeek()">Haftamı paylaş 📤</button></p>');
add('#profile','beforeend',sec('Sınav sayacı')+'<div class="card"><input id="examName" class="field" placeholder="Sınavın adı (ör. YKS)" maxlength="30"><input id="examDate" type="date" class="field" aria-label="Sınav tarihi"><button class="btn" onclick="saveExam()">Kaydet</button></div><p style="text-align:center"><button class="mini" onclick="startTour()">Tanıtımı göster</button> <a class="mini" href="privacy.html">Gizlilik</a></p>');
$('examName').value=me.exam||'';$('examDate').value=me.examDate||'';
function saveExam(){me.exam=$('examName').value.trim();me.examDate=$('examDate').value;saveMe();render();toast('Sayaç güncellendi')}

// Sayaç bitiş saatine göre çalışır; ekran kapalıyken de doğru kalır
function tick(){if(!running)return;secs=Math.max(0,Math.ceil((endAt-Date.now())/1000));displayClock();if(secs)return;clearInterval(interval);running=false;const min=Math.round(initial/60);focusTotal+=min;save('focus',focusTotal);const d=study[date()]||(study[date()]={});d[subject]=(d[subject]||0)+min;save('study',study);reward('f'+Date.now(),min);secs=initial;displayClock();$('timerBtn').textContent='Başlat';$('timerStatus').textContent='Oturum tamamlandı!';$('subjectSel').disabled=false;syncNoise();render();toast(subject+': '+min+' dk tamamlandı 🎉')}
toggleTimer=function(){if(running){tick();if(!running)return;clearInterval(interval);running=false;$('timerBtn').textContent='Devam et';$('timerStatus').textContent='Duraklatıldı.'}else{subject=$('subjectSel').value;$('subjectSel').disabled=true;running=true;endAt=Date.now()+secs*1000;interval=setInterval(tick,500);$('timerBtn').textContent='Duraklat';$('timerStatus').textContent=subject+' zamanı.'}syncNoise()};
const oldReset=resetTimer;resetTimer=function(){oldReset();$('subjectSel').disabled=false};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});

function weekData(){const from=weekStart(),by={};Object.entries(study).filter(([d])=>d>=from).forEach(([,v])=>SUBJECTS.forEach(s=>{if(v[s])by[s]=(by[s]||0)+(+v[s]||0)}));const min=Object.values(by).reduce((a,b)=>a+b,0),done=Object.entries(log).filter(([d])=>d>=from).reduce((a,[,v])=>a+(+v.t||0),0);return{by,min,done}}
const hm=m=>m>=60?Math.floor(m/60)+' sa '+(m%60)+' dk':m+' dk';
async function shareWeek(){const w=weekData(),c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#323a8f');g.addColorStop(1,'#090b19');x.fillStyle=g;x.fillRect(0,0,1080,1350);x.textAlign='center';x.fillStyle='#b5c1ff';x.font='600 46px system-ui';x.fillText('Bu hafta çalıştım',540,170);x.fillStyle='#fff';x.font='900 130px system-ui';x.fillText(hm(w.min),540,330,980);x.font='600 46px system-ui';x.fillText(w.done+' görev · 🔥 '+streak(days)+' gün seri',540,430);
 const rows=Object.entries(w.by).sort((a,b)=>b[1]-a[1]),max=rows[0]?.[1]||1;x.textAlign='left';rows.forEach(([s,m],i)=>{const y=540+i*105;x.fillStyle='#fff';x.font='600 38px system-ui';x.fillText(s+' · '+hm(m),100,y);x.fillStyle='#8ea2ff';x.fillRect(100,y+18,Math.max(12,880*m/max),22)});x.textAlign='center';x.fillStyle='#8ea2ff';x.font='900 48px system-ui';x.fillText('Ç İ Ğ İ T',540,1265);
 c.toBlob(async b=>{const file=new File([b],'cigit-haftam.png',{type:'image/png'});try{if(navigator.canShare?.({files:[file]}))return await navigator.share({files:[file],text:'Çiğit ile haftam: https://etzelskyblue-code.github.io/Nexus/'})}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)})}

const STAGES=[[0,'Yumurta Çiğo','sakin',40],[100,'Minik Çiğo','mutlu',52],[300,'Meraklı Çiğo','harika',64],[800,'Azimli Çiğo','odak',76],[2000,'Efsane Çiğo','ates',88]];
const oldRender=render;
render=function(){oldRender();
 let i=STAGES.length-1;while(xp<STAGES[i][0])i--;const s=STAGES[i],next=STAGES[i+1];
 $('pet').innerHTML=`<div class="petArt" style="--s:${s[3]}px">${emoSvg(s[2])}</div><div style="flex:1"><b>${s[1]}</b><div class="bar" style="margin:7px 0"><i style="width:${next?(xp-s[0])/(next[0]-s[0])*100:100}%"></i></div><div class="muted">${next?'Büyümesine '+(next[0]-xp)+' XP':'En büyük haline ulaştı 👑'}</div></div>`;
 const left=me.examDate?Math.round((new Date(me.examDate)-new Date(date()))/864e5):-1;
 $('examCard').innerHTML=left<0?'<button class="mini" onclick="go(\'profile\');$(\'examName\').scrollIntoView()">🎓 Sınav sayacı ekle</button>':`<b class="days">${left||'🍀'}</b><span>${left?'gün kaldı · ':'Bugün: '}${esc(me.exam||'Sınav')}${left?'':'. Başarılar!'}</span>`;
 const w=weekData(),rows=Object.entries(w.by).sort((a,b)=>b[1]-a[1]);
 $('subjectReport').innerHTML=rows.length?rows.map(([n,m])=>`<div class="item" style="display:block"><b>${n}</b> <span class="muted">${hm(m)}</span><div class="bar" style="margin-top:6px"><i style="width:${m/rows[0][1]*100}%"></i></div></div>`).join(''):'<p class="muted">Bir ders seçip odak oturumu tamamla.</p>';
};

const SLIDES=[['harika','Çiğit’e hoş geldin','Ders çalışmayı oyuna çevir: görev yap, XP kazan, Çiğo’nu büyüt.'],['odak','Odaklan','Dersini seç, sayacı başlat. Raporun kendiliğinden oluşsun.'],['ates','Hedefini belirle','İstersen adını ve sınavını yaz. Sonradan da değiştirebilirsin.']];
let slide=0;
add('body','beforeend','<div id="tour" hidden><div class="card" id="tourCard"></div></div>');
function drawTour(){const s=SLIDES[slide];$('tourCard').innerHTML=`${emoSvg(s[0])}<h2>${s[1]}</h2><p class="muted">${s[2]}</p>${slide===2?'<input id="tName" class="field" placeholder="Adın" maxlength="30"><input id="tExam" class="field" placeholder="Sınavın (ör. YKS)" maxlength="30"><input id="tDate" type="date" class="field" aria-label="Sınav tarihi">':''}<button class="btn" onclick="nextSlide()">${slide===2?'Başla':'İleri'}</button> <button class="mini" onclick="endTour()">Atla</button>`}
function startTour(){slide=0;drawTour();$('tour').hidden=false}
function endTour(){$('tour').hidden=true;me.toured=true;saveMe()}
function nextSlide(){if(slide<2){slide++;return drawTour()}const n=$('tName').value.trim();if(n){profile.name=n;save('profile',profile)}if($('tExam').value.trim())me.exam=$('tExam').value.trim();if($('tDate').value)me.examDate=$('tDate').value;$('examName').value=me.exam||'';$('examDate').value=me.examDate||'';endTour();render()}

render();
// Tur yalnızca yeni kullanıcıya gösterilir
if(!me.toured){if(tasks.length||xp||notes.length){me.toured=true;saveMe()}else{save('planned',date());startTour()}}
