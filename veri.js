// Harf grupları: Türkiye Yüzyılı Maarif Modeli ses sırası
const GRUPLAR=[
 {ad:'ANETİL',harf:['a','n','e','t','i','l'],renk:'#D93A2B'},
 {ad:'OKURIM',harf:['o','k','u','r','ı','m'],renk:'#1B57C4'},
 {ad:'ÜSÖYDZ',harf:['ü','s','ö','y','d','z'],renk:'#0A7D78'},
 {ad:'ÇBGCŞ',harf:['ç','b','g','c','ş'],renk:'#C42A78'},
 {ad:'PHVĞFJ',harf:['p','h','v','ğ','f','j'],renk:'#6A3FC0'}];
const UNLU='aeıioöuü';
const ORNEK={a:'an-ne 👩',n:'ni-ne 👵',e:'el-ma 🍎',t:'tav-şan 🐰',i:'i-nek 🐄',l:'li-mon 🍋',o:'o-kul 🏫',k:'ke-di 🐱',u:'u-çak ✈️',r:'ro-bot 🤖','ı':'ı-şık 💡',m:'muz 🍌','ü':'ü-züm 🍇',s:'sa-at ⏰','ö':'ör-dek 🦆',y:'yıl-dız ⭐',d:'de-ve 🐫',z:'zü-ra-fa 🦒','ç':'çi-lek 🍓',b:'ba-lık 🐟',g:'gü-neş ☀️',c:'ce-ket 🧥','ş':'şem-si-ye ☂️',p:'pan-da 🐼',h:'ha-vuç 🥕',v:'va-zo 🏺','ğ':'dağ ⛰️',f:'fil 🐘',j:'jim-nas-tik 🤸'};
// Heceleri tire ile ayrılmış kelimeler. Grup, harflere bakılarak kendiliğinden bulunur.
const HAM=`an-ne 👩,ni-ne 👵,at 🐴,et 🥩,el ✋,la-le 🌷,at-let 🎽,an-ten 📡,ta-til 🏖️,a-let 🔧,
o-kul 🏫,ka-lem ✏️,el-ma 🍎,ar-mut 🍐,li-mon 🍋,i-nek 🐄,ko-a-la 🐨,kar ❄️,tren 🚂,ek-mek 🍞,ro-ket 🚀,ma-rul 🥬,kral 🤴,or-man 🌳,ku-tu 📦,mum 🕯️,ka-ra-te 🥋,kurt 🐺,til-ki 🦊,ki-lit 🔒,
yıl-dız ⭐,a-yı 🐻,ay 🌙,su 💧,süt 🥛,ü-züm 🍇,muz 🍌,ki-raz 🍒,do-ma-tes 🍅,mı-sır 🌽,yu-mur-ta 🥚,sa-at ⏰,as-lan 🦁,yı-lan 🐍,ör-dek 🦆,ke-di 🐱,di-no-zor 🦖,de-niz 🌊,yu-nus 🐬,
ba-lık 🐟,be-bek 👶,u-çak ✈️,gü-neş ☀️,çi-çek 🌸,ke-çi 🐐,çi-lek 🍓,ba-lon 🎈,bal 🍯,göz 👁️,gi-tar 🎸,ce-ket 🧥,ca-mi 🕌,bi-sik-let 🚲,şem-si-ye ☂️,gül 🌹,bu-lut ☁️,o-to-büs 🚌,a-ra-ba 🚗,ro-bot 🤖,kuş 🐦,
top ⚽,ki-tap 📖,ev 🏠,pas-ta 🎂,fil 🐘,ha-vuç 🥕,a-ğaç 🌲,zü-ra-fa 🦒,pan-da 🐼,de-ve 🐫,pey-nir 🧀,kö-pek 🐶,sin-cap 🐿️,so-ğan 🧅,şap-ka 🧢,kap-lum-ba-ğa 🐢,pen-gu-en 🐧,he-li-kop-ter 🚁,yağ-mur 🌧️,ta-vuk 🐔,tav-şan 🐰,jim-nas-tik 🤸,
o-tel 🏨,not 📝,on 🔟,ok 🏹,a-rı 🐝,at-kı 🧣,tır 🚚,kü-tük 🪵,ö-küz 🐂,zil 🔔,kı-zak 🛷,a-yak 🦶,ya-tak 🛏️,a-na-nas 🍍,
ge-mi 🚢,göm-lek 👔,don-dur-ma 🍦,diş 🦷,ka-şık 🥄,çan-ta 👜,cüz-dan 👛,ka-rın-ca 🐜,u-çurt-ma 🪁,ke-le-bek 🦋,ö-rüm-cek 🕷️,
ha-ri-ta 🗺️,ho-roz 🐓,a-nah-tar 🔑,ka-pı 🚪,pat-lı-can 🍆,ço-rap 🧦,da-vul 🥁,iğ-ne 💉,ku-ğu 🦢,fa-re 🐭,fe-ner 🔦,zarf ✉️,je-ton 🪙,a-jan 🕵️`;
const kucuk=s=>s.toLocaleLowerCase('tr-TR'), buyuk=s=>s.toLocaleUpperCase('tr-TR');
function kelimeYap(metin,simge,resim){
 const h=kucuk(metin.trim()).split('-').map(x=>x.trim()).filter(Boolean),k=h.join('');
 let grup=-1;
 for(const c of k){const i=GRUPLAR.findIndex(g=>g.harf.includes(c)); if(i<0) return null; grup=Math.max(grup,i);}
 return k?{k,h,simge:simge||'',resim:resim||'',grup}:null;
}
const KELIMELER=HAM.split(',').map(x=>{const [a,b]=x.trim().split(' ');return kelimeYap(a,b)});
const KATEGORILER={harf:'Harf',hece:'Hece',kelime:'Kelime',metin:'Okuma metni',kagit:'Çalışma kâğıdı',oyun:'Oyun',video:'Video ve sunu'};
// Yalnızca site içi dosya ya da https adresi kabul edilir.
const guvenliAdres=u=>{u=String(u||'');return /^https:\/\//i.test(u)||/^(materyaller\/)?[\w-]+(\/[\w.-]+)*\.\w+$/.test(u)?u:''};
