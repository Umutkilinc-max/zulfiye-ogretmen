/* öğretmenin kendi sesi: kayıtlar önce burada bekler, "yayınla" hepsini tek seferde siteye yazar */
const SESLER='sesler.json',UNSUZ='bcçdfghjklmnprsştvyzğ',HARFSIRA=GRUPLAR.flatMap(g=>g.harf);
const benim={},bekleyen=new Map(),hazir={};let rSecili='',rKaydeden=null,rAc,sesYuklendi=null;
const rCalar=new Audio();
const kayitYolu=y=>/^sesler\/[\w-]+\.wav$/.test(y||'')?y:'';
const jsonCek=ad=>fetch(ad+'?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
function sesAc(){return sesYuklendi??=(async()=>{const[b,k,h]=await Promise.all([gh(SESLER).then(d=>JSON.parse(new TextDecoder().decode(coz64(d.content)))).catch(e=>{if(e.kod===404)return{};throw e}),jsonCek('ses-kelime.json'),jsonCek('ses-hece.json')]);
 Object.assign(benim,b);Object.assign(hazir,h,k);rListele()})().catch(e=>{sesYuklendi=null;mesaj(e.message||'Sesler yüklenemedi.','hata')})}
/* listeler */
const kelimeListesi=()=>[...veri.kelimeler.map(x=>kelimeYap(x.kelime)).filter(Boolean),...KELIMELER,...Object.values(ORNEK).map(o=>kelimeYap(o.split(' ')[0]))];
function rOgeler(){const t=$('#rTur').value,h=$('#rHarf').value,tek=l=>[...new Set(l)];
 if(t==='harf')return HARFSIRA;if(t==='soz')return['Güzel deneme','Çok iyi','Harika'];
 if(t==='kelime')return tek(kelimeListesi().map(k=>k.k)).filter(k=>k.includes(h));
 const s=UNLU.includes(h)?[...UNSUZ].flatMap(z=>z==='ğ'||z==='j'?[h+z]:[z+h,h+z]):[...UNLU].flatMap(u=>h==='ğ'||h==='j'?[u+h]:[h+u,u+h]);
 return tek([...s,...kelimeListesi().filter(k=>k.h.length>1).flatMap(k=>k.h).filter(x=>x.includes(h)&&x.length>1)])}
function rListele(sec){const l=rOgeler();if(sec)rSecili=sec;if(!l.includes(rSecili))rSecili=l[0];$('#rHarfKutu').hidden=['harf','soz'].includes($('#rTur').value);
 $('#rListe').replaceChildren(...l.map(m=>{const b=document.createElement('button');b.type='button';b.textContent=m;b.className=bekleyen.has(m)?'bekler':benim[m]?'benim':'';b.setAttribute('aria-pressed',m===rSecili);b.setAttribute('aria-label',m+(bekleyen.has(m)?', yayınlanmayı bekliyor':benim[m]?', senin sesin':', hazır ses'));b.onclick=()=>{if(!rKaydeden){rListele(m);rCal()}};return b}));
 rCiz()}
function rCiz(){const p=bekleyen.get(rSecili),var1=p?!p.sil:!!benim[rSecili];$('#rMetin').textContent=rSecili;$('#rMetin').classList.toggle('uzun',rSecili.length>8);
 $('#rDurum').textContent=rKaydeden?'Şimdi söyle…':p?(p.sil?'Silinecek. Yayınlayınca hazır ses geri gelir.':'Kaydedildi, yayınlanmayı bekliyor.'):benim[rSecili]?'Sitede senin sesin çalıyor.':hazir[rSecili]?'Sitede hazır ses çalıyor.':$('#rTur').value==='harf'?'Bu harfte yalnızca örnek kelime okunuyor. Harfin sesini kaydedersen önce o çalar.':'Hazır sesi yok.';
 $('#rKayit').textContent=rKaydeden?'Bitir':var1?'Yeniden kaydet':'Kaydet';$('#rKayit').classList.toggle('kayitta',!!rKaydeden);$('#rDinle').disabled=!!rKaydeden||!(var1||hazir[rSecili]);$('#rSil').disabled=!!rKaydeden||!var1;$('#rOnce').disabled=$('#rSonra').disabled=!!rKaydeden;
 const n=bekleyen.size;$('#rYayin').disabled=!n||!!rKaydeden;$('#rYayin').textContent=n?`Kayıtları yayınla (${n})`:'Kayıtları yayınla'}
function rCal(){const p=bekleyen.get(rSecili),a=p&&!p.sil?p.url:!p&&(rYerel[rSecili]||kayitYolu(benim[rSecili]))||(hazir[rSecili]?'data:audio/mpeg;base64,'+hazir[rSecili]:'');if(!a)return;rCalar.src=a;rCalar.play().catch(()=>{})}
function rGec(y){const l=rOgeler(),i=l.indexOf(rSecili);rListele(l[(i+y+l.length)%l.length]);$('#rListe [aria-pressed=true]')?.scrollIntoView({block:'nearest'})}
/* kayıt: her cihazda çalsın diye kısa WAV dosyasına çevrilir */
async function rBasla(){if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Bu tarayıcı ses kaydını desteklemiyor. Safari ya da Chrome ile dene.');
 rCalar.pause();rAc??=new (window.AudioContext||webkitAudioContext)();rAc.resume();
 let akis;try{akis=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){throw Error(e.name==='NotFoundError'?'Mikrofon bulunamadı.':'Mikrofona izin verilmedi. Tarayıcının site ayarlarından mikrofona izin ver.')}
 const r=new MediaRecorder(akis),parca=[],m=rSecili;let sure;r.ondataavailable=e=>parca.push(e.data);
 r.onstop=async()=>{clearTimeout(sure);akis.getTracks().forEach(t=>t.stop());rKaydeden=null;
  try{const w=await wavYap(await new Blob(parca,{type:r.mimeType}).arrayBuffer()),e=bekleyen.get(m);if(e?.url)URL.revokeObjectURL(e.url);bekleyen.set(m,{wav:w,url:URL.createObjectURL(new Blob([w],{type:'audio/wav'}))});mesaj('');rListele();rCal()}catch(e){mesaj(e.message||'Kayıt işlenemedi. Yeniden dene.','hata');rCiz()}};
 r.start();rKaydeden=r;sure=setTimeout(()=>r.state!=='inactive'&&r.stop(),8000);mesaj('');rCiz()}
async function wavYap(ham){const b=await new Promise((t,h)=>rAc.decodeAudioData(ham,t,()=>h(Error('Kayıt okunamadı. Yeniden dene.')))),SR=22050,o=new (window.OfflineAudioContext||webkitOfflineAudioContext)(1,Math.max(1,Math.ceil(b.duration*SR)),SR),k=o.createBufferSource();
 k.buffer=b;k.connect(o.destination);k.start();const x=(await o.startRendering()).getChannelData(0),n=441,g=[];
 for(let i=0;i+n<=x.length;i+=n){let s=0;for(let j=i;j<i+n;j++)s+=x[j]*x[j];g.push(Math.sqrt(s/n))}
 const ust=Math.max(0,...g);if(ust<.004)throw Error('Ses duyulmadı. Mikrofona biraz daha yakın konuş.');
 const taban=[...g].sort((a,c)=>a-c)[g.length*.1|0],es=Math.max(ust*.05,Math.min(taban*2.5,ust*.3)),bas=Math.max(0,g.findIndex(v=>v>es)-4)*n,son=Math.min(x.length,(g.findLastIndex(v=>v>es)+8)*n),y=x.slice(bas,son);
 let e=0,t=0;for(const v of y){e+=v*v;t=Math.max(t,Math.abs(v))}const kat=Math.min(.14/Math.sqrt(e/y.length),.95/t,12),f=Math.min(220,y.length>>1),d=new DataView(new ArrayBuffer(44+y.length*2)),yz=(p,s)=>[...s].forEach((c,i)=>d.setUint8(p+i,c.charCodeAt(0)));
 yz(0,'RIFF');d.setUint32(4,36+y.length*2,true);yz(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,SR,true);d.setUint32(28,SR*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);yz(36,'data');d.setUint32(40,y.length*2,true);
 y.forEach((v,i)=>d.setInt16(44+i*2,Math.max(-1,Math.min(1,v*kat*Math.min(1,i/f,(y.length-1-i)/f)))*32767,true));return new Uint8Array(d.buffer)}
/* yayın: bütün kayıtlar tek değişiklik olarak yazılır, yarım kalmaz */
const gonder=(yol,o,method='POST')=>api(yol,{method,body:JSON.stringify(o)});
async function rYayinla(){const is1=[...bekleyen],TR={ı:'i',ğ:'g',ü:'u',ş:'s',ö:'o',ç:'c'},dosya=[],yeni={};let n=0;
 for(const[m,p]of is1){if(p.sil)continue;const yol=`sesler/${kucuk(m).replace(/[ığüşöç]/g,c=>TR[c]).replace(/[^a-z]+/g,'-')}-${Date.now().toString(36)}${n++}.wav`;mesaj(`Yükleniyor: ${n} / ${is1.length}…`,'is');
  dosya.push({path:yol,mode:'100644',type:'blob',sha:(await gonder('git/blobs',{content:b64(p.wav),encoding:'base64'})).sha});yeni[m]=yol}
 for(let i=0;;i++){const ref=(await api('git/ref/heads/'+DEPO.branch)).object.sha,agac=(await api('git/commits/'+ref)).tree.sha;let v={};try{v=JSON.parse(new TextDecoder().decode(coz64((await api('contents/'+SESLER+'?ref='+ref)).content)))}catch(e){if(e.kod!==404)throw e}
  const eski=[];for(const[m]of is1){if(kayitYolu(v[m]))eski.push({path:v[m],mode:'100644',type:'blob',sha:null});if(yeni[m])v[m]=yeni[m];else delete v[m]}
  const t=await gonder('git/trees',{base_tree:agac,tree:[...dosya,...eski,{path:SESLER,mode:'100644',type:'blob',content:JSON.stringify(v,null,1)+'\n'}]}),c=await gonder('git/commits',{message:`Ses kaydı güncellendi (${is1.length})`,tree:t.sha,parents:[ref]});
  try{await gonder('git/refs/heads/'+DEPO.branch,{sha:c.sha},'PATCH')}catch(e){if(![409,422].includes(e.kod)||i>1)throw e;continue}
  for(const k in benim)delete benim[k];Object.assign(benim,v);
  /* yeni dosya siteye 1-2 dakikada düşer; o zamana kadar buradaki kopya çalınır */
  for(const[m,p]of is1){if(bekleyen.get(m)===p)bekleyen.delete(m);if(p.url)rYerel[m]=p.url;else delete rYerel[m]}break}
 rListele();mesaj('Ses kayıtları yayınlandı.'+YAYIN)}
const rYerel={};
$('#rHarf').append(...HARFSIRA.map(h=>new Option(h,h)));$('#rTur').onchange=$('#rHarf').onchange=()=>rListele();
$('#rKayit').onclick=()=>{if(rKaydeden)return rKaydeden.state!=='inactive'&&rKaydeden.stop();const b=$('#rKayit');b.disabled=true;$('#rDurum').textContent='Mikrofon açılıyor…';rBasla().catch(e=>{mesaj(e.message,'hata');rCiz()}).finally(()=>b.disabled=false)};
$('#rDinle').onclick=rCal;$('#rOnce').onclick=()=>rGec(-1);$('#rSonra').onclick=()=>rGec(1);
$('#rSil').onclick=()=>{const p=bekleyen.get(rSecili);if(p?.url)URL.revokeObjectURL(p.url);p&&!p.sil?bekleyen.delete(rSecili):bekleyen.set(rSecili,{sil:true});rListele()};
$('#rYayin').onclick=e=>is(rYayinla,e.currentTarget,'Yükleniyor').finally(rCiz);
addEventListener('beforeunload',e=>{if(bekleyen.size)e.preventDefault()});
