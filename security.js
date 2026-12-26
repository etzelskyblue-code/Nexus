// Şifreleme ayarları
add('#pinBtn','beforebegin','<button class="btn" id="vaultBtn" onclick="toggleVault()"></button> ');
function vaultUi(){$('vaultBtn').textContent=vault.on?'Şifrelemeyi kapat':'🔐 Verilerimi şifrele';['pinBtn','appPinBtn'].forEach(id=>$(id).hidden=vault.on)}
async function toggleVault(){const btn=$('vaultBtn');try{
  if(vault.on){const p=await askPass('Kapatmak için parolan');btn.disabled=true;await vault.disable(p,await getAll(),writeRecords)}
  else{if(pin&&await hash(await askPass('Önce günlük PIN\'in'))!==pin)return toast('PIN yanlış');
   if(!confirm('Parolanı unutursan verilerin KURTARILAMAZ. Devam etmeden önce yedek aldın mı?'))return;
   const p=await askPass('Yeni parola (en az 8 karakter)');if(p.length<8)return toast('En az 8 karakter gir');if(await askPass('Parolayı tekrar yaz')!==p)return toast('Parolalar eşleşmedi');
   btn.disabled=true;toast('Şifreleniyor...');await vault.enable(p,await getAll(),writeRecords)}
  location.reload()
 }catch(e){btn.disabled=false;if(e.message!=='cancel')toast(vault.on?'Parola yanlış veya işlem başarısız':'İşlem yapılamadı')}}
let awaySince=0;document.addEventListener('visibilitychange',async()=>{if(document.hidden)awaySince=Date.now();else if(vault.on&&!running&&awaySince&&Date.now()-awaySince>120000){await vault.flush();location.reload()}});
vaultUi();
