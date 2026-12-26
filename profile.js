// Çiğmojiler (uygulamaya özel) ve yeni profil özellikleri
const eye=(x,y)=>`<circle cx="${x}" cy="${y}" r="5" fill="#15173a"/>`,line=d=>`<path d="${d}" fill="none" stroke="#15173a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
const EMO={
 harika:['Harika','#ffe27a','#ff9f43',line('M28 42q7-9 14 0M58 42q7-9 14 0')+'<path d="M30 56h40q-4 22-20 22t-20-22z" fill="#15173a"/>'],
 mutlu:['Mutlu','#9df5c4','#2fc48d',eye(36,43)+eye(64,43)+line('M34 60q16 15 32 0')],
 sakin:['Sakin','#a9d4ff','#5b8cff',line('M29 44q7 5 14 0M57 44q7 5 14 0M40 63q10 6 20 0')],
 uzgun:['Üzgün','#c9c4ff','#7d6ee8',eye(36,45)+eye(64,45)+line('M36 68q14-13 28 0')+'<path d="M70 52q9 13 0 15t0-15z" fill="#bfe9ff"/>'],
 yorgun:['Yorgun','#e2c2d6','#a7799c',line('M29 45h14M57 45h14M38 65q6-5 12 0t12 0')+'<text x="72" y="28" font-size="17" font-weight="900" fill="#fff">z</text>'],
 ates:['Ateşli','#ffc46b','#ff4f6d','<path d="M50 3q17 15 7 28-3-9-9-10-1 10-10 11-6-14 12-29z" fill="#fff2a8"/>'+eye(36,49)+eye(64,49)+line('M35 64q15 12 30 0')],
 odak:['Odakta','#8ef0f0','#2b9fd6',line('M28 34l15 6M72 34l-15 6')+eye(37,48)+eye(63,48)+line('M40 66h20')],
 ask:['Bayıldım','#ffb3d1','#ff5c93','<path d="M36 52l-9-9q-3-9 5-9 3 0 4 4 1-4 4-4 8 0 5 9zM64 52l-9-9q-3-9 5-9 3 0 4 4 1-4 4-4 8 0 5 9z" fill="#b5124f"/>'+line('M35 63q15 13 30 0')]};
const grad=k=>`<linearGradient id="e-${k}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${EMO[k][1]}"/><stop offset="1" stop-color="${EMO[k][2]}"/></linearGradient>`;
// Renk geçişleri tek yerde durur; gizli sayfalardaki kopyalar diğerlerini boş bırakıyordu
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.keys(EMO).map(grad).join('')}</defs></svg>`);
const emoSvg=(k,alone)=>{const e=EMO[k];return `<svg xmlns="http://www.w3.org/2000/svg" class="emo" viewBox="0 0 100 112" role="img" aria-label="${e[0]}">${alone?`<defs>${grad(k)}</defs>`:''}<circle cx="50" cy="50" r="44" fill="url(#e-${k})"/><path d="M52 93l-3 8q14-2 10 5-2 4-13 3" fill="none" stroke="${e[2]}" stroke-width="6" stroke-linecap="round"/>${e[3]}</svg>`};
const MOOD={'😄':'harika','🙂':'mutlu','😐':'sakin','😔':'uzgun','😫':'yorgun'};
const FRAMES={yok:['Sade',1,'transparent'],mavi:['Safir',2,'linear-gradient(135deg,#536dfe,#4ee1d0)'],gunes:['Güneş',4,'linear-gradient(135deg,#ffd166,#ff5c93)'],aurora:['Aurora',6,'conic-gradient(#4ee1a0,#536dfe,#c77dff,#4ee1a0)'],kral:['Efsane',10,'conic-gradient(#ffe89a,#a97c18,#ffe89a,#a97c18,#ffe89a)']};
let capsules=read('capsules',[]);

add('#profile .card','beforeend','<div id="statusLine"></div><div class="pstats" id="pstats"></div><button class="btn secondary" onclick="shareCard()">Profil kartımı paylaş</button>');
document.querySelector('#profile .card').insertAdjacentHTML('afterend',
 sec('Günün sandığı')+'<div class="card" style="text-align:center"><div id="chest">🎁</div><button class="btn" id="chestBtn" onclick="openChest()">Sandığı aç</button></div>'+
 sec('Haftanın meydan okumaları')+'<div class="card" id="quests"></div>'+
 sec('Çiğmojilerin')+'<div class="card"><p class="muted">Şu anki halin</p><div class="emos" id="statusPick"></div><p class="muted">Avatarın</p><div class="emos" id="avatarPick"></div><p class="muted">Avatar çerçevesi</p><div id="framePick"></div></div>'+
 sec('Zaman kapsülü')+'<div class="card"><p class="muted">Gelecekteki kendine bir mektup yaz. Seçtiğin güne kadar açılmaz.</p><textarea id="capText" class="field" maxlength="2000" placeholder="Sevgili gelecekteki ben..."></textarea><input id="capDate" type="date" class="field" aria-label="Açılış tarihi"><button class="btn" onclick="addCapsule()">Kapsülü kapat 🔒</button><div id="capList"></div></div>');

const weekStart=()=>{const d=dayBack(0);d.setDate(d.getDate()-(d.getDay()+6)%7);return fmt(d)};
function quests(){const from=weekStart(),w=Object.entries(log).filter(([d])=>d>=from).map(([,v])=>v);return[['gorev','10 görev tamamla',w.reduce((a,v)=>a+(+v.t||0),0),10,40],['odak','60 dakika odaklan',w.reduce((a,v)=>a+(+v.f||0),0),60,40],['ruh','4 gün ruh halini işaretle',Object.keys(moods).filter(d=>d>=from).length,4,30]]}
function claim(id){const q=quests().find(x=>x[0]===id);if(q[2]>=q[3])reward('q'+id+weekStart(),q[4])}
function openChest(){if(awards.includes('c'+date()))return;reward('c'+date(),5+Math.floor(Math.random()*21))}
function setStatus(k){me.status=me.status===k?'':k;saveMe();render()}
function setAvatar(k){me.emo=me.emo===k?'':k;me.photo='';saveMe();render()}
function setFrame(k){if(level()<FRAMES[k][1])return toast('Seviye '+FRAMES[k][1]+' olunca açılır');me.frame=k;saveMe();render()}
function addCapsule(){const text=$('capText').value.trim(),open=$('capDate').value;if(!text)return toast('Önce mektubunu yaz');if(!open||open<=date())return toast('İleri bir tarih seç');capsules.push({id:Date.now(),text,open,made:date()});save('capsules',capsules);$('capText').value=$('capDate').value='';render();toast('Kapsül kapatıldı 🔒')}
function delCapsule(id){if(!confirm('Bu kapsül silinsin mi?'))return;capsules=capsules.filter(c=>c.id!==id);save('capsules',capsules);render()}

async function shareCard(){const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#2a2b66');g.addColorStop(1,'#090b19');x.fillStyle=g;x.fillRect(0,0,1080,1350);
 const img=new Image();img.src=me.photo||'data:image/svg+xml,'+encodeURIComponent(emoSvg(EMO[me.emo]?me.emo:'mutlu',true).replace('<svg ','<svg width="500" height="560" '));await img.decode();
 me.photo?x.drawImage(img,315,170,450,450):x.drawImage(img,315,150,450,504);
 x.textAlign='center';x.fillStyle='#fff';x.font='900 72px system-ui';x.fillText(profile.name,540,780,960);x.font='500 42px system-ui';x.fillStyle='#b5c1ff';x.fillText('Seviye '+level()+' · '+xp+' XP',540,860);x.fillText('🔥 '+streak(days)+' gün seri',540,930);x.fillText(me.motto||'',540,1040,900);x.font='900 48px system-ui';x.fillStyle='#8ea2ff';x.fillText('Ç İ Ğ İ T',540,1260);
 c.toBlob(async b=>{const file=new File([b],'cigit-profil.png',{type:'image/png'});try{if(navigator.canShare?.({files:[file]}))return await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)})}

const prevRender=render;
render=function(){prevRender();
 if(!me.photo&&EMO[me.emo])['topAvatar','bigAvatar'].forEach(id=>$(id).innerHTML=emoSvg(me.emo));
 const fr=FRAMES[me.frame]&&level()>=FRAMES[me.frame][1]?me.frame:'yok';['topAvatar','bigAvatar'].forEach(id=>$(id).style.boxShadow='');$('bigAvatar').style.outline='';
 $('bigAvatar').dataset.frame=fr;$('bigAvatar').style.setProperty('--frame',FRAMES[fr][2]);
 $('statusLine').innerHTML=EMO[me.status]?`${emoSvg(me.status)} <span>${EMO[me.status][0]}</span>`:'';
 const done=Object.values(log).reduce((a,v)=>a+(+v.t||0),0);
 $('pstats').innerHTML=[[done,'görev'],[focusTotal,'odak dk'],[streak(days),'gün seri'],[typeof mems==='undefined'?0:mems.length,'hatıra']].map(s=>`<div><b>${s[0]}</b><small>${s[1]}</small></div>`).join('');
 const opened=awards.includes('c'+date());$('chestBtn').disabled=opened;$('chestBtn').textContent=opened?'Yarın yine gel':'Sandığı aç';$('chest').textContent=opened?'✨':'🎁';
 $('quests').innerHTML=quests().map(q=>{const got=awards.includes('q'+q[0]+weekStart());return `<div class="item"><div style="flex:1"><b>${q[1]}</b><div class="bar" style="margin:7px 0"><i style="width:${Math.min(100,q[2]/q[3]*100)}%"></i></div><div class="muted">${Math.min(q[2],q[3])}/${q[3]} · +${q[4]} XP</div></div><button class="mini" ${got||q[2]<q[3]?'disabled':''} onclick="claim('${q[0]}')">${got?'✓ Alındı':'Al'}</button></div>`}).join('');
 const pick=(fn,cur)=>Object.keys(EMO).map(k=>`<button class="${cur===k?'sel':''}" onclick="${fn}('${k}')" title="${EMO[k][0]}">${emoSvg(k)}</button>`).join('');
 $('statusPick').innerHTML=pick('setStatus',me.status);$('avatarPick').innerHTML=pick('setAvatar',me.emo);
 $('framePick').innerHTML=Object.entries(FRAMES).map(([k,f])=>`<button class="mini theme ${fr===k?'sel':''}" onclick="setFrame('${k}')">${f[0]}${level()<f[1]?' 🔒'+f[1]:''}</button>`).join('');
 $('capList').innerHTML=[...capsules].sort((a,b)=>a.open.localeCompare(b.open)).map(c=>`<div class="item"><div style="flex:1"><b>${c.open<=date()?'📬':'🔒'} ${esc(c.open)}</b><div class="muted" style="white-space:pre-wrap">${c.open<=date()?esc(c.text):Math.ceil((new Date(c.open)-new Date(date()))/864e5)+' gün kaldı'}</div></div><button class="mini" onclick="delCapsule(${c.id})">✕</button></div>`).join('');
 $('moodRow').innerHTML=Object.entries(MOOD).map(([m,k])=>`<button class="mini ${moods[date()]===m?'sel':''}" onclick="setMood('${m}')">${emoSvg(k)}</button>`).join('');
 $('moodHist').innerHTML='Son 7 gün: '+[6,5,4,3,2,1,0].map(i=>{const k=MOOD[moods[fmt(dayBack(i))]];return k?emoSvg(k):'·'}).join(' ');
};
render();
