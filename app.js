{
const{S,D,TODO,BUD,T,V,Q}=window.CARNET;
const $=i=>document.getElementById(i),esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const tl=t=>`<a class="t" href="tel:${t.replace(/ /g,'')}">${t}</a>`;
let done={};try{done=JSON.parse(localStorage.getItem('carnet-coches')||'{}')||{}}catch(e){}
const save=()=>{try{localStorage.setItem('carnet-coches',JSON.stringify(done))}catch(e){}};
const link=(id,k)=>{const p=S[id],q=encodeURIComponent(p[2]+', '+V);return'https://www.google.com/maps/'+(k?'search/?api=1&query='+q+(p[3]&&'&query_place_id='+p[3]):'dir/?api=1&destination='+q+(p[3]&&'&destination_place_id='+p[3])+'&travelmode=transit')};
const act=id=>`<a href="${esc(link(id))}" target="_blank" rel="noopener">Itinéraire</a><a href="${esc(link(id,1))}" target="_blank" rel="noopener">Photos et avis</a>`;
const hh=t=>t.replace(':','h').replace('h00','h');
let day=Object.keys(D)[0],sel=null,pts=[];
const map=$('map'),ok=!!window.L;let M,layer,lead,mk=[];
if(ok){
 M=L.map('lm',{zoomControl:false,attributionControl:true,zoomSnap:.25}).setView([0,0],2);
 M.attributionControl.setPrefix(false);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',referrerPolicy:'strict-origin-when-cross-origin'}).addTo(M);
 lead=L.layerGroup().addTo(M);layer=L.layerGroup().addTo(M);M.on('zoomend',spread);
}else $('lm').innerHTML='<p id="nomap">La carte a besoin de réseau. Le programme et les boutons restent utilisables.</p>';
// chaque épingle reste à sa vraie position ; celles qui se chevauchent partagent une étiquette, qui se sépare en zoomant
let grp=[];
function spread(){
 if(!mk.length)return;const P=pts.map(p=>M.latLngToLayerPoint([p.x,p.y])),O=pts.map((p,i)=>i).sort((a,b)=>(pts[b].id==sel)-(pts[a].id==sel)||a-b);grp=[];
 O.forEach(i=>{const g=grp.find(g=>Math.abs(P[g[0]].x-P[i].x)<44&&Math.abs(P[g[0]].y-P[i].y)<30);g?g.push(i):grp.push([i])});
 mk.forEach(m=>m.getElement().style.display='none');
 grp.forEach(g=>{const e=mk[g[0]].getElement(),t=e.firstChild,n=[...g].sort((a,b)=>a-b).map(i=>i+1),s=g.length>1&&pts[g[0]].id!=sel;e.style.display='';t.classList.toggle('grp',s);
  t.lastChild.textContent=!s?g[0]+1:n.length<4?n.join(' · '):n.length+' lieux';t.setAttribute('aria-label',s?'Étapes '+n.join(', ')+' : zoomer':(g[0]+1)+'. '+pts[g[0]].h)})}
function trace(){lead.clearLayers();const ll=pts.map(p=>[p.x,p.y]);
 L.polyline(ll,{color:'#fff',weight:6,opacity:.85,interactive:false}).addTo(lead);L.polyline(ll,{color:'#1b4fc0',weight:3,dashArray:'2 7',interactive:false}).addTo(lead);
 ll.forEach(q=>L.circleMarker(q,{radius:4,color:'#fff',weight:2,fillColor:'#d32f2f',fillOpacity:1,interactive:false}).addTo(lead))}
function tap(id){const g=grp.find(g=>pts[g[0]].id==id);if(g&&g.length>1&&id!=sel&&M.getZoom()<18){shut();M.fitBounds(g.map(i=>[pts[i].x,pts[i].y]),{paddingTopLeft:[50,110],paddingBottomRight:[80,40],maxZoom:18})}else pick(id)}
// la maison reste visible tous les jours, même quand elle n'est pas une étape
const HM=S.logement,chez=()=>HM&&!pts.some(p=>p.id=='logement');
function fit(now){if(ok&&pts.length)M.fitBounds(pts.map(p=>[p.x,p.y]).concat(chez()?[[HM[0],HM[1]]]:[]),{paddingTopLeft:[34,104],paddingBottomRight:[70,54],maxZoom:16,animate:!now})}
function card(){const c=$('card'),i=pts.findIndex(p=>p.id==sel);if(sel=='logement'&&i<0){c.innerHTML=`<h2>La maison</h2><button id="cx" aria-label="Fermer la fiche">×</button><p class="m">${HM[2]}</p><div class="act"><a href="${esc(link(sel))}" target="_blank" rel="noopener">Rentrer à la maison</a></div>`;c.hidden=false;return}
 if(i<0){c.hidden=true;c.innerHTML='';return}
 const[t,h,x,o]=D[day].e.find(e=>e[3]&&e[3].id==sel);
 c.innerHTML=`<h2>${i+1}. ${h}</h2><button id="cx" aria-label="Fermer la fiche">×</button><p class="m"><strong>${hh(t)}</strong>${o.prix?' · '+o.prix:''}</p><p>${x}</p><div class="act">${act(sel)}<button id="cp" aria-label="Étape précédente" ${i?'':'disabled'}>‹</button><button id="cn" aria-label="Étape suivante" ${i<pts.length-1?'':'disabled'}>›</button></div>`;c.hidden=false}
function pick(id){sel=id;mark();card();if(!ok)return;const p=S[id],z=Math.max(M.getZoom(),16),q=M.project([p[0],p[1]],z);M.setView(M.unproject([q.x,q.y+$('card').offsetHeight/2-18],z),z)}
function shut(){sel=null;mark();card()}
function mark(){pts.forEach((p,i)=>{if(mk[i]){const b=mk[i].getElement().firstChild;b.className='pin'+(p.id==sel?' sel':'')+(done[p.id]?' ok':'');mk[i].setZIndexOffset(p.id==sel?1000:0)}const l=$('e-'+p.id);l.classList.toggle('sel',p.id==sel);l.classList.toggle('ok',!!done[p.id])});if(ok)spread()}
function render(){const d=D[day];let n=0;pts=[];sel=null;$('jt').textContent=d.t;$('js').innerHTML=d.s+(HM?`<br><a class="t" href="${esc(link('logement'))}" target="_blank" rel="noopener">Rentrer à la maison</a>`:'');
 $('list').innerHTML=d.e.map(([t,h,x,o,w])=>{if(t=='leg')return`<li class="leg ${o}"><span aria-hidden="true">↓</span><p><b>${{pied:'À pied',choix:'Au choix',transport:'Transport'}[o]}</b> ${h}${x?' · '+x+' à pied':''}${w?`<br><small>${w[0].toUpperCase()+w.slice(1)}</small>`:''}</p></li>`;const tt=`<time>${hh(t)}</time>`;
  if(!o)return`<li class="mv">${tt}<p>${x}</p></li>`;
  const p=S[o.id];pts.push({id:o.id,x:p[0],y:p[1],h});n++;
  return`<li id="e-${o.id}">${tt}<div><button class="go" data-id="${o.id}"><h3><b>${n}</b><span>${h}</span></h3></button><p>${x}</p><p class="kv">${[o.prix&&`<strong>${o.prix}</strong>`,o.adr].filter(Boolean).join('<br>')}${o.tel?'<br>'+tl(o.tel):''}</p>${o.ask?`<p class="ask">À confirmer : ${o.ask[0].toLowerCase()+o.ask.slice(1)}</p>`:''}<div class="act">${act(o.id)}</div></div><input type="checkbox" class="ck" id="ck-${o.id}" data-id="${o.id}" aria-label="Fait : ${esc(h)}" ${done[o.id]?'checked':''}></li>`}).join('');
 $('alt').innerHTML=d.a.map(a=>`<li>${a.replace(/\{(.+?)\}/g,(m,t)=>tl(t))}</li>`).join('');
 if(ok){layer.clearLayers();mk=pts.map((p,i)=>L.marker([p.x,p.y],{keyboard:false,icon:L.divIcon({iconSize:[0,0],html:`<button class="pin" data-id="${p.id}" aria-label="${i+1}. ${esc(p.h)}"><svg viewBox="0 0 34 40"><path d="M17 39C13 32 2 25 2 16a15 15 0 0 1 30 0c0 9-11 16-15 23z"/></svg><b>${i+1}</b></button>`})}).addTo(layer).on('click',()=>tap(p.id)));trace();
  if(chez())L.marker([HM[0],HM[1]],{keyboard:false,zIndexOffset:-500,icon:L.divIcon({iconSize:[0,0],html:'<button class="maison" aria-label="La maison"><svg viewBox="0 0 20 20"><path d="M10 2 1.500 9.500H4V18h4.500v-5h3v5H16V9.500h2.500z"/></svg></button>'})}).addTo(layer).on('click',()=>pick('logement'))}
 mark();card();if(ok){fit(true);spread()}}
function route(first){let k=location.hash.slice(1);if(!D[k]&&k!='infos'){const n=new Date(),q=n.getFullYear()==Q[0]&&n.getMonth()==Q[1]?n.getDate():0;k=Q[2][q]||Object.keys(D)[0]}
 document.querySelectorAll('#nav a').forEach(a=>a.hash=='#'+k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const inf=k=='infos';$('p-infos').hidden=!inf;$('jour').hidden=inf;if(!inf){day=k;render()}else if(!pts.length)render();if(!first){document.body.classList.remove('big-map');$('zx').setAttribute('aria-pressed',false);if(ok)M.invalidateSize();if(!inf)fit(true);scrollTo(0,0)}}
$('list').addEventListener('click',e=>{const b=e.target.closest('.go');if(b)pick(b.dataset.id)});
document.addEventListener('change',e=>{if(e.target.className!='ck')return;const i=e.target.dataset.id;e.target.checked?done[i]=1:delete done[i];save();mark()});
$('zi').onclick=()=>ok&&M.zoomIn(1);$('zo').onclick=()=>ok&&M.zoomOut(1);$('zf').onclick=()=>{shut();fit()};
$('zx').onclick=()=>{const b=document.body.classList.toggle('big-map');$('zx').setAttribute('aria-pressed',b);$('zx').setAttribute('aria-label',b?'Revenir à la liste':'Grande carte');if(b)scrollTo(0,0);if(ok)M.invalidateSize();if(!sel)fit(true)};
$('card').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='cx')return shut();const i=pts.findIndex(p=>p.id==sel)+(b.id=='cn'?1:-1);if(pts[i])pick(pts[i].id)});
let me=null,seen=false;
$('zl').onclick=()=>{if(!ok)return;const on=$('zl').getAttribute('aria-pressed')=='true';$('zl').setAttribute('aria-pressed',!on);if(on){M.stopLocate();if(me)me.remove();me=null;seen=false}else M.locate({watch:true,enableHighAccuracy:true})};
if(ok){M.on('locationfound',e=>{if(!me)me=L.marker(e.latlng,{interactive:false,icon:L.divIcon({iconSize:[18,18],html:'<div class="me"></div>'})}).addTo(M);me.setLatLng(e.latlng);if(!seen){seen=true;M.setView(e.latlng,Math.max(M.getZoom(),15))}});
 M.on('locationerror',()=>{M.stopLocate();$('zl').setAttribute('aria-pressed',false);const h=map.querySelector('h1'),t=h.textContent;h.textContent='Position indisponible';setTimeout(()=>h.textContent=T,2500)});
 new ResizeObserver(()=>M.invalidateSize()).observe(map)}
addEventListener('hashchange',()=>route());
$('todo').innerHTML=TODO.map(([i,t,p])=>`<label><input type="checkbox" class="ck" id="td-${i}" data-id="td-${i}" ${done['td-'+i]?'checked':''}><span>${t}${p?'<br>'+tl(p):''}</span></label>`).join('');
$('bud').innerHTML=BUD.map(([n,x])=>`<div class="bar"><span>${n}</span><i style="width:${x/Math.max(...BUD.map(b=>b[1]))*100}%"></i><b>${x} €</b></div>`).join('');
route(true);

}
