{
const START='2027-01-01', $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const at=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c,12)};
const plus=(s,n)=>{const d=at(s);d.setDate(d.getDate()+n);return iso(d)};
const span=(a,b)=>{const o=[];for(let d=a;d<=b;d=plus(d,1))o.push(d);return o};
const today=()=>{const t=iso(new Date(Date.now()-3*36e5));return t<START?START:t};   // gün 03.00'te döner
const mlen=ym=>new Date(+ym.slice(0,4),+ym.slice(5),0).getDate();
const mname=ym=>at(ym+'-01').toLocaleDateString('tr-TR',{month:'long'});
const BASE=[
 {id:'sabah',n:'Sabah namazı',k:'pray',core:true},{id:'kitap',n:'Kitap',k:'count',t:20,u:'sayfa',core:true},{id:'dis',n:'Diş fırçalama',k:'check',core:true},
 {id:'cami',n:'Sabahı camide kıldım',k:'check'},{id:'kosu',n:'Yürüyüş veya koşu',k:'check'},{id:'dis2',n:'Dişleri ikinci kez fırçala',k:'check'}];
const CAMPS=[[0,'Vadi','vadi'],[3,'Sisli geçit','sis'],[7,'Çam ormanı','orman'],[14,'Orman sırtı','sirt'],[21,'Göl','gol'],[30,'Akşam kıyısı','kamp'],[45,'Karlı orman','yuksek'],[66,'Bulutların üstü','bulut'],[90,'Kartal kayası','kartal'],[120,'Kar çizgisi','zirve'],[180,'Mor bulutlar','bkamp'],[250,'Yıldızlı gece','son'],[365,'Zirve','tepe']];
const IDEAS=['Sabahın ilk 30 dakikası telefonsuz','10 dakika yürüyüş','Yatsı namazı','Gece yarısından önce yatak','5 dakika gün muhasebesi'];

/* hesap: rutin h, d gününde temel mi */
const core=(h,d)=>!!h.core&&(!h.cs||h.cs<=d);
const done=(h,v)=>h.k==='count'?(+v||0)>=h.t:!!v;
const isFull=(hs,v,d)=>{const c=hs.filter(h=>core(h,d));return c.length>0&&c.every(h=>done(h,v?.[h.id]))};
function chain(days,now){
  let cur=0,best=0,total=0,spare=0,broke='';const st={};
  for(const d of span(START,now)){
    if(days['g-'+d]?.full){cur++;total++;st[d]='full';if(cur%7===0)spare=Math.min(2,spare+1);best=Math.max(best,cur)}
    else if(d===now)st[d]='';
    else if(cur&&spare){spare--;st[d]='mend'}
    else if(cur){cur=0;st[d]='broke';broke=d}
  }
  return{cur,best,total,spare,st,broke}
}
const leg=t=>{let i=0;while(i<CAMPS.length-2&&CAMPS[i+1][0]<=t)i++;const a=CAMPS[i],b=CAMPS[i+1];return{a:t>=b[0]?b:a,b,p:Math.min(1,(t-a[0])/(b[0]-a[0])),left:Math.max(0,b[0]-t)}};
const month=(A,ym,now)=>{const n=mlen(ym);let f=0,miss=0;for(let i=1;i<=n;i++){const d=ym+'-'+String(i).padStart(2,'0');if(A['g-'+d]?.full)f++;else if(d<now)miss++}return{n,f,miss,need:n-3,won:f>=n-3}};
self.__z={chain,isFull,leg,plus,month};

let docs={},wait={},ready=false,col=null,sel=0,ym=today().slice(0,7),draft=null,note='',page='bugun',range=7,cmsg='';const KEY='zincir-yolu-v1',pic=n=>self.IMG?.[n]||n+'.jpg';
const all=()=>({...docs,...wait}),habits=()=>all().ayar?.h||BASE,dayId=()=>plus(today(),-sel);
const T={full:'tam gün',mend:'yedek halka',broke:'koptu'};

function render(){
  const now=today(),A=all(),c=chain(A,now),hs=habits();
  hero(c);if(page==='bugun')pToday(A,c,hs,now);if(page==='istatistik')pStats(A,c,hs,now);if(page==='yol')pRoad(A,c,now);if(page==='bagla')pLink(A,c,hs,now);
  for(const p of['bugun','istatistik','yol','bagla'])$('p-'+p).hidden=p!==page;
  for(const b of $('nav').children)b.setAttribute('aria-pressed',b.dataset.p===page);
  $('edit').disabled=!ready;
}
function hero(c){
  const L=leg(c.total),src=pic(L.a[2]);$('cur').textContent=c.cur;
  if($('art').getAttribute('src')!==src){$('art').src=src;if(L.left<=3)new Image().src=pic(L.b[2])}
  $('la').textContent=L.a[1];$('lb').textContent=L.left?`${L.b[1]}, ${L.left} gün`:'365 basamak tamam';$('lp').style.width=Math.max(2,L.p*100)+'%';
}

/* bugün */
const TICK='<svg class="tick" viewBox="0 0 24 24"><path d="M5 12.5l4.500 4.500L19 7.500"/></svg>';
function pToday(A,c,hs,now){
  const d=dayId(),v=A['g-'+d]?.v||{},tv=A['g-'+now]?.v||{},rest=hs.filter(h=>core(h,now)&&!done(h,tv[h.id])).length,y=plus(now,-1),L=leg(c.total);
  if(ready){const camp=CAMPS.find(x=>x[0]===c.total&&x[0]);
    $('say').textContent=note||(A['g-'+now]?.full?(camp?`${camp[1]} durağına vardın. Beş dakika dur, manzaraya bak.`:'Bugünün halkası tamam. Gerisi sana kalmış.')
    :c.broke===y?`Zincir koptu ama ${c.total} basamak duruyor. Bugün yeni halka.`:c.st[y]==='mend'?`Dünü yedek halka kurtardı. Bugün ${rest} iş kaldı.`:`Bugünün halkasına ${rest} iş kaldı.`)}
  $('week').innerHTML=[6,5,4,3,2,1,0].map(i=>{const q=plus(now,-i),s=q<START?'':c.st[q]||'',can=i<2&&q>=START;return`<button type="button" class="${s} ${can?'can':''}" ${can?`data-s="${i}"`:'tabindex="-1"'} aria-pressed="${i===sel}" aria-label="${at(q).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})}, ${T[s]||'boş'}">${i===0?'Bugün':i===1?'Dün':at(q).toLocaleDateString('tr-TR',{weekday:'short'})}<i>${+q.slice(8)}</i></button>`}).join('');
  $('dayname').textContent=at(d).toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'});
  const ae=document.activeElement,dis=ready?'':'disabled';
  if(!(ae?.tagName==='INPUT'&&$('list').contains(ae))){
    const fid=ae?.dataset?.f;
    $('list').innerHTML=hs.filter(h=>core(h,d)).map(h=>{const x=v[h.id],ok=done(h,x),id=esc(h.id),p=h.k==='count'?Math.min(1,(+x||0)/h.t):ok?1:0;
      const sub=h.k==='count'?`${+x||0} / ${+h.t} ${esc(h.u||'')}`:h.k==='pray'?(x==='kaza'?'Kazası kılındı':ok?'Vaktinde kılındı':'Dokun: vaktinde kıldım'):ok?'Tamam':'Dokun: yaptım';
      const b=(val,t,on)=>`<button type="button" ${dis} data-f="${id}${val}" data-v="${val}" class="${on?'on':''}">${t}</button>`;
      const more=h.k==='count'?`<div class="more">${b('-5','−5')}<input type="number" id="c-${id}" min="0" max="9999" inputmode="numeric" ${dis} value="${+x||0}" aria-label="${esc(h.n)} miktarı">${b('+5','+5')}${b('+10','+10')}</div>`:h.k==='pray'&&x!=='vakit'?`<div class="more">${b('kaza',x==='kaza'?'Kaza olarak işaretli':'Kaçırdım, kazasını kıldım',x==='kaza')}</div>`:'';
      return`<div class="hab ${ok?'ok':''}" data-h="${id}"><div><b>${esc(h.n)}</b><small>${sub}</small></div><button type="button" class="ck" ${dis} data-f="${id}" data-v="!" aria-pressed="${ok}" aria-label="${esc(h.n)}"><svg viewBox="0 0 60 60"><circle class="r" cx="30" cy="30" r="26.500"/>${p&&!ok?`<circle class="p" cx="30" cy="30" r="26.500" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100-p*100}"/>`:''}</svg><span>${ok?TICK:h.k==='count'?+x||0:''}</span></button>${more}</div>`}).join('')||'<p>Temel rutin yok. Rutinler düğmesinden en az bir tane seç.</p>';
    $('extra').innerHTML=hs.filter(h=>!core(h,d)).map(h=>`<button type="button" ${dis} data-h="${esc(h.id)}" data-f="${esc(h.id)}" data-v="!" aria-pressed="${done(h,v[h.id])}">${esc(h.n)}${h.k==='count'?` (${+h.t})`:''}${h.core?', yarın temel':''}</button>`).join('');
    if(fid)document.querySelector(`#p-bugun [data-f="${CSS.escape(fid)}"]`)?.focus({preventScroll:true});
  }
  const m=now.slice(0,7),M=month(A,m,now),nm=mname(plus(m+'-28',7).slice(0,7)),left=3-M.miss;
  $('goal').innerHTML=`<h3>${mname(m)} hedefi: ${M.need} tam gün</h3><div class="bar"><i style="width:${Math.min(100,M.f/M.need*100)}%"></i></div><p class="s">${M.f} gün tamam. ${M.won?`Hedef tuttu, ${nm} başında yeni bir rutin seçeceksin.`:left>0?`${left} boş gün hakkın var. Tutturursan ${nm} başında rutinine 1 yeni şey ekliyorsun.`:left===0?'Boş gün hakkın bitti, kalan her gün önemli.':`Bu ay hedef kaçtı, ${nm} aynı rutinlerle devam. Zincirin yine de sayıyor.`}</p>`;
  gift(A,hs,now);
}
function gift(A,hs,now){
  const pm=plus(now.slice(0,7)+'-01',-1).slice(0,7),g=$('gift'),on=ready&&pm>=START.slice(0,7)&&month(A,pm,now).won&&!A['s-'+pm];
  if(!on){g.hidden=true;return}if(!g.hidden)return;g.hidden=false;
  const ex=hs.filter(h=>!h.core).map(h=>[h.id,h.n]),names=new Set(hs.map(h=>h.n));
  g.innerHTML=`<h2>${mname(pm)} tamam</h2><p>Bu ay rutinine tek bir şey ekle. Yarından itibaren zincire dahil olur.</p><div>${[...ex.map(([i,n])=>`<button type="button" data-id="${esc(i)}">${esc(n)}</button>`),...IDEAS.filter(n=>!names.has(n)).map(n=>`<button type="button" data-n="${esc(n)}">${esc(n)}</button>`)].slice(0,6).join('')}<form><input id="gn" maxlength="40" aria-label="Kendi rutinin" placeholder="Kendin yaz"><button>Ekle</button></form><button type="button" data-skip="1">Bu ay aynı kalsın</button></div>`;
  g.dataset.pm=pm;
}
async function take(o){
  const cs=plus(today(),1),h=habits().map(x=>({...x})),pm=$('gift').dataset.pm;$('gift').hidden=true;
  if(o.id)Object.assign(h.find(x=>x.id===o.id),{core:true,cs});else if(o.n)h.push({id:'r'+Date.now().toString(36),n:o.n,k:'check',core:true,cs});
  if(!o.skip&&!await put('ayar',{h}))return;put('s-'+pm,o)
}
$('gift').addEventListener('click',e=>{const s=e.target.closest('button[type=button]')?.dataset;if(s)take(s.skip?{skip:true}:s.id?{id:s.id}:{n:s.n})});
$('gift').addEventListener('submit',e=>{e.preventDefault();const n=$('gn').value.trim();if(n)take({n})});

/* istatistik */
const pct=(a,b)=>b?Math.round(a/b*100):0;
function pStats(A,c,hs,now){
  for(const b of $('rng').children)b.setAttribute('aria-pressed',+b.dataset.r===range);
  const yr=now.slice(0,4),from=range===366?yr+'-01-01':plus(now,1-range),a=from<START?START:from,ds=span(a,now),full=d=>!!A['g-'+d]?.full,val=(d,i)=>A['g-'+d]?.v?.[i];
  const cl=ds.filter(d=>d!==now||full(d)),fl=cl.filter(full).length,pages=ds.reduce((s,d)=>s+(+val(d,'kitap')||0),0);
  $('nums').innerHTML=[[cl.length?'%'+pct(fl,cl.length):'–','tam gün oranı'],[c.best,'en uzun zincir'],[pages,'okunan sayfa'],[c.spare,'yedek halka']].map(([x,t])=>`<div><b>${x}</b><small>${t}</small></div>`).join('');
  $('hbs').innerHTML=hs.filter(h=>h.core).map(h=>{const e=ds.filter(d=>core(h,d)&&(d!==now||done(h,val(d,h.id)))),n=e.filter(d=>done(h,val(d,h.id))).length;return`<div class="hb" data-t="${esc(h.n)}: ${e.length} günün ${n} günü"><span>${esc(h.n)}</span><div><i style="width:${pct(n,e.length)}%"></i></div><span>${e.length?'%'+pct(n,e.length):'–'}</span></div>`}).join('');
  // sayfa grafiği: 7/30 günlük, yılda aylık
  const kt=hs.find(h=>h.id==='kitap'),goal=+kt?.t||20;
  const bars=range===366?[...Array(12)].map((_,i)=>{const m=yr+'-'+String(i+1).padStart(2,'0');return{l:mname(m).slice(0,3),t:mname(m),v:Object.entries(A).reduce((s,[k,x])=>s+(k.startsWith('g-'+m)?+x.v?.kitap||0:0),0)}}):span(plus(now,1-range),now).map((d,i)=>({l:range===7?at(d).toLocaleDateString('tr-TR',{weekday:'short'}):(range-1-i)%7===0?at(d).toLocaleDateString('tr-TR',{day:'numeric',month:'short'}):'',t:at(d).toLocaleDateString('tr-TR',{day:'numeric',month:'long'}),v:d<START?0:+val(d,'kitap')||0}));
  $('pgs').textContent=range===366?'Aylara göre toplam sayfa':`Günlere göre sayfa, çizgi günlük hedefin (${goal})`;
  const W=$('pg').clientWidth||320,H=210,B=H-26,top=22,mx=Math.max(range===366?100:goal*1.25,...bars.map(b=>b.v)),yy=n=>B-(B-top)*n/mx,w=W/bars.length,bw=Math.min(28,Math.max(3,w-(range===30?3:10))),hi=bars.reduce((m,b,i)=>b.v>bars[m].v?i:m,0);
  $('pg').setAttribute('viewBox',`0 0 ${W} ${H}`);
  $('pg').innerHTML=`<path d="M0 ${B+.5}H${W}" stroke="var(--line)"/>`+bars.map((b,i)=>{const x=w*i+(w-bw)/2,y=yy(b.v),r=Math.min(4,bw/2,B-y);return(b.v?`<path d="M${x} ${B}V${y+r}q0 ${-r} ${r} ${-r}h${bw-2*r}q${r} 0 ${r} ${r}V${B}z" fill="var(--go)"/>`:'')+(b.v&&(i===hi||range===7)?`<text class="v" x="${Math.max(12,Math.min(W-12,x+bw/2))}" y="${y-7}" text-anchor="middle">${b.v}</text>`:'')+(b.l?`<text x="${Math.max(18,Math.min(W-18,x+bw/2))}" y="${H-6}" text-anchor="middle">${b.l}</text>`:'')+`<path d="M${w*i} 0h${w}v${B}h${-w}z" fill="transparent" data-t="${b.t}: ${b.v} sayfa"/>`}).join('')+(range!==366?`<path d="M0 ${yy(goal)}H${W}" stroke="var(--hot)" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round" pointer-events="none"/>`:'');
  const wk=[1,2,3,4,5,6,0].map(n=>{const e=cl.filter(d=>at(d).getDay()===n);return{n,e:e.length,f:e.filter(full).length}}),worst=wk.filter(x=>x.e).sort((p,q)=>p.f/p.e-q.f/q.e)[0],dn=n=>at(plus('2027-01-03',n)).toLocaleDateString('tr-TR',{weekday:'long'});
  $('wds').textContent=cl.length>=14&&worst&&worst.f<worst.e?`En çok ${dn(worst.n)} zorlanıyorsun`:'Tam gün oranı. Zayıf günün iki haftalık kayıttan sonra belli olur.';if(cl.length>=14&&worst&&worst.f===worst.e)$('wds').textContent='Hiçbir gün aksamadı';
  $('wd').innerHTML=wk.map(x=>`<span data-t="${dn(x.n)}: ${x.e} günün ${x.f} günü tam"><b>${x.e?'%'+pct(x.f,x.e):'–'}</b><div><i style="height:${pct(x.f,x.e)}%"></i></div>${['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'][x.n]}</span>`).join('');
  const vk=ds.filter(d=>val(d,'sabah')==='vakit').length,kz=ds.filter(d=>val(d,'sabah')==='kaza').length;
  $('nmt').textContent=vk+kz?`${vk} gün vaktinde, ${kz} gün kaza`:'Kayıt gelince vaktinde ve kaza ayrımı burada görünür';
  $('nm').innerHTML=vk+kz?`${vk?`<i style="flex:${vk};background:var(--go)"></i>`:''}${kz?`<i style="flex:${kz};background:color-mix(in srgb,var(--go) 45%,var(--bg))"></i>`:''}`:'<i style="flex:1;background:var(--pan)"></i>';
  $('yrt').textContent=yr+' haritası';
  $('yr').innerHTML=[...Array(12)].map((_,i)=>{const m=yr+'-'+String(i+1).padStart(2,'0'),n=mlen(m);return`<span>${mname(m).slice(0,3)}</span>`+[...Array(31)].map((_,j)=>{if(j>=n)return'<b></b>';const d=m+'-'+String(j+1).padStart(2,'0');return`<i class="${c.st[d]||''}" data-t="${j+1} ${mname(m)}: ${T[c.st[d]]||'boş'}"></i>`}).join('')}).join('');
  $('tbl').innerHTML=`<table><thead><tr><th>Gün</th><th>Durum</th><th>Sayfa</th></tr></thead><tbody>${[...ds].reverse().slice(0,120).map(d=>`<tr><td>${at(d).toLocaleDateString('tr-TR',{day:'numeric',month:'short',weekday:'short'})}</td><td>${T[c.st[d]]||(d===now?'sürüyor':'boş')}</td><td>${+val(d,'kitap')||0}</td></tr>`).join('')}</tbody></table>`;
}
const tip=e=>{const t=e.target.closest?.('[data-t]')?.dataset.t,b=$('tip');b.hidden=!t;if(t){b.textContent=t;const w=b.offsetWidth;b.style.left=Math.max(6,Math.min(innerWidth-w-6,e.clientX-w/2))+'px';b.style.top=Math.max(6,e.clientY-48)+'px'}};
$('p-istatistik').addEventListener('pointermove',tip);$('p-istatistik').addEventListener('pointerdown',tip);$('p-istatistik').addEventListener('pointerleave',()=>$('tip').hidden=true);addEventListener('scroll',()=>$('tip').hidden=true,true);
$('rng').onclick=e=>{if(e.target.dataset.r){range=+e.target.dataset.r;render()}};

/* yol */
function pRoad(A,c,now){
  const off=(at(ym+'-01').getDay()+6)%7;
  $('mon').textContent=at(ym+'-01').toLocaleDateString('tr-TR',{month:'long',year:'numeric'});
  $('cal').innerHTML=['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map(x=>`<span>${x}</span>`).join('')+'<b></b>'.repeat(off)+[...Array(mlen(ym))].map((_,i)=>{const q=ym+'-'+String(i+1).padStart(2,'0'),s=c.st[q]||'';return`<i class="${s} ${q===now&&s!=='full'?'now':''}" aria-label="${i+1}, ${T[s]||'boş'}">${i+1}</i>`}).join('');
  $('prev').disabled=ym<=START.slice(0,7);$('next').disabled=ym>=now.slice(0,7);
  const k=c.total+'';if($('camps').dataset.k!==k){$('camps').dataset.k=k;$('camps').innerHTML=CAMPS.map(([n,t,i])=>`<div class="${n<=c.total?'':'no'}"><figure><img src="${pic(i)}" alt="" loading="lazy"></figure><b>${t}</b><br><small>${n<=c.total?(n?n+'. gün, açıldı':'Başlangıç'):`${n-c.total} gün kaldı`}</small></div>`).join('')}
  const me=A['m-'+ym]?.t;$('metxt').textContent=me?`Bu ay: ${me}`:'Bu ay henüz ayırmadın. O gün iş yok.';$('mef').querySelector('button').disabled=!ready;
}

/* yedek, hatırlatma, dışarı aktarma */
const safe=s=>String(s).replace(/^[=+\-@\t]+/,'');
async function give(name,type,text){   // telefonda paylaş menüsü, bilgisayarda indirme
  const f=new File([text],name,{type});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return true}catch(e){if(e.name==='AbortError')return false}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return true
}
$('mk').onclick=async()=>{const ok=await give(`zincir-yolu-yedek-${today()}.json`,'application/json',JSON.stringify({app:'zincir-yolu',v:1,at:new Date().toISOString(),docs:all()},null,1));if(ok){try{localStorage.setItem(KEY+'-yedek',String(Date.now()))}catch{}cmsg='Yedek hazırlandı. Dosyayı kaybetmeyeceğin bir yere koy.'}render()};
const clean=d=>{const o={},T=x=>String(x??'').slice(0,80),num=x=>Math.max(0,Math.min(9999,Math.round(+x)||0));   // yedek dosyasından yalnızca tanıdığımız alanları al
  for(const[k,x]of Object.entries(d||{})){if(!x||typeof x!=='object')continue;
    if(/^g-\d{4}-\d\d-\d\d$/.test(k)){const v={};for(const[a,b]of Object.entries(x.v||{}))if(/^[\w-]{1,40}$/.test(a))v[a]=b==='vakit'||b==='kaza'?b:num(b);o[k]={v,full:!!x.full}}
    else if(/^m-\d{4}-\d\d$/.test(k))o[k]={t:T(x.t)};
    else if(/^s-\d{4}-\d\d$/.test(k))o[k]=x.skip?{skip:true}:x.id?{id:T(x.id)}:{n:T(x.n)};
    else if(k==='ayar'&&Array.isArray(x.h)){const h=x.h.filter(y=>y&&/^[\w-]{1,40}$/.test(y.id)).slice(0,40).map(y=>({id:y.id,n:T(y.n)||'Rutin',k:['pray','count','check'].includes(y.k)?y.k:'check',core:!!y.core,...(y.k==='count'?{t:Math.max(1,num(y.t)),u:T(y.u)}:{}),...(/^\d{4}-\d\d-\d\d$/.test(y.cs)?{cs:y.cs}:{})}));if(h.length)o[k]={h}}}
  return o};
$('sy').onclick=()=>$('lk').click();
$('lk').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const x=JSON.parse(await f.text());if(x?.app!=='zincir-yolu')throw 0;const d=clean(x.docs),n=Object.keys(d).filter(k=>k.startsWith('g-')).length;localStorage.setItem(KEY+'-onceki',JSON.stringify(docs));write(d);cmsg=`Geri yüklendi: ${n} günün kaydı. Yanlış dosyaysa geri alabilirsin.`}catch{cmsg='Bu dosya bir Zincir yolu yedeği değil ya da bozuk. Kayıtlarına dokunmadım.'}render()};
$('cut').onclick=()=>{try{const x=JSON.parse(localStorage.getItem(KEY+'-onceki'));if(x){write(x);localStorage.removeItem(KEY+'-onceki');cmsg='Önceki kayıtlarına döndün.'}}catch{cmsg='Geri alınamadı.'}render()};
$('icf').onsubmit=async e=>{e.preventDefault();const[h,m]=$('ict').value.split(':'),d=iso(new Date()).replace(/-/g,''),p=n=>String(n).padStart(2,'0'),z=(+h*60+ +m+10)%1440;
  await give('zincir-yolu-hatirlatma.ics','text/calendar',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Zincir yolu//TR','BEGIN:VEVENT','UID:zincir-yolu-gunluk','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),`DTSTART:${d}T${h}${m}00`,'DURATION:PT10M','RRULE:FREQ=DAILY','SUMMARY:Zincir yolu: bugünün halkası','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Bugünün halkasını tamamla','TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n'))};
$('csv').onclick=()=>{const A=all(),now=today(),c=chain(A,now),hs=habits(),q=x=>'"'+safe(x).replace(/"/g,'""')+'"';
  const out=[['Tarih','Gün','Durum','Yapılan','Eksik','Kitap sayfa'],...span(START,now).map(d=>{const v=A['g-'+d]?.v||{},co=hs.filter(h=>core(h,d));return[d,at(d).toLocaleDateString('tr-TR',{weekday:'long'}),T[c.st[d]]||(d===now?'sürüyor':'boş'),hs.filter(h=>done(h,v[h.id])).map(h=>h.n+(v[h.id]==='kaza'?' (kaza)':'')).join(', '),co.filter(h=>!done(h,v[h.id])).map(h=>h.n).join(', '),+v.kitap||0]})];
  give(`zincir-yolu-${now}.csv`,'text/csv','\ufeff'+out.map(r=>r.map(q).join(';')).join('\r\n'))};
function pLink(A,c,hs,now){
  let t=0,prev=false;try{t=+localStorage.getItem(KEY+'-yedek');prev=!!localStorage.getItem(KEY+'-onceki')}catch{}
  const days=Math.floor((Date.now()-t)/864e5);$('cst').textContent=cmsg||(t?(days<1?'Son yedek bugün alındı.':`Son yedek ${days} gün önce.${days>30?' Yenisini almanın zamanı geldi.':''}`):'Henüz yedek almadın.');$('cut').hidden=!prev;$('mk').disabled=$('sy').disabled=!ready;
  $('q3').textContent=`Zincir ${c.cur} gün, en uzun ${c.best}, toplam ${c.total} tam gün.\n`+span(plus(now,-6)<START?START:plus(now,-6),now).map(d=>{const v=A['g-'+d]?.v||{},co=hs.filter(h=>core(h,d)),y=co.filter(h=>done(h,v[h.id]));return`${at(d).toLocaleDateString('tr-TR',{weekday:'short',day:'numeric',month:'short'})}: ${y.length}/${co.length}${y.length<co.length?', eksik: '+co.filter(h=>!y.includes(h)).map(h=>h.n).join(', '):''}, ${+v.kitap||0} sayfa`}).join('\n');
}
$('p-bagla').addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;const t=b.textContent;try{await navigator.clipboard.writeText($(b.dataset.copy).textContent);b.textContent='Kopyalandı'}catch{getSelection().selectAllChildren($(b.dataset.copy));b.textContent='Seçtim, kopyala de'}setTimeout(()=>b.textContent=t,1800)});

/* kayıt */
const busy={};
async function put(id,data){
  wait[id]=data;render();if(busy[id])return true;busy[id]=true;let ok=true;
  try{while(true){const x=wait[id];await col.doc(id).set(x);docs[id]=x;if(wait[id]===x){delete wait[id];break}}note=''}
  catch(e){ok=false;delete wait[id];note='Kaydedemedim, son işlem geri alındı. Cihazda yer kalmamış olabilir.'}
  busy[id]=false;render();return ok
}
function party(d){
  const c=chain(all(),today()),L=leg(c.total),camp=CAMPS.find(x=>x[0]&&x[0]===c.total),w=$('win');
  $('wi').src=pic((camp||L.a)[2]);$('wn').textContent=Math.max(0,c.cur-1);
  $('wt').textContent=camp?'Yeni durak: '+camp[1]:c.cur%7===0?'Yedek halka kazandın':'Halka eklendi';
  $('ws').textContent=camp?'Manzara senin. Beş dakika dur, ona bak.':L.left?`${L.b[1]} için ${L.left} gün kaldı.`:'Bütün yolu çıktın.';
  $('wp').innerHTML=[...Array(26)].map((_,i)=>`<i style="left:${(i*37)%100}%;--d:${(i*.13)%1.9}s;--x:${(i*29)%60-30}px;--s:${3+i%4}px"></i>`).join('');
  w.classList.toggle('camp',!!camp);if(!w.open)w.showModal();setTimeout(()=>{$('wn').textContent=c.cur;$('wn').classList.add('pop')},matchMedia('(prefers-reduced-motion:reduce)').matches?0:900);
}
$('win').addEventListener('click',()=>$('win').close());$('win').addEventListener('close',()=>{$('wn').classList.remove('pop');scrollTo({top:0,behavior:'smooth'})});
const seen=new Set();   // aynı gün için bir kez kutla
async function mark(h,val){note='';const d=dayId(),v={...(all()['g-'+d]?.v||{})};if(!val)delete v[h.id];else v[h.id]=val;const full=isFull(habits(),v,d),neu=full&&!all()['g-'+d]?.full;if(await put('g-'+d,{v,full})&&neu&&all()['g-'+d]?.full&&!seen.has(d)){seen.add(d);party(d)}}
$('p-bugun').addEventListener('click',e=>{
  const s=e.target.closest('[data-s]');if(s){sel=+s.dataset.s;return render()}
  const box=e.target.closest('[data-h]');if(!box||!ready||e.target.tagName==='INPUT')return;
  const ae=document.activeElement;if(ae?.tagName==='INPUT'&&$('list').contains(ae))ae.blur();
  const b=e.target.closest('button');if(!b&&e.target.closest('.more'))return;
  const h=habits().find(x=>x.id===box.dataset.h),v=all()['g-'+dayId()]?.v?.[h.id],x=b?.dataset.v||'!';
  if(h.k==='count')mark(h,x==='!'?(done(h,v)?0:+h.t):Math.max(0,Math.min(9999,(+v||0)+ +x)));else if(h.k==='pray')mark(h,x==='kaza'?(v==='kaza'?0:'kaza'):v?0:'vakit');else mark(h,v?0:1)});
$('list').addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});
$('list').addEventListener('change',e=>{if(e.target.tagName!=='INPUT')return;const h=habits().find(x=>x.id===e.target.closest('[data-h]').dataset.h),n=Math.max(0,Math.min(9999,Math.round(+e.target.value||0)));e.target.blur();mark(h,n)});
$('list').addEventListener('focusin',e=>{if(e.target.tagName==='INPUT')e.target.select()});$('list').addEventListener('focusout',()=>setTimeout(render));
const mv=n=>{const d=at(ym+'-15');d.setMonth(d.getMonth()+n);ym=iso(d).slice(0,7);$('mein').value='';render()};
$('prev').onclick=()=>mv(-1);$('next').onclick=()=>mv(1);
$('mef').onsubmit=e=>{e.preventDefault();const t=$('mein').value.trim();if(!t||!ready)return;$('mein').value='';put('m-'+ym,{t})};
$('nav').onclick=e=>{const p=e.target.closest('button')?.dataset.p;if(!p||p===page)return;page=p;render();const s=document.querySelector('.sheet');s.scrollTop=0;if(p!=='bugun'&&innerWidth<900)scrollTo(0,s.offsetTop);else scrollTo(0,0)};

/* rutin düzenleme */
function eds(){
  $('eds').innerHTML=draft.map((h,i)=>`<div class="ed"><input id="n${i}" data-i="${i}" maxlength="40" value="${esc(h.n)}" aria-label="Rutin adı"><button type="button" data-c="${i}" class="${h.core?'go':''}" aria-pressed="${!!h.core}">${h.core?'Temel':'Ekstra'}</button><button type="button" data-x="${i}" aria-label="${esc(h.n)} rutinini sil">Sil</button>${h.k==='count'?`<label>Günlük hedef <input type="number" min="1" id="t${i}" data-g="${i}" value="${+h.t}"> ${esc(h.u||'')}</label>`:''}</div>`).join('');
  const n=draft.filter(h=>h.core).length;$('yes').disabled=!n;$('warn').textContent=!n?'En az bir temel rutin kalsın.':n>4&&n>habits().filter(h=>h.core).length?`${n} temel rutin çok olabilir. Ayda bir tane eklemek daha sağlam.`:'';
}
const openD=()=>{eds();if(!$('dlg').open)$('dlg').showModal()};
$('edit').onclick=()=>{draft=habits().map(h=>({...h}));openD()};
$('eds').addEventListener('input',e=>{const s=e.target.dataset;if(s.i)draft[s.i].n=e.target.value;if(s.g)draft[s.g].t=Math.max(1,Math.round(+e.target.value||1))});
$('eds').addEventListener('click',e=>{const s=e.target.dataset;if(s.c){const h=draft[s.c];h.core=!h.core;if(h.core)h.cs=today();else delete h.cs;eds()}if(s.x){draft.splice(+s.x,1);eds()}});
$('add').onclick=()=>{const n=$('nn').value.trim(),t=Math.round(+$('nt').value||0);if(!n)return $('nn').focus();draft.push({id:'r'+Date.now().toString(36),n,core:false,...(t>0?{k:'count',t,u:''}:{k:'check'})});$('nn').value=$('nt').value='';eds()};
$('no').onclick=()=>$('dlg').close();$('dlg').onclose=()=>{draft=null};
$('yes').onclick=async()=>{const h=draft.map(x=>({...x,n:x.n.trim()||'Rutin'}));$('dlg').close();if(!await put('ayar',{h}))return;const t=today(),g=all()['g-'+t];if(g&&g.full!==isFull(h,g.v,t))put('g-'+t,{...g,full:isFull(h,g.v,t)})};

/* açılış */
let last=today();const tick=()=>{if(today()!==last){last=today();sel=0;ym=last.slice(0,7);render()}};
setInterval(tick,30000);document.addEventListener('visibilitychange',tick);
const ro=new ResizeObserver(()=>{if(page==='istatistik')render()});ro.observe(document.querySelector('.sheet'));
/* kayıt deposu: bu cihazdaki tarayıcı (localStorage). Her gün ayrı bir kayıt, her yazmada en güncel hali okunup üstüne eklenir. */
const read=()=>{const x=JSON.parse(localStorage.getItem(KEY)||'{}');return x&&typeof x==='object'?x:{}};
function write(d){localStorage.setItem(KEY,JSON.stringify(d));docs=d}
col={doc:id=>({async set(x){const d=read();d[id]=x;write(d)}})};
addEventListener('storage',e=>{if(e.key===KEY)try{docs=read();render()}catch{}});   // başka sekmede işaretlenirse
try{localStorage.setItem(KEY+'-deneme','1');localStorage.removeItem(KEY+'-deneme');docs=read();ready=true}
catch{note='Bu tarayıcı kayıt tutmaya izin vermiyor ya da kayıt okunamadı. Gizli sekmeyi kapat, normal sekmede aç.'}
$('say').textContent=note;render();
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
