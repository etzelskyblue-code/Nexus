// NOVA 2.0: cihazda çalışan, kural tabanlı asistan. Hiçbir mesaj dışarı gönderilmez.
const plain=s=>s.toLocaleLowerCase('tr-TR').replace(/[çğıöşüâî]/g,c=>({ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u',â:'a',î:'i'}[c])).replace(/\s+/g,' ').trim();
let pending=null;
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
const openTasks=()=>tasks.filter(t=>!t.done);
const DAYNAMES=['pazar','pazartesi','sali','carsamba','persembe','cuma','cumartesi'];

function newTask(text){tasks.unshift({id:Date.now(),text:text.slice(0,120),done:false});save('tasks',tasks);render();return `✅ "${text}" görevlere eklendi.`}
function newPlan(q){let day=dayBack(0),time='';const s=plain(q);
 const dm=s.match(/\b(\d{1,2})[./](\d{1,2})(?:[./](\d{4}))?\b/),wd=[...DAYNAMES].sort((a,b)=>b.length-a.length).find(n=>new RegExp('\\b'+n+'\\b').test(s));
 if(/\byarin\b/.test(s))day=dayBack(-1);
 else if(dm){const y=+dm[3]||day.getFullYear(),d=new Date(y,dm[2]-1,+dm[1],12);if(d.getMonth()!==dm[2]-1)return 'Bu tarihi anlayamadım. Örnek: 15.01 saat 14:00 deneme sınavı ekle.';if(!dm[3]&&fmt(d)<date())d.setFullYear(y+1);day=d}
 else if(wd)day=dayBack(-((DAYNAMES.indexOf(wd)-day.getDay()+7)%7||7));
 const tm=s.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/)||s.match(/\bsaat ([01]?\d|2[0-3])()\b/);if(tm)time=tm[1].padStart(2,'0')+':'+(tm[2]||'00');
 const drop=/^(bugün|yarın|pazar(tesi)?|salı|çarşamba|perşembe|cuma(rtesi)?|günü|saat|ajandaya|ajandama|ajanda|randevu|plana|ekle|hatırlat|bana|\d{1,2}[./]\d{1,2}([./]\d{4})?|([01]?\d|2[0-3]):[0-5]\d('?[dt][ea])?)$/;
 const words=q.split(/\s+/),text=words.filter((w,i)=>{const l=w.toLocaleLowerCase('tr-TR').replace(/[:,]$/,'');return !drop.test(l)&&!(i&&plain(words[i-1])==='saat'&&/^\d/.test(l))}).join(' ').trim();
 if(!text)return 'Ne ekleyeyim? Örnek: yarın 15:00 matematik denemesi ajandaya ekle';
 agenda.push({id:Date.now(),text:text.slice(0,120),date:fmt(day),time});save('agenda',agenda);render();return `📅 "${text}" ajandaya eklendi: ${fmt(day)} ${time}`}
function startFocus(min,sub){if(running)return 'Sayaç zaten çalışıyor. Önce onu durdur.';min=Math.min(120,Math.max(1,min));duration(min);if(sub)$('subjectSel').value=sub;const name=$('subjectSel').value;toggleTimer();setTimeout(()=>go('focus'),900);return `⏱ ${name} için ${min} dakikalık oturum başladı. Başarılar!`}
function leastStudied(){const w=weekData().by;return SUBJECTS.filter(s=>s!=='Diğer').sort((a,b)=>(w[a]||0)-(w[b]||0))}
function studyPlan(hours){const blocks=Math.min(10,Math.max(1,Math.round(hours*2))),order=leastStudied();pending={min:25,sub:order[0]};
 return `📚 ${hours} saatlik plan (25 dk çalışma + 5 dk mola):\n`+Array.from({length:blocks},(_,i)=>`${i+1}. ${order[i%order.length]}${(i+1)%4===0?'  → sonra 15 dk uzun mola':''}`).join('\n')+`\n\nBu hafta en az ${order[0]} çalıştığın için onunla başladım. "Başlat" yazarsan sayacı açarım.`}
function analysis(){const w=weekData(),n=log[date()]?.t||0,lines=[`📊 Bu hafta: ${hm(w.min)} odak, ${w.done} görev.`,`🔥 Seri: ${streak(days)} gün · Seviye ${level()}`,`Bugün: ${n}/${me.goal} görev hedefi, ${openTasks().length} bekleyen görev.`];
 const moodLow=[0,1,2].filter(i=>['😔','😫'].includes(moods[fmt(dayBack(i))])).length;
 if(moodLow>=2)lines.push('Son günlerde zorlanmış görünüyorsun. Hedefi küçültmek ve güvendiğin biriyle konuşmak iyi gelebilir.');
 else if(!w.min)lines.push('Öneri: Bu hafta henüz odak yok. 15 dakikalık küçük bir oturumla başla.');
 else lines.push('Öneri: En az zaman ayırdığın ders '+leastStudied()[0]+'. Bugün ona bir blok ayır.');return lines.join('\n')}
function nextStep(){const plan=agenda.filter(a=>a.date===date()).sort((a,b)=>(a.time||'').localeCompare(b.time||''))[0],t=openTasks().at(-1),sub=leastStudied()[0];pending={min:25,sub};
 return (plan?`📅 Bugünkü planın: ${plan.time||''} ${plan.text}\n`:'')+(t?`🎯 Sıradaki işin: "${t.text}" (en uzun süredir bekleyen).`:`🎯 Bekleyen görevin yok. ${sub} için bir blok iyi olur.`)+'\n"Başlat" dersen 25 dakikalık sayacı açarım.'}

function smart(q){const s=plain(q);let m;
 if(/intihar|olmek istiyorum|yasamak istemiyorum|kendime zarar|kendimi oldur|canima kiy/.test(s)){pending=null;return 'Bunu yazdığın için teşekkür ederim. Yaşadığın şey ciddi ve bunu tek başına taşımak zorunda değilsin. Kendine zarar verme ihtimalin varsa ya da tehlikedeysen hemen 112\'yi ara veya en yakın acile git. Şimdi güvendiğin birine “Yalnız kalmak istemiyorum, yanıma gel” diye yaz ya da onu ara. Ben bir uygulamayım; yanında gerçek bir insan olmalı.'}
 if(pending&&/^(baslat|evet|olur|tamam|hadi)\b/.test(s)){const p=pending;pending=null;return startFocus(p.min,p.sub)}
 if(m=q.match(/^\s*(?:görev ekle|yeni görev)\s*[:\-]?\s+(.+)$/i)||q.match(/^\s*(.+?)\s+(?:görevi(?:ni)? ekle|görev olarak ekle|görevlere ekle)\s*$/i))return newTask(m[1].trim());
 if(/(ajanda|randevu|plana).*ekle|\bhatirlat$|\bbana .*hatirlat/.test(s))return newPlan(q);
 if(m=s.match(/^(.+?) (?:gorevi(?:ni)? )?(?:tamamlandi|tamamla|bitti|bitirdim|yaptim)$/)){const found=openTasks().filter(t=>plain(t.text).includes(m[1]));if(found.length===1){taskToggle(found[0].id);return `🎉 "${found[0].text}" tamamlandı. ${openTasks().length} görev kaldı.`}if(found.length>1)return 'Birden fazla görev eşleşti:\n'+found.map(t=>'• '+t.text).join('\n')+'\nBiraz daha açık yazar mısın?'}
 const sub=SUBJECTS.find(x=>x!=='Diğer'&&s.includes(plain(x))),min=s.match(/(\d+)\s*(?:dk|dakika)/);
 if(/baslat|sayac|pomodoro/.test(s))return startFocus(min?+min[1]:me.focus,sub);
 if(m=s.match(/(\d+)\s*dogru\D+?(\d+)\s*yanlis/))return `🧮 Net: ${(+m[1]-m[2]/4).toLocaleString('tr-TR')} (4 yanlış 1 doğruyu götürür).`;
 if(m=q.replace(/,/g,'.').replace(/[x×]/g,'*').replace(/÷/g,'/').match(/^\s*(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)\s*=?\s*$/)){const a=+m[1],b=+m[3],r={'+':a+b,'-':a-b,'*':a*b,'/':a/b}[m[2]];return Number.isFinite(r)?'= '+(+r.toFixed(6)).toLocaleString('tr-TR',{maximumFractionDigits:6}):'Sıfıra bölemem.'}
 if(/calisma (plan|program)|ders (plan|program)|saatlik/.test(s))return studyPlan(Math.max(.5,+(s.match(/(\d+)\s*saat/)?.[1]||2)));
 if(/sinav|yks|lgs|kpss|kac gun/.test(s)){if(!me.examDate)return 'Profil → Sınav sayacı bölümüne tarihini eklersen sana geri sayım yaparım.';const d=Math.round((new Date(me.examDate)-new Date(date()))/864e5);return d>0?`🎓 ${me.exam||'Sınav'} için ${d} gün (yaklaşık ${Math.ceil(d/7)} hafta) var. Bu haftaki odağın: ${hm(weekData().min)}.`:d?'Kayıtlı sınav tarihi geçmiş. Profil\'den güncelleyebilirsin.':'Sınav bugün. Derin bir nefes al, hazırlığına güven. Başarılar!'}
 if(/analiz|durum|rapor|nasil gidiyor|ozet|degerlendir/.test(s))return analysis();
 if(/ne yap|nereden basla|siradaki|oneri|bugun/.test(s))return nextStep();
 if(/motiv|soz|pes|ilham/.test(s)){const x=pickOne(QUOTES);return `“${x[0]}”\n— ${x[1]}\n\nŞimdi tek bir küçük adım seç.`}
 if(/stres|kaygi|bunaldim|moralim|uzgun|yorgun|yapamiyorum|sikildim/.test(s)){return 'Bu gerçekten yorucu olabilir. Her şeyi bugün çözmen gerekmiyor. Odak sayfasındaki nefes molasıyla bir dakika dinlen; hazır hissedersen en küçük işi birlikte seçeriz. Ne oldu, anlatmak ister misin?'}
 if(/\b(selam|merhaba|gunaydin|naber|nasilsin)\b/.test(s))return pickOne(['Merhaba','Selam','Hoş geldin'])+(profile.name==='Çiğit kullanıcısı'?'':' '+profile.name)+'! Plan mı yapalım, yoksa durumuna mı bakalım?';
 if(/tesekkur|sagol/.test(s))return 'Rica ederim. Yanındayım 💜';
 if(/gorev/.test(s))return openTasks().length?'Bekleyen görevlerin:\n'+openTasks().slice(0,8).map(t=>'• '+t.text).join('\n'):'Bekleyen görevin yok. "görev ekle: paragraf çöz" yazarak ekleyebilirsin.';
 return 'Bunu henüz anlayamıyorum. Şunları yapabilirim:\n• görev ekle: paragraf çöz\n• yarın 15:00 deneme ajandaya ekle\n• paragraf bitti\n• 25 dakika matematik başlat\n• 3 saatlik çalışma planı\n• 30 doğru 8 yanlış\n• analiz · ne yapayım · motivasyon'}
reply=smart;
$('chatInput').placeholder='Örn: 3 saatlik çalışma planı';
