const $=s=>document.querySelector(s);
const yerel=['localhost','127.0.0.1'].includes(location.hostname);
const S=window.SITE,API=yerel?location.origin+'/api':'https://api.github.com';
const DEPO={owner:S.owner||location.hostname.split('.')[0],repo:S.repo||location.pathname.split('/')[1]||location.hostname,branch:S.branch||'main'};
const VERI='materyaller.json',ANAHTAR='yonetim.json',SINIR=20*1024*1024,UZANTI=/\.(pdf|png|jpe?g|webp|gif|docx|pptx|xlsx|mp3|mp4|html)$/i;
let anahtar='',veri={materyaller:[],kelimeler:[]},duzenlenen=null;
/* yardımcılar */
function mesaj(m,tur=''){const e=$('#mesaj');e.textContent=m;e.className=tur;e.hidden=!m}
const b64=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)};
const coz64=s=>Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0));
const metin64=s=>b64(new TextEncoder().encode(s));
/* GitHub */
const gh=(yol,sec={},key=anahtar)=>api('contents/'+yol+(sec.method?'':'?ref='+DEPO.branch),sec,key);
async function api(yol,sec={},key=anahtar){let r;try{r=await fetch(`${API}/repos/${DEPO.owner}/${DEPO.repo}/${yol}`+(sec.method?'':(yol.includes('?')?'&':'?')+'t='+Date.now()),{...sec,cache:'no-store',headers:{Authorization:'Bearer '+key,Accept:'application/vnd.github+json'}})}catch{throw Error('GitHub ile bağlantı kurulamadı. İnterneti denetleyip yeniden dene.')}
 if(r.ok)return r.json();const e=Error(r.status===401?'GitHub anahtarının süresi dolmuş ya da anahtar geçersiz.':r.status===403||r.status===404&&sec.method?'Anahtarın bu depoya yazma izni yok. Contents iznini Read and write yap.':r.status===404?'Dosya depoda bulunamadı: '+yol:'GitHub hata verdi ('+r.status+'). Yeniden dene.');e.kod=r.status;throw e}
const yaz=(yol,icerik,not,sha,key)=>gh(yol,{method:'PUT',body:JSON.stringify({message:not,content:icerik,branch:DEPO.branch,...(sha?{sha}:{})})},key);
async function oku(key){const d=await gh(VERI,{},key);return{sha:d.sha,v:JSON.parse(new TextDecoder().decode(coz64(d.content)))}}
/* Her değişiklik en güncel listeye uygulanır; başka cihazdan yapılan kayıt ezilmez. */
async function degistir(f,not){for(let i=0;;i++){const{sha,v}=await oku();v.materyaller??=[];v.kelimeler??=[];f(v);try{await yaz(VERI,metin64(JSON.stringify(v,null,2)+'\n'),not,sha);veri=v;listele();return}catch(e){if(![409,422].includes(e.kod)||i>1)throw e}}}
async function dosyaYukle(d,klasor=''){if(!UZANTI.test(d.name))throw Error('Bu dosya türü desteklenmiyor: '+d.name);if(d.size>SINIR)throw Error('Dosya 20 MB sınırını aşıyor. Drive ya da YouTube bağlantısı ekleyebilirsin.');
 const TR={ı:'i',ğ:'g',ü:'u',ş:'s',ö:'o',ç:'c'},ad=kucuk(d.name).replace(/\.\w+$/,'').replace(/[ığüşöç]/g,c=>TR[c]).normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,50)||'dosya';
 const yol=`materyaller/${klasor}${ad}-${Date.now().toString(36)}${d.name.match(/\.\w+$/)[0].toLowerCase()}`;await yaz(yol,b64(new Uint8Array(await d.arrayBuffer())),'Dosya eklendi: '+ad);return yol}
async function dosyaSil(yol){if(!/^materyaller\//.test(yol||''))return;try{const d=await gh(yol);await gh(yol,{method:'DELETE',body:JSON.stringify({message:'Dosya silindi',sha:d.sha,branch:DEPO.branch})})}catch(e){if(e.kod!==404)throw e}}
/* parola: anahtar PBKDF2 + AES-GCM ile şifreli saklanır */
async function sifre(p,tuz){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:tuz,iterations:600000},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function is(f,buton,m='Kaydediliyor'){const b=buton||null;if(b)b.disabled=true;mesaj(m+'…','is');try{await f()}catch(e){mesaj(e.message||'Bir sorun oluştu. Yeniden dene.','hata')}finally{if(b)b.disabled=false}}
const YAYIN=' Sitede 1-2 dakika içinde görünür.';
async function ac(){const{v}=await oku();veri={materyaller:v.materyaller||[],kelimeler:v.kelimeler||[]};$('#giris').hidden=$('#kurulum').hidden=true;$('#panel').hidden=false;listele();mesaj('')}
$('#kurulum').onsubmit=e=>{e.preventDefault();is(async()=>{const k=$('#kAnahtar').value.trim(),p=$('#kParola').value;await oku(k);
 const tuz=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),s=await crypto.subtle.encrypt({name:'AES-GCM',iv},await sifre(p,tuz),new TextEncoder().encode(k));
 let sha;try{sha=(await gh(ANAHTAR,{},k)).sha}catch(x){if(x.kod!==404)throw x}
 await yaz(ANAHTAR,metin64(JSON.stringify({tuz:b64(tuz),iv:b64(iv),veri:b64(new Uint8Array(s))})),'Panel kuruldu',sha,k);anahtar=k;e.target.reset();await ac();mesaj('Kurulum bitti. Birkaç dakika sonra her cihazdan parolanla girebilirsin.')},e.submitter,'Kuruluyor')};
let kasa=null;
$('#giris').onsubmit=e=>{e.preventDefault();is(async()=>{let k;try{k=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:coz64(kasa.iv)},await sifre($('#gParola').value,coz64(kasa.tuz)),coz64(kasa.veri)))}catch{throw Error('Parola yanlış. Büyük küçük harfleri ve tireleri denetle.')}
 anahtar=k;$('#giris').reset();try{await ac()}catch(x){if(x.kod===401){$('#giris').hidden=true;$('#kurulum').hidden=false}throw x}},e.submitter,'Açılıyor')};
$('#cikis').onclick=()=>{anahtar='';location.reload()};
/* listeler */
function satir(ad,alt,dugmeler){const li=document.createElement('li'),s=document.createElement('span'),k=document.createElement('small');s.textContent=ad;k.textContent=alt;s.append(k);li.append(s);for(const[m,f]of dugmeler){const b=document.createElement('button');b.type='button';b.textContent=m;b.setAttribute('aria-label',m+': '+ad);b.onclick=()=>f(b);li.append(b)}return li}
function bos(ul,m){const li=document.createElement('li');li.textContent=m;ul.append(li)}
function listele(){const m=$('#matListe'),w=$('#kelListe');m.replaceChildren();w.replaceChildren();
 veri.materyaller.forEach(x=>m.append(satir(x.baslik,[KATEGORILER[x.kategori],GRUPLAR[x.grup===''?-1:x.grup]?.ad].filter(Boolean).join(', '),[['Düzenle',()=>duzenle(x)],['Sil',b=>silSor(x.baslik,b,()=>matSil(x))]])));
 veri.kelimeler.forEach(x=>w.append(satir((x.simge?x.simge+' ':'')+x.kelime,x.resim?'Resimli':'',[['Sil',b=>silSor(x.kelime,b,async()=>{await degistir(v=>{v.kelimeler=v.kelimeler.filter(y=>y.id!==x.id)},'Kelime silindi');await dosyaSil(x.resim);mesaj('Kelime silindi.'+YAYIN)})]])));
 if(!veri.materyaller.length)bos(m,'Henüz materyal yok. Soldaki formdan ilkini ekle.');if(!veri.kelimeler.length)bos(w,'Henüz kelime eklemedin. Hazır kelimeler oyunlarda zaten var.')}
function silSor(ad,b,f){$('#onayMetin').textContent='"'+ad+'" siteden kaldırılacak.';$('#onay').showModal();$('#onayEvet').onclick=()=>{$('#onay').close();is(f,b,'Siliniyor')}}
$('#onayHayir').onclick=()=>$('#onay').close();
async function matSil(x){await degistir(v=>{v.materyaller=v.materyaller.filter(y=>y.id!==x.id)},'Materyal silindi');if(duzenlenen?.id===x.id)formBos();await dosyaSil(x.adres);await dosyaSil(x.kapak);mesaj('Materyal silindi.'+YAYIN)}
/* materyal formu */
const secenekler=(e,l)=>l.forEach(([v,a])=>e.add(new Option(a,v)));
secenekler($('#mKat'),Object.entries(KATEGORILER));secenekler($('#mGrup'),[['','Hepsi'],...GRUPLAR.map((g,i)=>[i,g.ad])]);
function formBos(){duzenlenen=null;$('#matForm').reset();$('#matBaslik').textContent='Materyal ekle';$('#matKaydet').textContent='Yayınla';$('#matVazgec').hidden=true}
function duzenle(x){formBos();duzenlenen=x;$('#mBaslik').value=x.baslik;$('#mAciklama').value=x.aciklama||'';$('#mKat').value=x.kategori;$('#mGrup').value=x.grup;$('#mAdres').value=/^https:/i.test(x.adres)?x.adres:'';$('#matBaslik').textContent='Materyali düzenle';$('#matKaydet').textContent='Değişikliği kaydet';$('#matVazgec').hidden=false;$('#matForm').scrollIntoView();$('#mBaslik').focus()}
$('#matVazgec').onclick=formBos;
$('#matForm').onsubmit=e=>{e.preventDefault();const eski=duzenlenen;is(async()=>{const d=$('#mDosya').files[0],k=$('#mKapak').files[0],l=$('#mAdres').value.trim();
 if(l&&!/^https:\/\//i.test(l))throw Error('Bağlantı https:// ile başlamalı.');if(!d&&!l&&!eski)throw Error('Bir dosya seç ya da bağlantı yaz.');
 const yeni={id:eski?.id||Date.now().toString(36),baslik:$('#mBaslik').value.trim(),aciklama:$('#mAciklama').value.trim(),kategori:$('#mKat').value,grup:$('#mGrup').value===''?'':+$('#mGrup').value,adres:l||eski?.adres||'',kapak:eski?.kapak||'',tarih:eski?.tarih||new Date().toLocaleDateString('sv')};
 if(d)yeni.adres=await dosyaYukle(d);if(k)yeni.kapak=await dosyaYukle(k,'kapak/');
 await degistir(v=>{const i=v.materyaller.findIndex(y=>y.id===yeni.id);i<0?v.materyaller.unshift(yeni):v.materyaller[i]=yeni},(eski?'Materyal düzenlendi: ':'Materyal eklendi: ')+yeni.baslik);formBos();
 if(eski&&eski.adres!==yeni.adres)await dosyaSil(eski.adres);if(eski&&eski.kapak!==yeni.kapak)await dosyaSil(eski.kapak);mesaj('"'+yeni.baslik+'" kaydedildi.'+YAYIN)},$('#matKaydet'),'Yükleniyor')};
$('#kelForm').onsubmit=e=>{e.preventDefault();is(async()=>{const r=$('#wResim').files[0],simge=$('#wSimge').value.trim(),k=kelimeYap($('#wKelime').value,simge);
 if(!k)throw Error('Kelimede yalnızca Türk alfabesindeki harfler ve tire olabilir.');if(!k.h.every(h=>[...h].filter(c=>UNLU.includes(c)).length===1))throw Error('Her hecede bir ünlü olmalı. Örnek: ka-lem');if(!simge&&!r)throw Error('Bir emoji yaz ya da resim seç.');
 const y={id:Date.now().toString(36),kelime:k.h.join('-'),simge:r?'':simge,resim:r?await dosyaYukle(r,'resim/'):''};await degistir(v=>v.kelimeler.unshift(y),'Kelime eklendi: '+k.k);e.target.reset();mesaj('"'+k.k+'" oyunlara eklendi.'+YAYIN)},e.submitter)};
document.querySelectorAll('[data-sek]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-sek]').forEach(x=>{x.setAttribute('aria-pressed',x===b);$('#sek'+x.dataset.sek).hidden=x!==b});if(b.dataset.sek==='ses')sesAc()});
fetch(ANAHTAR+'?t='+Date.now(),{cache:'no-store'}).then(async r=>{if(r.status===404){$('#kurulum').hidden=false;return}if(!r.ok)throw 0;kasa=await r.json();$('#giris').hidden=false}).catch(()=>mesaj('Panel yüklenemedi. Sayfayı yenile.','hata'));
