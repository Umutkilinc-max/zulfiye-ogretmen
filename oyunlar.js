const $=s=>document.querySelector(s);
const kac=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const karis=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const rast=a=>a[Math.random()*a.length|0];
const sakla=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
const IK={ses:'<path d="M4 9v6h4l6 5V4L8 9z" fill="currentColor"/><path d="M17 8.5a5 5 0 010 7M19.5 6a9 9 0 010 12"/>',sessiz:'<path d="M4 9v6h4l6 5V4L8 9z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/>',geri:'<path d="M14 5l-7 7 7 7"/>',tam:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',yildiz:'<path fill="currentColor" d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7L12 17.4l-5.9 3.4 1.3-6.7L2.5 9.500l6.6-.8z"/>'};
const ik=(n,b=26)=>`<svg width="${b}" height="${b}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK[n]}</svg>`;
/* ses: kelime ve heceler hazır Türkçe kayıtlardan çalınır, cihazın sesi yalnızca panelden eklenen kelimeler içindir; kaydı olmayan hece sessiz geçilir */
let sessiz=sakla('sessiz')==='1',actx,calma=0;
const SES={},sesYukle=ad=>sesYukle[ad]??=fetch('ses-'+ad+'.json?v=4').then(r=>{if(!r.ok)throw 0;return r.json()}).then(v=>{Object.assign(SES,v)}).catch(()=>{delete sesYukle[ad]});
sesYukle('kelime');
/* öğretmenin panelden kaydettiği sesler hazır seslerin önüne geçer */
const OGR={},ogrHazir=fetch('sesler.json?t='+Date.now()).then(r=>r.ok?r.json():{}).then(v=>{for(const k in v)if(/^sesler\/[\w-]+\.wav$/.test(v[k]))OGR[k]=v[k]}).catch(()=>{});
const sesVar=m=>OGR[m]||SES[m];
const calar=new Audio();
/* iPad ve iPhone, sesi ancak ilk dokunuşta açılan oynatıcıdan sonradan çalabilir */
addEventListener('pointerup',()=>{if(calar.src)return;calar.src='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';calar.play().catch(()=>{})},{once:true,capture:true});
function sus(){calma++;calar.pause();try{speechSynthesis.cancel()}catch{}}
function cihazSesi(m){try{const v=speechSynthesis.getVoices().find(v=>/^tr/i.test(v.lang));if(!v)return;const u=new SpeechSynthesisUtterance(m);u.lang='tr-TR';u.voice=v;u.rate=.8;speechSynthesis.speak(u)}catch{}}
async function soyle(...liste){if(sessiz)return;sus();const c=calma;await Promise.race([Promise.all([sesYukle('kelime'),ogrHazir,liste.some(m=>m?.length>1&&!sesVar(m))?sesYukle('hece'):0]),new Promise(r=>setTimeout(r,3000))]);if(c!==calma)return;
 for(const m of liste.filter(Boolean)){if(c!==calma)return;if(!sesVar(m)){if(kelimeler.some(k=>k.k===m)&&!KELIMELER.some(k=>k.k===m))cihazSesi(m);continue}
  calar.src=OGR[m]||'data:audio/mpeg;base64,'+SES[m];await new Promise(r=>{calar.onended=calar.onerror=r;calar.play().catch(r)})}}
function tin(iyi){if(sessiz)return;try{actx??=new (window.AudioContext||webkitAudioContext)();actx.resume();(iyi?[523,784]:[220]).forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+i*.11;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.24)})}catch{}}
/* Ünsüz tek başına "te, ke" diye okunmasın diye hazır seste yalnızca örnek kelime söylenir; öğretmen harfin sesini kaydettiyse önce o çalar. */
const ornek=h=>{const [a,s]=ORNEK[h].split(' ');return{k:a.replaceAll('-',''),simge:s}};
const harfSoyle=h=>soyle(h,ornek(h).k);
/* harf seçimi: öğretmen bir grubu ya da tek tek harfleri seçer */
const SIRA=GRUPLAR.flatMap(g=>g.harf);let kelimeler=KELIMELER;
const sirala=l=>SIRA.filter(h=>l.includes(h));
let secim=sirala((sakla('harfler')||GRUPLAR[Math.min(4,Math.max(0,+sakla('grup')||0))].harf.join('')).split(''));if(!secim.length)secim=[...GRUPLAR[0].harf];
const ayni=l=>l.length===secim.length&&l.every(h=>secim.includes(h));
const secimAd=()=>ayni(SIRA)?'Bütün harfler':GRUPLAR.find(g=>ayni(g.harf))?.ad||secim.join(' ');
function secimYap(l){secim=sirala(l);sakla('harfler',secim.join(''));document.querySelectorAll('.secici').forEach(seciciIsaretle)}
function harfDokun(h){const toplu=ayni(SIRA)||GRUPLAR.some(g=>ayni(g.harf));secimYap(toplu?[h]:secim.includes(h)?(secim.length>1?secim.filter(x=>x!==h):secim):[...secim,h])}
function seciciIsaretle(e){e.querySelectorAll('[data-sh]').forEach(b=>b.setAttribute('aria-pressed',secim.includes(b.dataset.sh)));e.querySelectorAll('[data-sg]').forEach(b=>b.setAttribute('aria-pressed',ayni(GRUPLAR[b.dataset.sg].harf)));e.querySelector('[data-hepsi]').setAttribute('aria-pressed',ayni(SIRA))}
function secici(e){e.classList.add('secici');e.innerHTML=GRUPLAR.map((g,i)=>`<div class="sg" role="group" aria-label="${g.ad}" style="--g:${g.renk}"><button type="button" class="sg-ad" data-sg="${i}">${g.ad}</button><div>${g.harf.map(h=>`<button type="button" data-sh="${h}" aria-label="${h} harfi">${h}</button>`).join('')}</div></div>`).join('')+'<button type="button" class="sg-hepsi" data-hepsi>Bütün harfler</button>';
 e.onclick=x=>{const b=x.target.closest('button');if(!b)return;if(b.dataset.sh)harfDokun(b.dataset.sh);else if(b.dataset.sg)secimYap(GRUPLAR[b.dataset.sg].harf);else if('hepsi' in b.dataset)secimYap(SIRA)};seciciIsaretle(e)}
/* içerik seçimi: seçilen son harfe kadar öğretilenler bilinir (en az ilk grup), sorular seçilen harflerden gelir */
const harfler=()=>SIRA.slice(0,Math.max(6,SIRA.indexOf(secim.at(-1))+1));
const secili1=m=>secim.some(h=>m.includes(h));
/* seçilen harfle az kelime çıkıyorsa aynı grubun öteki harfleri de kullanılır */
const bilinen=()=>{const al=l=>kelimeler.filter(k=>[...k.k].every(c=>l.includes(c))),a=al(harfler());if(a.filter(k=>secili1(k.k)).length>4)return a;const g=GRUPLAR.findIndex(g=>g.harf.includes(secim.at(-1)));return al(GRUPLAR.slice(0,g+1).flatMap(x=>x.harf))};
function kelimeSec(n,en=5){const h=karis(bilinen().filter(k=>k.simge||k.resim)),c=h.filter(k=>secili1(k.k)).slice(0,n);return karis([...c,...h.filter(k=>!c.includes(k)).slice(0,Math.max(0,en-c.length))])}
const farkli=(liste,n,haric)=>karis([...new Set(liste)].filter(x=>x!==haric)).slice(0,n);
function heceler(){const h=harfler(),u=h.filter(x=>UNLU.includes(x)),z=h.filter(x=>!UNLU.includes(x));return z.flatMap(s=>u.flatMap(v=>s==='ğ'||s==='j'?[v+s]:[s+v,v+s]))}
const resim=k=>k.resim?`<img src="${kac(k.resim)}" alt="">`:`<span aria-hidden="true">${kac(k.simge)}</span>`;
const dinle='<button type="button" class="dugme acik" data-dinle>'+ik('ses')+'Dinle</button>';

/* oyun motoru */
let tur=0;
const O={el:null,no:0,toplam:0,hata:0,temiz:true,oyun:null};
const sonra=(f,ms)=>{const t=tur;setTimeout(()=>t===tur&&f(),ms)};
function oyunAc(o){
 tur++;O.oyun=o;O.no=O.hata=0;O.temiz=true;
 const e=$('#oyunEkrani');e.hidden=false;$('#ana').hidden=true;e.style.setProperty('--g',o.renk);document.title=o.ad+' | Zülfiye Öğretmen';
 e.innerHTML=`<div class="oyun-ust"><a href="#oyunlar" aria-label="Oyunlara dön">${ik('geri')}</a><h2 tabindex="-1">${o.ad}</h2>
 <button type="button" id="harfSec" class="harf-sec" aria-label="Harf seç, şu an: ${secimAd()}"><span>Harf seç</span><b>${secimAd()}</b></button>
 <button type="button" id="sesDugme"></button><button type="button" id="tamEkran" aria-label="Tam ekran">${ik('tam')}</button></div>
 <div class="ilerle" id="ilerle" aria-hidden="true"></div><main class="oyun-alan" id="alan"></main><div class="gizli" role="status" id="duyuru"></div>`;
 const sd=$('#sesDugme'),ciz=()=>{sd.innerHTML=ik(sessiz?'sessiz':'ses');sd.setAttribute('aria-label',sessiz?'Sesi aç':'Sesi kapat')};ciz();
 sd.onclick=()=>{sessiz=!sessiz;sakla('sessiz',sessiz?'1':'0');if(sessiz)sus();ciz()};
 $('#harfSec').onclick=()=>{const p=document.createElement('dialog');p.className='sec-pencere';p.innerHTML='<h2>Hangi harfler?</h2><p>Bir ya da birkaç harf seç. Grup adına basarsan o grubun hepsi seçilir.</p><div></div><button type="button" class="dugme">Oyunu başlat</button>';secici(p.querySelector('div'));p.querySelector('.dugme').onclick=()=>p.close();p.onclose=()=>{p.remove();if(O.oyun===o&&!e.hidden)oyunAc(o)};e.append(p);p.showModal()};
 const tam=$('#tamEkran');if(!document.fullscreenEnabled)tam.hidden=true;
 tam.onclick=()=>(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});
 O.el=$('#alan');scrollTo(0,0);e.querySelector('h2').focus({preventScroll:true});
 O.veri=o.hazirla?o.hazirla():null;O.toplam=o.turlu?O.veri.length:0;yeniTur();
}
function yeniTur(){O.temiz=true;$('#ilerle').innerHTML=Array.from({length:O.toplam},(_,i)=>`<i class="${i<O.no?'dolu':''}"></i>`).join('');O.oyun.ciz(O.el,O.turVeri=O.toplam?O.veri[O.no]:O.veri)}
const duyur=m=>{const d=$('#duyuru');if(d)d.textContent=m};
function yanlis(b){tin(false);if(O.temiz){O.hata++;O.temiz=false}b.classList.remove('yanlis');void b.offsetWidth;b.classList.add('yanlis');duyur('Tekrar dene')}
function bitti(ms=1300){duyur('Doğru');sonra(()=>{O.no++;O.no<O.toplam?yeniTur():sonuc(O.toplam-O.hata,O.toplam)},ms)}
function sonuc(d,t){const y=d>=t*.9?3:d>=t*.6?2:1;$('#ilerle').innerHTML='';
 O.el.innerHTML=`<div class="sonuc"><h3>${['','Güzel deneme!','Çok iyi!','Harika!'][y]}</h3><div class="yildizlar" role="img" aria-label="${y} yıldız">${[1,2,3].map(i=>`<span class="${i>y?'sonuk':''}">${ik('yildiz',84)}</span>`).join('')}</div><p class="yonerge" style="margin:16px auto 24px">${t} sorudan ${d} tanesini ilk denemede bildin.</p>
 <div class="sira"><button class="dugme" type="button" id="yine">Yeniden oyna</button><a class="dugme acik" href="#oyunlar">Başka oyun seç</a></div></div>`;
 tin(true);soyle(['','Güzel deneme','Çok iyi','Harika'][y]);$('#yine').onclick=()=>oyunAc(O.oyun);$('#yine').focus()}
const secenek=(e,dogru,ok)=>e.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(O.kilit===tur+'-'+O.no)return;if(b.dataset.s===dogru){O.kilit=tur+'-'+O.no;b.classList.add('dogru');tin(true);ok(b);bitti()}else yanlis(b)});

const OYUNLAR=[
{id:'harf-kartlari',ad:'Harf Kartları',acik:'Karta dokun, harfi ve kelimesini dinle.',renk:'#D93A2B',genis:1,
 sahne:'<i class="kare">Aa</i><i class="kare sari">👩</i><i class="kare">Ee</i><i class="kare sari">🍎</i>',
 hazirla:()=>({i:0}),ciz(e,v){const h=secim,x=h[v.i%=h.length],o=ornek(x);
 e.innerHTML=`<button type="button" class="kart" id="kart"><span class="iri">${x==='ğ'?'':buyuk(x)+' '}${x}</span><span class="alt">${o.simge} ${o.k}</span></button><div class="sira" ${h.length<2?'hidden':''}><button class="dugme acik" type="button" id="onc">Önceki</button><button class="dugme" type="button" id="snr">Sonraki</button></div>
 <div class="sira kucuk" ${h.length<2?'hidden':''}>${h.map((y,i)=>`<button type="button" class="tas ${i===v.i?'secili':''}" data-i="${i}" aria-label="${y} harfi">${y}</button>`).join('')}</div>`;
 const git=i=>{v.i=(i+h.length)%h.length;this.ciz(e,v);harfSoyle(h[v.i])};
 $('#kart').onclick=()=>harfSoyle(x);$('#onc').onclick=()=>git(v.i-1);$('#snr').onclick=()=>{git(v.i+1);$('#snr').focus()};e.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>git(+b.dataset.i))}},
{id:'harf-yazma',ad:'Harf Yazma',acik:'Harfin üzerinden parmağınla geç.',renk:'#1B57C4',
 sahne:`<svg width="170" height="118" viewBox="-10 -12 170 136" aria-hidden="true"><rect x="-10" y="-12" width="170" height="136" rx="14" fill="#fff"/>${yaziSatiri(-10,170)}${harfCizgi('A',8,'#1D2350')}${harfCizgi('a',100,'#D93A2B')}</svg>`,
 hazirla:()=>({i:0,b:false}),ciz(e,v){const h=secim,x=h[v.i%=h.length],H=v.b&&x!=='ğ'?buyuk(x):v.b?'Ğ':x,ds=HARF[H].slice(1),x0=145-HARF[H][0]/2;
 let sn=[];const no=ds.map((d,i)=>{let[,a,b]=d.match(/^M(-?[\d.]+) (-?[\d.]+)/).map(Number);while(sn.some(s=>Math.hypot(s[0]-a,s[1]-b)<13))a+=13;sn.push([a,b]);return`<g transform="translate(${x0+a} ${b})"><circle r="5.6" fill="#24743a"/><text y="2.9" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff" font-family="sans-serif">${i+1}</text></g>`}).join('');
 e.innerHTML=`<p class="yonerge">${H} harfinin üzerinden geç. Yeşil noktadan başla.</p><div class="defter"><svg viewBox="0 -45 290 200" aria-hidden="true">${yaziSatiri(0,290)}${harfCizgi(H,x0,'#c3c8da')}<g id="goster"></g>${no}</svg><canvas id="cz" aria-label="Yazı alanı"></canvas></div>
 <div class="sira"><button class="dugme acik" type="button" id="nasil">Nasıl yazılır?</button><button class="dugme acik" type="button" id="sil">Temizle</button><button class="dugme acik" type="button" id="bk">${v.b?'Küçük harf':'Büyük harf'}</button><button class="dugme" type="button" id="snr" ${h.length<2?'hidden':''}>Sonraki harf</button></div>`;
 const c=$('#cz'),w=c.clientWidth,y=c.clientHeight,r=Math.min(devicePixelRatio||1,2);c.width=w*r;c.height=y*r;
 const g=c.getContext('2d');g.scale(r,r);g.strokeStyle=g.fillStyle='#D93A2B';g.lineWidth=y*.045;g.lineCap=g.lineJoin='round';let s=null;const sil=()=>g.clearRect(0,0,w,y);
 const yer=z=>{const b=c.getBoundingClientRect();return[z.clientX-b.left,z.clientY-b.top]};
 c.onpointerdown=z=>{try{c.setPointerCapture(z.pointerId)}catch{}s=yer(z);g.beginPath();g.arc(...s,g.lineWidth/2,0,7);g.fill()};
 c.onpointermove=z=>{if(!s)return;const n=yer(z);g.beginPath();g.moveTo(...s);g.lineTo(...n);g.stroke();s=n};c.onpointerup=c.onpointercancel=()=>s=null;
 /* çizgileri yazım yönünde sırayla gösterir */
 $('#nasil').onclick=()=>{sil();const k=$('#goster');k.innerHTML=harfCizgi(H,x0,'#1B57C4');let t=0;const ps=[...k.querySelectorAll('path')];ps.forEach(p=>{const u=p.getTotalLength(),ms=Math.max(260,u*9);p.style.strokeDasharray=u+' 999';p.style.strokeDashoffset=u;p.style.visibility='hidden';
  const a=p.animate([{strokeDashoffset:u,visibility:'visible'},{strokeDashoffset:0,visibility:'visible'}],{duration:ms,delay:t,fill:'forwards',easing:'ease-in-out'});t+=ms+250;if(p===ps.at(-1))a.onfinish=()=>sonra(()=>{if(k.contains(p))k.innerHTML=''},900)})};
 $('#sil').onclick=sil;$('#bk').onclick=()=>{v.b=!v.b;this.ciz(e,v)};$('#snr').onclick=()=>{v.i++;tin(true);this.ciz(e,v)}}},
{id:'harf-avi',ad:'Harf Avı',acik:'Aynı harfin hepsini bul.',renk:'#0A7D78',turlu:1,
 sahne:'<i class="kare">n</i><i class="kare sari">a</i><i class="kare sari">A</i>',
 hazirla:()=>{const l=karis(secim);return Array.from({length:Math.min(6,Math.max(3,l.length))},(_,i)=>l[i%l.length])},
 ciz(e,x){let k=5;const d=harfler().filter(y=>y!==x),b=y=>y!=='ğ'&&y!=='ı'&&Math.random()<.35?buyuk(y):y,t=karis([...Array(5)].map(()=>[x,b(x)]).concat([...Array(13)].map(()=>{const y=rast(d);return[y,b(y)]})));
 e.innerHTML=`<p class="yonerge"><span class="yuva dolu" style="display:inline-grid;margin-right:12px">${x}</span> harfini 5 kez bul. Kalan: <b id="kln">5</b></p><div class="av">${t.map(([y,z])=>`<button type="button" class="tas" data-h="${y}">${z}</button>`).join('')}</div>`;harfSoyle(x);
 e.querySelectorAll('[data-h]').forEach(q=>q.onclick=()=>{if(q.classList.contains('dogru')||!k)return;if(q.dataset.h!==x)return yanlis(q);q.classList.add('dogru');tin(true);$('#kln').textContent=--k;if(!k)bitti(900)})}},
{id:'hece-balonlari',ad:'Hece Balonları',acik:'Söylenen heceyi bul, balonunu patlat.',renk:'#C42A78',turlu:1,genis:1,
 sahne:'<i class="balon" style="--b:#1B57C4">ta</i><i class="balon" style="--b:#D93A2B">el</i><i class="balon" style="--b:#6A3FC0">ne</i><i class="balon" style="--b:#0A7D78">la</i>',
 hazirla:()=>karis(heceler().filter(secili1)).slice(0,8),
 ciz(e,x){const hep=heceler(),ters=[...x].reverse().join(''),s=karis([x,...(hep.includes(ters)?[ters]:[]),...farkli(hep.filter(q=>q!==ters),6,x)].slice(0,6)),r=GRUPLAR.map(g=>g.renk),dar=innerWidth<640,sesli=sesVar(x)&&!sessiz;
 e.innerHTML=`<p class="yonerge">${sesli?'Dinlediğin heceyi patlat.':'Büyük harfle yazılan heceyi patlat.'}</p><div class="sira">${sesli?dinle:''}<span class="yuva dolu" id="hedef">${sesli?'?':buyuk(x)}</span></div><div class="gok">${s.map((y,i)=>{const n=dar?3:6;return`<button type="button" class="balon" data-s="${y}" style="--b:${r[i%5]};left:${(i%n)*(100/n)+(dar?3:2)}%;top:${dar?(i/3|0)*50+4:i%2*32+8}%;animation-delay:-${i*.7}s">${y}</button>`}).join('')}</div>`;
 const d=()=>soyle(x);if(sesli){e.querySelector('[data-dinle]').onclick=d;sonra(d,250);$('#hedef').onclick=()=>$('#hedef').textContent=buyuk(x)}
 secenek(e,x,b=>{b.classList.add('patla');$('#hedef').textContent=x})}},
{id:'hece-makinesi',ad:'Hece Makinesi',acik:'İki harfi birleştir, heceni oku.',renk:'#6A3FC0',genis:1,
 sahne:'<i class="kare">l</i><i class="kare sari">a</i><i class="kare" style="background:#0000;color:#fff">=</i><i class="kare">la</i>',
 hazirla:()=>({s:secim.find(x=>!UNLU.includes(x))||'t',u:secim.find(x=>UNLU.includes(x))||'a',t:secim[0]==='ğ'}),ciz(e,v){const h=harfler(),z=h.filter(x=>!UNLU.includes(x)),u=h.filter(x=>UNLU.includes(x));if(!h.includes(v.s))v.s=z[0];if(!h.includes(v.u))v.u=u[0];
 const hc=v.t?v.u+v.s:v.s+v.u,b=bilinen().filter(k=>k.h.includes(hc)).slice(0,4),t=(l,q)=>l.map(x=>`<button type="button" class="tas ${x===v[q]?'secili':''}" data-q="${q}" data-x="${x}">${x}</button>`).join('');
 e.innerHTML=`<div class="makine"><button type="button" class="tas" id="hece" aria-label="${hc} hecesini dinle">${hc}</button><button type="button" class="dugme" id="cevir">Yer değiştir</button></div>
 <p class="ipucu">${b.length?b.map(k=>(k.simge?kac(k.simge)+' ':'')+kac(k.h.join('-'))).join('&emsp;'):'&nbsp;'}</p><div class="sira kucuk">${t(u,'u')}</div><div class="sira kucuk">${t(z,'s')}</div>`;
 const y=()=>{this.ciz(e,v);soyle(v.t?v.u+v.s:v.s+v.u)};$('#hece').onclick=()=>soyle(hc);$('#cevir').onclick=()=>{v.t=!v.t;y();$('#cevir').focus()};e.querySelectorAll('[data-q]').forEach(q=>q.onclick=()=>{v[q.dataset.q]=q.dataset.x;y()})}},
{id:'kelime-kur',ad:'Kelime Kur',acik:'Heceleri sırala, kelimeyi tamamla.',renk:'#1B57C4',turlu:1,
 sahne:'<i class="kare">el</i><i class="kare bos">ma</i>',hazirla:()=>kelimeSec(8),
 ciz(e,k){const p=k.h.length>1?k.h:[...k.k];let n=0;
 e.innerHTML=`<p class="yonerge">${k.h.length>1?'Heceleri':'Harfleri'} sırayla seç.</p><div class="buyuk-resim">${resim(k)}</div><div class="sira">${p.map(()=>'<span class="yuva"></span>').join('')}</div><div class="sira">${karis(p).map(x=>`<button type="button" class="tas" data-p="${kac(x)}">${kac(x)}</button>`).join('')}</div>`;
 e.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{if(n>=p.length)return;if(b.dataset.p!==p[n])return yanlis(b);const y=e.querySelectorAll('.yuva')[n++];y.textContent=b.dataset.p;y.classList.add('dolu');b.classList.add('gitti');tin(true);if(n===p.length){soyle(k.k);bitti(1600)}else soyle(k.h.length>1?b.dataset.p:'')})}},
{id:'resim-kelime',ad:'Resmi Oku',acik:'Resme bak, doğru kelimeyi seç.',renk:'#D93A2B',turlu:1,
 sahne:'<i class="kare sari">🌷</i><i class="kare">lale</i>',hazirla:()=>kelimeSec(8),
 ciz(e,k){const s=karis([k.k,...farkli(bilinen().map(x=>x.k),3,k.k)]);
 e.innerHTML=`<p class="yonerge">Resimdeki hangisi?</p><div class="buyuk-resim">${resim(k)}</div><div class="sira">${s.map(x=>`<button type="button" class="tas" data-s="${kac(x)}">${kac(x)}</button>`).join('')}</div>`;secenek(e,k.k,()=>soyle(k.k))}},
{id:'eksik-harf',ad:'Eksik Harf',acik:'Kelimenin kayıp harfini bul.',renk:'#C42A78',turlu:1,
 sahne:'<i class="kare">k</i><i class="kare bos">?</i><i class="kare">r</i>',hazirla:()=>kelimeSec(8),
 ciz(e,k){const a=[...k.k],yr=a.map((_,i)=>i),i=rast(yr.some(i=>secim.includes(a[i]))?yr.filter(i=>secim.includes(a[i])):yr),s=karis([a[i],...farkli(harfler().filter(h=>UNLU.includes(h)===UNLU.includes(a[i])),2,a[i])]);
 e.innerHTML=`<p class="yonerge">Hangi harf eksik?</p><div class="buyuk-resim">${resim(k)}</div><div class="sira" style="gap:6px">${a.map((x,j)=>`<span class="yuva ${j===i?'':'dolu'}" style="min-width:58px;padding-inline:10px">${j===i?'?':x}</span>`).join('')}</div><div class="sira">${s.map(x=>`<button type="button" class="tas" data-s="${x}">${x}</button>`).join('')}</div>`;
 secenek(e,a[i],()=>{const y=e.querySelectorAll('.yuva')[i];y.textContent=a[i];y.classList.add('dolu');soyle(k.k)})}},
{id:'hafiza',ad:'Hafıza Kartları',acik:'Resim ile kelimesini eşleştir.',renk:'#0A7D78',
 sahne:'<i class="kare">🍋</i><i class="kare sari">?</i><i class="kare">?</i>',
 hazirla:()=>kelimeSec(6,6),ciz(e,ks){let ac=[],kalan=ks.length,hata=0;const t=karis(ks.flatMap((k,i)=>[[i,'r'],[i,'k']]));
 e.innerHTML=`<p class="yonerge">İki kart aç, resim ile kelimeyi eşleştir.</p><div class="hafiza">${t.map((_,i)=>`<button type="button" class="tas kapali" data-i="${i}" aria-label="Kapalı kart ${i+1}">?</button>`).join('')}</div>`;
 const ka=b=>{b.className='tas kapali';b.textContent='?';b.setAttribute('aria-label','Kapalı kart '+(+b.dataset.i+1))};
 e.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{if(ac.length>1||!b.classList.contains('kapali'))return;const[n,q]=t[b.dataset.i],k=ks[n];b.classList.remove('kapali');b.removeAttribute('aria-label');if(q==='r'){b.classList.add('resimli');b.innerHTML=resim(k);b.setAttribute('aria-label','Resim: '+k.k)}else b.textContent=k.k;soyle(k.k);ac.push([b,n]);
 if(ac.length===2){const[[x,m],[y,o]]=ac;if(m===o){x.classList.add('dogru');y.classList.add('dogru');tin(true);ac=[];if(!--kalan)sonra(()=>{O.el.innerHTML='';sonuc(Math.max(1,6-Math.max(0,hata-5)),6);O.el.querySelector('.sonuc p').textContent=hata+6+' hamlede bütün eşleri buldun.'},1300)}else{hata++;sonra(()=>{ka(x);ka(y);ac=[]},1200)}}})}}
];
