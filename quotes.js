// Filozof sözleri (sadeleştirilmiş çeviriler). Her girişte sıradaki söz gösterilir.
const QUOTES=[
['Hangi limana gideceğini bilmeyene hiçbir rüzgâr yardım etmez.','Seneca'],
['Zor olduğu için cesaret edemiyor değiliz; cesaret edemediğimiz için zor.','Seneca'],
['Sen ertelerken hayat akıp gider.','Seneca'],
['İyi bir insanın nasıl olması gerektiğini tartışmayı bırak, öyle biri ol.','Marcus Aurelius'],
['Yolunu kesen engel, yolun kendisine dönüşür.','Marcus Aurelius'],
['İçine bak; iyiliğin pınarı oradadır ve kazdıkça fışkırır.','Marcus Aurelius'],
['Büyük hiçbir şey bir anda olgunlaşmaz.','Epiktetos'],
['Önce ne olmak istediğini kendine söyle, sonra gerekeni yap.','Epiktetos'],
['Bizi sarsan olaylar değil, onlar hakkındaki yargılarımızdır.','Epiktetos'],
['Cesur işler yaparak cesur, ölçülü işler yaparak ölçülü oluruz.','Aristoteles'],
['Tek bir kırlangıçla bahar gelmez; emek süreklilik ister.','Aristoteles'],
['Dağ yükseltirken son bir sepet toprak kala durursan, duran sensin.','Konfüçyüs'],
['Bin millik yolculuk, ayağının bastığı yerden başlar.','Laozi'],
['Başkasını yenen güçlüdür; kendini yenen ise kudretli.','Laozi'],
['Yontmayı bırakmazsan metal de taş da işlenir.','Xunzi'],
['Yaşamak için bir nedeni olan, hemen her nasıla katlanır.','Friedrich Nietzsche'],
['Değerli olan her şey, nadir olduğu kadar zordur.','Baruch Spinoza']];
function quote(){const i=(read('quoteNo',Math.floor(Math.random()*QUOTES.length))+1)%QUOTES.length;save('quoteNo',i);const[q,who]=QUOTES[i],el=$('quoteText');el.textContent=q;$('quoteBy').textContent=who;const box=$('quoteBox');box.classList.remove('show');void box.offsetWidth;box.classList.add('show')}
let leftAt=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden)leftAt=Date.now();else if(leftAt&&Date.now()-leftAt>5000)quote()});
quote();
