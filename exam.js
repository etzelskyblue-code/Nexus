// AGS ve Savcılık bölümleri: meslek bilgileri ve sınav haberleri
const AUTO='https://raw.githubusercontent.com/etzelskyblue-code/Nexus/main/haberler-oto.json';
const TRACKS={
ags:{ad:'AGS',alt:'Öğretmenlik',ikon:'📚',sinav:['AGS','2027-05-08'],
 bilgi:[['Öğretmen ne yapar?','Dersini planlar ve işler, öğrencinin gelişimini ölçer ve izler, rehberlik eder, veliyle iş birliği yapar.'],
 ['AGS nedir?','Millî Eğitim Akademisi’ne aday seçimi için ÖSYM’nin yaptığı Akademi Giriş Sınavı. Sınavı kazanmak tek başına akademiye giriş hakkı vermez.'],
 ['Sınavın yapısı (2026 kılavuzu)','80 soru, 110 dakika. Sözel yetenek, sayısal yetenek, tarih, Türkiye coğrafyası, eğitimin temelleri ve Türk millî eğitim sistemi, mevzuat. 4 yanlış 1 doğruyu götürür.'],
 ['ÖABT','Alanına göre 50 soruluk alan bilgisi testi. Yabancı dil öğretmenliklerinde yerine YDS/e-YDS puanı kullanılır.'],
 ['Kimler öğretmen olabilir?','Bakanlığın belirlediği yükseköğretim programlarından mezun olma ve 7528 sayılı Öğretmenlik Mesleği Kanunu’ndaki şartlar aranır.']],
 resmi:[['ÖSYM duyuruları','https://www.osym.gov.tr'],['Millî Eğitim Bakanlığı','https://www.meb.gov.tr'],['2026 AGS kılavuzu','https://dokuman.osym.gov.tr/pdfdokuman/2026/MEB-AGS/kilavuz-agsd03062026.pdf']]},
savci:{ad:'Savcılık',alt:'Hâkim-savcı yardımcılığı',ikon:'⚖️',sinav:['HMGS','2027-04-25'],
 bilgi:[['Savcı ne yapar?','Suç şüphesini öğrenince soruşturma yürütür, delil toplatır, gerekirse iddianame düzenler, duruşmada kamu adına iddia makamını temsil eder ve cezaların infazını takip eder.'],
 ['Yol haritası','Hukuk fakültesi → (kapsamdakiler için) HMGS’den en az 70 → yazılı yarışma sınavı → mülakat → 3 yıllık hâkim ve savcı yardımcılığı → mesleğe atanma.'],
 ['Şartlar (2025 ilanı)','Türk vatandaşlığı; sınavın yapıldığı yılın 1 Ocak günü 35 yaşını doldurmamış olmak (avukatlıktan geçişte 45 ve en az 3 yıl avukatlık); sağlık, askerlik ve sicil şartları.'],
 ['Yazılı sınav (2025 ilanı)','Genel yetenek-genel kültür ve ortak alan bilgisi: 65 soru, 80 dakika. Adli yargı testi: 35 soru, 50 dakika. 4 yanlış 1 doğruyu götürür. Başarı için en az 70 puan.'],
 ['Dikkat','Şartlar ve sınav yapısı ilandan ilana değişebilir. Başvurmadan önce güncel ilanı oku.']],
 resmi:[['Adalet Bakanlığı Personel Genel Müdürlüğü','https://pgm.adalet.gov.tr'],['ÖSYM duyuruları','https://www.osym.gov.tr'],['2025 sınav ilanı','https://pgm.adalet.gov.tr/Home/SayfaDetay/adl-yargi-h-kim-ve-savci-yardimciligi-idari-yargi-h-kim-yardimciligi-ve-avukatlik-mesleg14102025092212']]}};
// Elle doğrulanan özetler (26 Aralık 2026)
const PINNED={
ags:[{t:'2027 MEB-AGS 8 Mayıs 2027’de, başvurular 19-29 Mart 2027 (geç başvuru 6 Nisan), sonuçlar 11 Haziran 2027',k:'memurlar.net · ÖSYM takvimi haberi',u:'https://www.memurlar.net/haber/1182361/osym-2027-sinav-takvimi-aciklandi-yks-ags-ve-kpss-tarihleri.html'},{t:'2027 ÖABT 9 Mayıs 2027’de',k:'memurlar.net',u:'https://www.memurlar.net/haber/1182361/osym-2027-sinav-takvimi-aciklandi-yks-ags-ve-kpss-tarihleri.html'}],
savci:[{t:'2026 hâkim ve savcı yardımcılığı sınavı için yeni tarih henüz görünmüyor (26 Aralık 2026 kontrolü)',k:'Adalet Bakanlığı PGM',u:'https://pgm.adalet.gov.tr'},{t:'2027 HMGS tarihleri: 25 Nisan ve 26 Eylül 2027',k:'memurlar.net',u:'https://www.memurlar.net/haber/1182361/osym-2027-sinav-takvimi-aciklandi-yks-ags-ve-kpss-tarihleri.html'}]};
let auto=read('news',null),loading=false;
const track=()=>TRACKS[me.track]?me.track:'';
const link=(u,inner,cls)=>/^https:\/\//.test(u)?`<a class="${cls}" href="${esc(u).replace(/"/g,'&quot;')}" target="_blank" rel="noopener">${inner}</a>`:'';

add('#home .hero','afterend','<div class="tracks" id="tracks"></div>');
add('main','beforeend','<section class="page" id="career"><div class="muted">MESLEK REHBERİ</div><h1 id="careerTitle"></h1><div id="careerBody"></div></section><section class="page" id="news"><div class="muted">SINAV GÜNDEMİ</div><h1>Haberler<span class="gradient">.</span></h1><div class="presetRow" id="newsPick"></div><div id="newsBody"></div></section>');
function chooseTrack(k){me.track=k;saveMe();go('career');render()}
function useDate(){const s=TRACKS[track()].sinav;me.exam=s[0];me.examDate=s[1];saveMe();$('examName').value=s[0];$('examDate').value=s[1];render();toast(s[0]+' geri sayımı ana ekranda')}
function openNews(){go('news')}
// Alt menüden veya geri tuşuyla gelince de haberleri yenile
const examGo=go;go=function(id,fromPop){examGo(id,fromPop);if(id==='news')loadNews()};
function pickNews(k){me.track=k;saveMe();render()}
async function loadNews(){if(loading)return;loading=true;drawNews();try{const r=await fetch(AUTO+'?t='+Math.floor(Date.now()/36e5),{cache:'no-store'});if(r.ok){const d=await r.json();if(d&&d.ags&&d.savci){auto=d;save('news',d)}}}catch{}loading=false;drawNews()}
function drawNews(){const k=track()||'ags',item=n=>link(String(n.u),`<b>${esc(String(n.t))}</b><span class="muted">${esc(String(n.k||''))}${n.d?' · '+esc(String(n.d)):''}</span>`,'card newsItem'),list=Array.isArray(auto?.[k])?auto[k].slice(0,25):[];
 $('newsPick').innerHTML=Object.entries(TRACKS).map(([id,t])=>`<button class="mini ${id===k?'sel':''}" onclick="pickNews('${id}')">${t.ikon} ${t.ad}</button>`).join('');
 $('newsBody').innerHTML=sec('Öne çıkanlar')+PINNED[k].map(item).join('')+sec('Basından')+(list.length?`<p class="muted">Otomatik derlenir${auto.guncellendi?' · son güncelleme '+esc(String(auto.guncellendi)):''}. Doğruluğunu resmi kaynaktan kontrol et.</p>`+list.map(item).join(''):`<div class="card muted">${loading?'Haberler yükleniyor...':'Otomatik haberler henüz gelmedi. İnternet bağlantısını kontrol edip tekrar dene.'}</div>`)+'<p><button class="btn secondary" onclick="loadNews()">Yenile ↻</button></p>'}

const examRender=render;
render=function(){examRender();const k=track();
 $('tracks').innerHTML=Object.entries(TRACKS).map(([id,t])=>`<button class="card track ${id} ${k===id?'sel':''}" onclick="chooseTrack('${id}')"><span>${t.ikon}</span><b>${t.ad}</b><small>${t.alt}</small></button>`).join('');
 if(k){const t=TRACKS[k];$('careerTitle').innerHTML=`${t.ad}<span class="gradient">.</span>`;
  $('careerBody').className=k;$('careerBody').innerHTML=t.bilgi.map(b=>`<div class="card info"><b>${b[0]}</b><p>${b[1]}</p></div>`).join('')+`<button class="btn" onclick="useDate()">⏳ ${t.sinav[0]} geri sayımını ekle</button> <button class="btn secondary" onclick="openNews()">Haberler</button>`+sec('Resmi kaynaklar')+t.resmi.map(r=>link(r[1],`<b>${r[0]} ↗</b>`,'card newsItem')).join('')}
 drawNews()};
// Sayaç ile Çiğo yan yana dursun
const duo=document.createElement('div');duo.className='duo';$('examCard').before(duo);duo.append($('examCard'),$('pet'));
render();
