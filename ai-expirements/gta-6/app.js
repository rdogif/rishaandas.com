const $=id=>document.getElementById(id)
const places=[
['Vice City',[0,1,11,12,14],545,370,'From the rooftops of Ocean Beach, the Atlantic looks close enough to touch. Head inland to Little Cuba or the Tisha-Wocka flea market for a different side of the city.'],
['Leonida Keys',[2,15,16],335,520,'A thread of asphalt ties these islands together. The boats below the bridges are a better clue to how people make a living here. Jason works around the docks for Brian Heder.'],
['Grassrivers',[3,4],337,356,'The road gives way to a maze of reeds and shallow channels. Airboats skim the surface. Alligators have the right of way.'],
['Port Gellhorn',[6,5],179,271,'The motel signs still light up on the Gulf Coast. The tourists have mostly moved on, leaving a town of shuttered attractions and busy back rooms.'],
['Ambrosia',[8,7],427,211,'Sugar pays the bills here. The Allied Crystal refinery dominates the skyline, while the Final Chapter motorcycle club has a presence down on the streets.'],
['Mount Kalaga',[9,10],287,97,'Up near the northern border, flat wetlands give way to steep trails and pine forest. Hikers, hunters and people who prefer to disappear share the national park.']]
const people=[
['Jason Duval',[1,3,5],'After a stint in the Army, Jason wound up back in the Keys working for Brian Heder. He wants an easier life. Then Lucia comes home.'],
['Lucia Caminos',[1,2,3,5,6],'Her father taught her to fight as a kid in Liberty City. Fresh out of Leonida Penitentiary, Lucia wants a second chance for herself and her family.'],
['Cal Hampton',[2,1,4],'Cal works alongside Jason for Brian. His favorite seat is at home, listening in on Coast Guard traffic and following his latest theory down a rabbit hole.'],
['Boobie Ike',[1,2],'Boobie turned his street connections into a Vice City business empire. His newest venture is a record label with Dre’Quan Priest.'],
['DreQuan Priest',[3],'Dre’Quan always had an ear for music. With Boobie backing Only Raw Records, he finally has a shot at getting his artists heard far beyond Vice City.'],
['Real Dimez',[4,1,2,3],'Bae-Luxe and Roxy have known each other since high school. After a breakout track and a long gap, the duo have a deal with Only Raw and a second hit to chase.'],
['Raul Bautista',[3,1,2,4],'Raul is a veteran bank robber with a talent for bringing people into his plans. Every successful job seems to raise his appetite for risk.'],
['Brian Heder',[3,1,2,4],'Brian runs a boat yard in the Keys with his wife, Lori. Jason gets a place to stay, and Brian gets someone to handle his errands.']]
const subjects=[...places,...people],photos=subjects.flatMap(([name,nums],i)=>nums.map((x,j)=>({name,i,j,src:(i<6?x:name.replaceAll(' ','_')+'_0'+x)+'.jpg',width:3840,height:2160,alt:name+' — GTA VI'})))
const pad=x=>String(x).padStart(2,'0')
const features=[['Welcome to','Leonida','Explore the map','atlas',0],['Meet the','Cast','Character files','people','Lucia_Caminos_01'],['After dark in','Vice City','Browse photos','photos',14],['On the','Screen','Watch trailers','trailers','Jason_Duval_01']]
features.forEach(([line,title,cta,target,img],i)=>{
$('slides').insertAdjacentHTML('beforeend','<div class="swiper-slide"><img alt="" src="'+img+'.jpg"><label>GRAND THEFT AUTO VI &nbsp; / &nbsp; FIELD GUIDE</label><em>'+line+'</em><h1>'+title+'</h1><a class=cta href="#'+target+'">'+cta+' <span>↘</span></a></div>')
$('thumbs').insertAdjacentHTML('beforeend','<button aria-label="'+title+'"><img alt="" src="'+img+'.jpg"></button>')})
const swiper=new Swiper('.hero',{effect:'fade',fadeEffect:{crossFade:true},rewind:true,speed:450,navigation:{prevEl:'#back',nextEl:'#next'},on:{slideChange:update}})
function update(s){$('num').textContent=pad(s.activeIndex+1);Array.from($('thumbs').children).forEach((b,i)=>b.classList.toggle('selected',i===s.activeIndex))}
update(swiper);Array.from($('thumbs').children).forEach((b,i)=>b.onclick=()=>swiper.slideTo(i))
const map=L.map('map',{crs:L.CRS.Simple,minZoom:-2,maxZoom:2,zoomSnap:0.1,scrollWheelZoom:false,maxBounds:[[-250,-300],[850,1100]]})
const bounds=[[0,0],[600,800]]
L.imageOverlay('atlas.svg',bounds).addTo(map)
function fit(){map.invalidateSize();map.fitBounds([[30,72],[567,686]])}fit();window.addEventListener('resize',fit)
const markers=places.map(([name,,x,y],i)=>L.marker([600-y,x],{title:name,icon:L.divIcon({className:'spot',iconSize:[90,30],iconAnchor:[45,15],html:'<div class="pin">'+name+'</div>'})}).addTo(map).on('click',()=>region(i)))
let loc=0,person=0
function jump(i){mode=0;subject=i;render();location.hash='photos'}
function region(i){loc=(i+6)%6;const [name,imgs,x,y,copy]=places[loc]
$('location').innerHTML='<img src="'+imgs[0]+'.jpg" alt="'+name+'"><h3>'+name+'</h3><p>'+copy+'</p><button class=link>View '+imgs.length+' photos ↗</button>'
$('location').querySelector('button').onclick=()=>jump(loc)
$('locNum').textContent=pad(loc+1)+' / 06'
markers.forEach((m,k)=>{m.getElement().firstChild.classList.toggle('current',k===loc);m.setZIndexOffset(k===loc?500:0)})
map.panInside([600-y,x],{padding:[65,30]});window.dispatchEvent(new Event("regionchange"))}
$('prevLoc').onclick=()=>region(loc-1);$('nextLoc').onclick=()=>region(loc+1);region(0)
people.forEach(([n],i)=>{let b=document.createElement('button');b.textContent=n;b.onclick=()=>character(i);$('roster').append(b)})
function character(i){person=(i+8)%8;const [name,ids,copy]=people[person]
Array.from($('roster').children).forEach((b,k)=>{b.classList.toggle('on',person===k);if(person===k)$('roster').scrollLeft=b.offsetLeft-$('roster').firstChild.offsetLeft})
$('bio').innerHTML='<img src="'+photos.find(p=>p.i===person+6).src+'" alt=""><label>FILE '+pad(person+1)+' / 08</label><h3>'+name+'</h3><p>'+copy+'</p><button class=link>View '+ids.length+' '+(ids.length===1?'photo':'photos')+' ↗</button>'
$('bio').querySelector('button').onclick=()=>jump(person+6)}
$('prevChar').onclick=()=>character(person-1);$('nextChar').onclick=()=>character(person+1);character(0)
let saved=new Set(),mode=0,subject=-1,limit=9
try{saved=new Set(JSON.parse(localStorage.getItem('leonida')||'[]'))}catch{}
function count(){$('saved').textContent='♡ Saved ('+saved.size+')'}
function filter(i){mode=i;subject=-1;render()}
$('saved').onclick=()=>filter(3)
;['All','Regions','Characters','Saved'].forEach((t,i)=>{let b=document.createElement('button');b.textContent=t;b.onclick=()=>filter(i);$('tabs').append(b)})
$('subject').onchange=e=>{subject=+e.target.value;render()}
$('more').onclick=()=>render(limit+9)
function render(max=9){limit=max;count()
Array.from($('tabs').children).forEach((b,i)=>b.classList.toggle('active',i===mode))
let list=photos.filter(p=>[true,p.i<6,p.i>=6,saved.has(p.src)][mode])
$('subject').innerHTML='<option value="-1">All subjects</option>'+subjects.map(([name],i)=>list.some(p=>p.i===i)?'<option value="'+i+'">'+name+'</option>':'').join('')
if(!list.some(p=>p.i===subject))subject=-1
$('subject').value=subject
if(subject>=0)list=list.filter(p=>p.i===subject)
$('total').textContent=list.length+' / 42 FRAMES'
$('grid').innerHTML=list.length?'':'<p>Tap a heart in the gallery to save a frame on this device.</p>'
list.slice(0,limit).forEach((p,i)=>{
const f=document.createElement('figure')
f.innerHTML='<button aria-label="Enlarge '+p.name+'"><img loading=lazy src="'+p.src+'" alt="'+p.alt+'"></button><button class=heart aria-label="Save '+p.name+'"></button><figcaption>'+p.name+' / '+pad(p.j+1)+'</figcaption>'
f.firstChild.onclick=()=>new PhotoSwipe({dataSource:list,index:i,bgOpacity:.96}).init()
let b=f.children[1]
function mark(){b.textContent=saved.has(p.src)?'♥':'♡';b.setAttribute('aria-pressed',saved.has(p.src))}
mark();b.onclick=()=>{if(saved.has(p.src))saved.delete(p.src);else saved.add(p.src);try{localStorage.setItem('leonida',JSON.stringify([...saved]))}catch{}mark();count();if(mode===3)render(limit)}
$('grid').append(f)})
$('more').hidden=limit>=list.length}
render()
document.querySelector('nav a[href="#photos"]').onclick=()=>filter(0)
document.querySelector('.hero a[href="#photos"]').onclick=()=>jump(0)
window.addEventListener('scroll',()=>document.querySelectorAll('nav a').forEach(a=>{let r=document.querySelector(a.hash).getBoundingClientRect();a.classList.toggle('active',r.top<=120&&r.bottom>120)}))


