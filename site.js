const loko=`<svg class="loko" viewBox="0 0 184 170" aria-hidden="true"><g fill="#fff"><circle cx="38" cy="20" r="13"/><circle cx="60" cy="13" r="10"/><circle cx="19" cy="31" r="8"/></g><rect x="30" y="42" width="26" height="34" fill="#1D2350"/><rect x="24" y="36" width="38" height="12" rx="5" fill="#D93A2B"/><rect x="16" y="72" width="104" height="58" rx="20" fill="#1B57C4"/><rect x="98" y="34" width="78" height="96" rx="8" fill="#D93A2B"/><rect x="90" y="24" width="94" height="16" rx="8" fill="#1D2350"/><rect x="114" y="52" width="46" height="36" rx="8" fill="#fff"/><circle cx="137" cy="72" r="13" fill="#F2B98B"/><path d="M123 71c0-22 28-22 28 0-7-7-20-8-28 0z" fill="#5a2e16"/><circle cx="132" cy="73" r="1.800" fill="#1D2350"/><circle cx="142" cy="73" r="1.800" fill="#1D2350"/><path d="M133 78q4 4 8 0" stroke="#1D2350" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="8" y="122" width="172" height="14" rx="6" fill="#1D2350"/><path d="M8 136l-6 16h28v-16z" fill="#FFC72C" stroke="#1D2350" stroke-width="4"/><circle cx="20" cy="98" r="8" fill="#FFC72C"/><g fill="#1D2350"><circle cx="62" cy="142" r="17"/><circle cx="142" cy="138" r="22"/></g><g fill="#fff"><circle cx="62" cy="142" r="6"/><circle cx="142" cy="138" r="8"/></g></svg>`;
const veriEl=document.querySelector('#tren');
veriEl.innerHTML=loko+GRUPLAR.map((g,i)=>`<div class="vagon" style="--g:${g.renk}"><i></i><div class="harfler" role="group" aria-label="${g.ad} harf grubu">${g.harf.map(h=>`<button type="button" data-h="${h}" data-g="${i}" aria-pressed="false">${h}</button>`).join('')}</div></div>`).join('');
let secili='a';
function kart(){const o=ornek(secili),i=GRUPLAR.findIndex(g=>g.harf.includes(secili)),k=$('#harfKarti');k.style.setProperty('--g',GRUPLAR[i].renk);
 k.innerHTML=`<span class="iri">${secili==='ğ'?'':buyuk(secili)+' '}${secili}</span><span class="res" aria-hidden="true">${o.simge}</span><span class="kel">${o.k}</span>${ik('ses',34)}`;
 veriEl.querySelectorAll('[data-h]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.h===secili))}
veriEl.onclick=e=>{const b=e.target.closest('[data-h]');if(!b)return;secili=b.dataset.h;kart();harfSoyle(secili)};
$('#harfKarti').onclick=()=>harfSoyle(secili);kart();
function grupSec(i){grup=i;sakla('grup',i);$('#gruplar').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
$('#gruplar').innerHTML=GRUPLAR.map((g,i)=>`<button type="button" style="--g:${g.renk}">${i?'+ ':''}${g.ad}</button>`).join('');
$('#gruplar').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>grupSec(i));grupSec(grup);
$('#oyunIzgara').innerHTML=OYUNLAR.map(o=>`<a class="oyun ${o.genis?'genis':''}" href="#oyun-${o.id}" style="--g:${o.renk}"><div class="sahne" aria-hidden="true">${o.sahne}</div><div class="yazi"><b>${o.ad}</b><span>${o.acik}</span></div></a>`).join('');
/* materyaller */
let mats=[],kat='';
const HARFSIMGE={harf:'a',hece:'la',kelime:'el',metin:'Aa',kagit:'✎',oyun:'?',video:'▶'};
function matCiz(){const q=kucuk($('#ara').value.trim()),l=mats.filter(m=>(!kat||m.kategori===kat)&&kucuk(m.baslik+' '+(m.aciklama||'')).includes(q));
 let s=l.map(m=>{const a=guvenliAdres(m.adres),r=guvenliAdres(m.kapak);if(!a)return'';return`<a class="mat" href="${kac(a)}" target="_blank" rel="noopener"><div class="kapak" ${r?`style="background-image:url('${kac(r)}')"`:''}>${r?'':HARFSIMGE[m.kategori]||'a'}</div><div class="bilgi"><h3>${kac(m.baslik)}</h3><p>${kac(m.aciklama)}</p><small>${kac([KATEGORILER[m.kategori],GRUPLAR[m.grup===''?-1:m.grup]?.ad].filter(Boolean).join(', '))}</small></div></a>`}).join('');
 if(q&&!l.length)s='<div class="yer"><b>Bu aramada materyal yok</b>Başka bir kelime dene.</div>';
 else if(!q)for(let i=l.length;i<Math.max(3,Math.ceil(l.length/3)*3);i++)s+=`<div class="yer"><b>${kat?KATEGORILER[kat]:['Hece','Kelime','Okuma metni'][i%3]}</b>Yeni materyal yakında burada</div>`;
 $('#matIzgara').innerHTML=s}
$('#suzgec').innerHTML=[['','Hepsi'],...Object.entries(KATEGORILER)].map(([k,a])=>`<button type="button" data-k="${k}" aria-pressed="${!k}">${a}</button>`).join('');
$('#suzgec').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;kat=b.dataset.k;$('#suzgec').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));matCiz()};
$('#ara').oninput=matCiz;matCiz();
const veriHazir=fetch('materyaller.json?t='+Date.now()).then(r=>{if(!r.ok)throw 0;return r.json()}).then(v=>{mats=v.materyaller||[];kelimeler=[...(v.kelimeler||[]).map(x=>kelimeYap(x.kelime,x.simge,guvenliAdres(x.resim))).filter(Boolean),...KELIMELER];matCiz()}).catch(()=>{$('#matIzgara').innerHTML='<div class="yer"><b>Materyaller yüklenemedi</b>İnternet bağlantını denetleyip sayfayı yenile.</div>'});
/* sayfa yönü */
async function yon(){const o=OYUNLAR.find(o=>'#oyun-'+o.id===location.hash);if(o){await Promise.race([veriHazir,new Promise(r=>setTimeout(r,2500))]);if(location.hash==='#oyun-'+o.id)oyunAc(o);return}
 if(!$('#oyunEkrani').hidden){tur++;try{speechSynthesis.cancel()}catch{}if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});$('#oyunEkrani').hidden=true;$('#oyunEkrani').innerHTML='';$('#ana').hidden=false;document.title='Zülfiye Öğretmen';document.querySelector(location.hash||'#basla')?.scrollIntoView({behavior:'instant'})}}
addEventListener('hashchange',yon);yon();
