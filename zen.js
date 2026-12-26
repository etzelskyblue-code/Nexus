// Görev kutusu, işaretleme efektleri ve Nefes sayfası
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
add('#taskInput','afterend','<select id="prioSel" class="field" aria-label="Öncelik"><option value="0">Normal</option><option value="1">⭐ Önemli</option><option value="2">🔥 Acil</option></select>');
add('#taskList','beforebegin','<div class="taskHead"><b id="taskCount"></b><div class="bar"><i id="taskBar"></i></div></div>');
const addBefore=addTask;
addTask=function(){const p=+$('prioSel').value,n=tasks.length;addBefore();if(p&&tasks.length>n){tasks[0].p=p;save('tasks',tasks);$('prioSel').value='0';render()}};

let tap={x:innerWidth/2,y:innerHeight/2},fresh=0;
addEventListener('pointerdown',e=>tap={x:e.clientX,y:e.clientY},true);
function burst(x,y){if(calm)return;const box=document.createElement('div');box.className='burst';box.style.left=x+'px';box.style.top=y+'px';
 const col=['#ffd166','#4ee1a0','#ff6b8a','#8ea2ff','#c77dff'];
 box.innerHTML='<i class="ripple"></i><i class="ripple two"></i><b>+10 XP</b>'+Array.from({length:22},(_,i)=>{const a=i/22*Math.PI*2,r=45+Math.random()*60;return `<span style="--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px;--c:${col[i%5]}">${i%3?'':'✦'}</span>`}).join('');
 document.body.appendChild(box);setTimeout(()=>box.remove(),1100)}
const toggleBefore=taskToggle;
taskToggle=function(id){const t=tasks.find(x=>x.id===id),finishing=t&&!t.done;if(finishing)fresh=id;toggleBefore(id);if(finishing){burst(tap.x,tap.y);if(!openTasks().length)setTimeout(()=>{confetti(200);toast('👑 Bütün görevler bitti!')},700)}};

const renderBefore=render;
render=function(){renderBefore();
 document.querySelectorAll('#taskList .item').forEach((el,i)=>{const t=tasks[i];if(!t)return;el.classList.add('task','p'+(t.p||0));if(t.id===fresh){el.classList.add('justDone');fresh=0}});
 const done=tasks.filter(t=>t.done).length;$('taskCount').textContent=done+' / '+tasks.length+' tamam';$('taskBar').style.width=(tasks.length?done/tasks.length*100:0)+'%'};

// Nefes
const TECH={kutu:['Kutu nefesi','Odaklanmak için',[['Al',4],['Tut',4],['Ver',4],['Bekle',4]]],uyku:['4-7-8','Gevşemek ve uyumak için',[['Al',4],['Tut',7],['Ver',8]]],sakin:['Sakinleş','Stresi azaltmak için',[['Al',4],['Ver',6]]]};
let tech='kutu',mins=1,br=null,brDone=read('breathMin',0);
add('main','beforeend',`<section class="page" id="breath"><div class="muted">SAKİN ALAN</div><h1>Nefes<span class="gradient">.</span></h1>
<div class="zen"><div class="halo" id="halo"><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="102"/><circle id="brRing" cx="110" cy="110" r="102" pathLength="100"/></svg><div id="brOrb"></div><div class="zenText"><b id="brWord">Hazır mısın?</b><span id="brCount"></span></div></div><button class="btn zenBtn" id="brBtn" onclick="breathStart()">Başla</button><div class="muted" id="brLeft"></div></div>
<div class="section"><h2>Teknik</h2></div><div id="techs"></div><div class="section"><h2>Süre</h2></div><div class="presetRow" id="lens"></div><div class="card" style="margin-top:14px" id="brStats"></div><p class="muted">Rahat otur, zorlamadan nefes al. Başın dönerse bırak ve normal nefesine dön.</p></section>`);
function drawZen(){$('techs').innerHTML=Object.entries(TECH).map(([k,v])=>`<button class="card tech ${k===tech?'sel':''}" onclick="pickTech('${k}')"><b>${v[0]}</b><span class="muted">${v[1]} · ${v[2].map(p=>p[1]).join('-')}</span></button>`).join('');
 $('lens').innerHTML=[1,3,5].map(m=>`<button class="mini ${m===mins?'sel':''}" onclick="pickLen(${m})">${m} dk</button>`).join('');$('brStats').innerHTML=`🫧 Toplam <b>${+brDone||0}</b> dakika nefes molası`}
function pickTech(k){breathStop();tech=k;drawZen()}
function pickLen(m){breathStop();mins=m;drawZen()}
function breathStop(msg){if(!br)return;clearInterval(br.id);br=null;$('brOrb').style.cssText='';$('brRing').style.strokeDashoffset=100;$('brWord').textContent=msg||'Hazır mısın?';$('brCount').textContent='';$('brLeft').textContent='';$('brBtn').textContent='Başla'}
function breathStart(){if(br)return breathStop();const steps=TECH[tech][2],start=Date.now(),total=mins*60;let last=-1;$('brBtn').textContent='Bitir';
 const frame=()=>{const t=(Date.now()-start)/1000,cycle=steps.reduce((a,s)=>a+s[1],0);
  if(t>=total&&t%cycle<.3||t>=total+cycle){brDone=(+brDone||0)+mins;save('breathMin',brDone);breathStop('Harika 🌿');chime([392,523,659]);drawZen();return}
  let p=t%cycle,i=0;while(p>=steps[i][1])p-=steps[i++][1];const[name,len]=steps[i],phase=Math.floor(t/cycle)*steps.length+i;
  if(phase!==last){last=phase;$('brWord').textContent=name;navigator.vibrate?.(30);chime([name==='Al'?523:name==='Ver'?392:440]);if(name==='Al'||name==='Ver'){$('brOrb').style.transition=`transform ${len}s ease-in-out`;$('brOrb').style.transform=`scale(${name==='Al'?1.55:.85})`}}
  $('brCount').textContent=Math.ceil(len-p);$('brRing').style.strokeDashoffset=Math.max(0,100-t/total*100);const left=Math.max(0,Math.ceil(total-t));$('brLeft').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' kaldı'};
 br={id:setInterval(frame,200)};frame()}
const goBefore=go;
go=function(id,fromPop){if(id!=='breath')breathStop();goBefore(id,fromPop)};
drawZen();render();
