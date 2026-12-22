(()=>{
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const icons=()=>lucide.createIcons(),ic=name=>'<i data-lucide="'+name+'"></i>'
let data={cards:[],stations:[],dark:false,score:0,egg:false}
try{Object.assign(data,JSON.parse(localStorage.getItem('guideV3')))}catch{}
function persist(){try{localStorage.setItem('guideV3',JSON.stringify(data))}catch{}}
let timer
function toast(t){clearTimeout(timer);$('toast').textContent=t;timer=setTimeout(()=>$('toast').textContent='',3400)}
function enter(){
if(reduced)return
const slide=swiper.slides[swiper.activeIndex]
gsap.fromTo(slide.querySelector('img'),{scale:1.075},{scale:1,duration:2.8,ease:'power2.out',overwrite:true})
gsap.fromTo(slide.querySelectorAll('label,em,h1,a'),{opacity:0,y:24},{opacity:1,y:0,stagger:.075,duration:.63,ease:'power3.out',overwrite:true})}
swiper.on('slideChange',enter);enter()
function theme(){document.body.classList.toggle('night',data.dark);$('theme').innerHTML=ic(data.dark?'sun':'moon');$('theme').setAttribute('aria-pressed',data.dark);icons()}
function toggle(){data.dark=!data.dark;persist();theme()}
$('theme').onclick=toggle;theme()
const phone=$('phone'),screen=$('screen'),audio=$('music')
const layer=$('phoneLayer')
let previousFocus
function background(value){document.querySelectorAll('body > header,body > main,body > footer').forEach(e=>e.inert=value)}
function close(){layer.hidden=true;background(false);previousFocus?.focus({preventScroll:true})}
layer.onclick=e=>{if(e.target===layer)close()}
document.addEventListener('keydown',e=>{
if(layer.hidden)return
if(e.key==='Escape'){e.preventDefault();close()}
if(e.key==='Tab'){
const nodes=phone.querySelectorAll('button:not(:disabled),input')
const first=nodes[0],last=nodes[nodes.length-1]
if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
}
})
function view(title,html,wall=false){
phone.classList.toggle('wall',wall);$('appName').textContent=title;screen.innerHTML=html;screen.scrollTop=0;icons()
if(layer.hidden){previousFocus=document.activeElement;layer.hidden=false;background(true);$('closePhone').focus({preventScroll:true});if(!reduced)gsap.fromTo(phone,{y:45,opacity:.3},{y:0,opacity:1,duration:.27})}}
function time(){$('clock').textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:false})}
time();setInterval(time,15000)
function go(id){close();if(id==='photos')filter(0);location.hash=id;$(id).scrollIntoView()}
const apps=[
['Map','map','#aaddb6',()=>go('atlas')],['Radio','radio','#ffa1b9',radio],['Postcards','mail','#ffdc88',album],
['People','contact','#8fcffd',()=>go('people')],['Gallery','images','#ffb87f',()=>go('photos')],['Trailers','clapperboard','#ff95a2',()=>go('trailers')],
['Quiz','brain','#c5b6fa',()=>{q=score=0;quiz()}],['Badges','trophy','#ffe087',badges],['Saved','heart','#ffafd2',()=>{go('photos');filter(3)}]]
function home(){
view('Leonida','<button class=widget id=widget><small>POSTCARD HUNT</small><b>'+data.cards.length+' of 6 collected</b>'+(data.cards.length===6?'View your collection ↗':'Find the next stamp ↗')+'</button><div class=apps>'+apps.map(([name,icon,c])=>'<button><span style="--c:'+c+'">'+ic(icon)+'</span>'+name+'</button>').join('')+'</div><button class=rowItem id=modeSwitch>'+ic(data.dark?'sun':'moon')+' Switch to '+(data.dark?'day':'night')+' mode</button>',true)
screen.querySelectorAll('.apps button').forEach((b,i)=>b.onclick=apps[i][3]);$('widget').onclick=()=>data.cards.length===6?album():seek(places.findIndex((_,i)=>!data.cards.includes(i)))
$('modeSwitch').onclick=()=>{toggle();home()}}
$('home').onclick=$('openPhone').onclick=$('base').onclick=home;$('closePhone').onclick=close

const stations=[['98.6','Vista','Ocean Drive','Sunset synth'],['92.4','Low Tide','Blue Channel','Downtempo'],['105.2','Pulse','Overpass','House']]
let station=0
audio.volume=.55;$('volume').oninput=e=>audio.volume=e.target.value/100
$('wave').innerHTML=Array.from({length:240},(_,i)=>'<i style="height:'+(7+30*Math.abs(Math.sin(i*.76)*Math.cos(i*.19)))+'px;animation-delay:-'+(i%11)*.14+'s"></i>').join('')
function sync(){
let [f,name,title]=stations[station];$('station').textContent=f+' '+name;$('track').textContent=title
$('playFM').innerHTML=ic(audio.paused?'play':'pause');$('playFM').setAttribute('aria-label',audio.paused?'Play radio':'Pause radio')
document.body.classList.toggle('playing',!audio.paused)
if(!layer.hidden&&$('appName').textContent==='Leonida FM')radio();else icons()}
function play(){if(!audio.getAttribute('src'))audio.src='fm'+station+'.mp3';audio.play().catch(e=>{if(e.name!=='AbortError'){toast('Audio unavailable. Tap play to retry.');sync()}})}
function change(i){station=(i+3)%3;audio.src='fm'+station+'.mp3';play();sync()}
function toggleFM(){if(audio.paused)play();else audio.pause()}
audio.onplaying=()=>{if(!data.stations.includes(station)){data.stations.push(station);persist();if(data.stations.length===3)toast('Badge earned · Dial surfer')}sync()}
audio.onpause=sync
$('prevFM').onclick=()=>change(station-1);$('nextFM').onclick=()=>change(station+1);$('playFM').onclick=toggleFM;$('stationLogo').onclick=radio
function radio(){
view('Leonida FM','<div class=record><b>'+stations[station][0]+'</b></div><div class=bar><button id=skipBack aria-label="Previous station">'+ic('skip-back')+'</button><button id=bigplay aria-label="'+(audio.paused?'Play':'Pause')+'">'+ic(audio.paused?'play':'pause')+'</button><button id=skipNext aria-label="Next station">'+ic('skip-forward')+'</button></div><input type=range aria-label="Radio volume" style="width:100%;accent-color:#ff89ad" id=vol value="'+Math.round(audio.volume*100)+'">'+stations.map(([f,n,t,g],i)=>'<button class="rowItem channel '+(i===station?'hot':'')+'">'+ic(i===station?'audio-lines':'radio')+'<span>'+f+' '+n+'<small>'+t+' · '+g+'</small></span></button>').join('')+'<small>Three original instrumental loops made for this fan guide.</small>')
$('skipBack').onclick=$('prevFM').onclick;$('skipNext').onclick=$('nextFM').onclick;$('bigplay').onclick=toggleFM
$('vol').oninput=e=>{audio.volume=e.target.value/100;$('volume').value=e.target.value}
screen.querySelectorAll('.channel').forEach((b,i)=>b.onclick=()=>change(i))}
sync()
const finds=[[553,294,'The beachfront','tree-palm','Look north of Vice City along the Atlantic coast.'],[238,532,'Island crossing','sailboat','Follow the island chain to its western tip.'],[371,425,'Marsh lookout','binoculars','Head south from Grassrivers into the wetlands.'],[153,199,'Gulf marina','anchor','Follow the Gulf shore north from Port Gellhorn.'],[421,139,'Sugar country','factory','Check the road between Ambrosia and the mountains.'],[203,69,'Pine ridge','trees','Search the forest west of Mount Kalaga.']]
let stamps=[]
function refresh(){
$('progress').textContent=data.cards.length+' / 6'
$('hint').textContent=data.cards.includes(loc)?'Stamp collected. Open your collection to see the postcard.':finds[loc][4]
$('find').textContent=data.cards.includes(loc)?'View card':'Show clue'
stamps.forEach((m,i)=>{let el=m.getElement();if(!el)return;el.classList.toggle('found',data.cards.includes(i));el.innerHTML=ic(data.cards.includes(i)?'check':finds[i][3])})
icons()}
function seek(i){go('atlas');region(i);const [x,y]=finds[i];map.setView([600-y,x],1,{animate:false});map.scrollIntoView({block:'center'});refresh()}
$('find').onclick=()=>data.cards.includes(loc)?card(loc):seek(loc)
$('album').onclick=album
const reset=L.control({position:'topright'});reset.onAdd=()=>{const b=L.DomUtil.create('button','resetMap');b.textContent='Full map';L.DomEvent.disableClickPropagation(b);b.onclick=fit;return b};reset.addTo(map)
stamps=finds.map(([x,y,name,icon],i)=>{
let m=L.marker([600-y,x],{title:name,icon:L.divIcon({className:'treasure',iconSize:[34,34],html:ic(icon)})}).addTo(map)
m.on('click',()=>{let fresh=!data.cards.includes(i);if(fresh)data.cards.push(i);persist();region(i);refresh();card(i,fresh)})
return m})
window.addEventListener('regionchange',refresh);refresh()
function card(i,fresh=false){
const [name,imgs]=places[i]
view(fresh?'New postcard':'Postcards','<small>'+pad(i+1)+' / 06 · '+finds[i][2].toUpperCase()+'</small><div class=post><img alt="'+name+'" src="'+imgs[0]+'.jpg">Greetings from '+name+'</div><p>'+places[i][4]+'</p><button class=link id=allCards>All postcards ↗</button><br><button class=cta id=nextCard>'+(data.cards.length===6?'See badges':'Next clue')+' →</button>')
$('allCards').onclick=album;$('nextCard').onclick=()=>data.cards.length===6?badges():seek(places.findIndex((_,k)=>!data.cards.includes(k)))}
function album(){
view('Postcards','<h3>'+data.cards.length+' of 6 stamps</h3>'+places.map(([n],i)=>'<button class=rowItem>'+ic(data.cards.includes(i)?'mail-open':'map-pin')+'<span>'+n+'<small>'+(data.cards.includes(i)?'Open postcard':'Show on map')+'</small></span>↗</button>').join(''))
screen.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>data.cards.includes(i)?card(i):seek(i));if(data.egg){screen.insertAdjacentHTML('beforeend','<button class=rowItem id=bonus>★ Midnight in Vice City</button>');document.getElementById("bonus").onclick=()=>egg.fire('click')}}
const questions=[
['Who works at Brian Heder’s boat yard?',['Jason Duval','DreQuan Priest','Boobie Ike'],0],
['Where did Lucia grow up?',['Port Gellhorn','Liberty City','Ambrosia'],1],
['Which duo signed with Only Raw?',['Low Tide','Final Chapter','Real Dimez'],2],
['What dominates the Ambrosia skyline?',['A sugar refinery','A lighthouse','A radio tower'],0],
['Where would you find airboats in the reeds?',['Mount Kalaga','Grassrivers','Ocean Beach'],1],
['Who listens to Coast Guard traffic for fun?',['Brian Heder','Raul Bautista','Cal Hampton'],2]]
let q=0,score=0
function quiz(){
if(q===questions.length){data.score=Math.max(score,data.score);persist();view('Quiz','<h3>'+score+' / 6 correct</h3><p>'+(score===6?'Local knowledge badge unlocked.':'Your best score is '+data.score+' / 6. All six answers are in the map and character files.')+'</p><button class=cta id=retry>Play again</button><br><button id=awards class=link>See badges</button>');$('retry').onclick=apps[6][3];$('awards').onclick=badges;return}
let [prompt,answers,right]=questions[q]
view('Quiz','<label>QUESTION '+(q+1)+' / 6</label><p>'+prompt+'</p>'+answers.map(a=>'<button class=choice>'+a+'</button>').join('')+'<div id=answer></div>')
const choices=screen.querySelectorAll('.choice')
choices.forEach((b,i)=>b.onclick=()=>{choices.forEach(c=>c.disabled=true);choices[right].classList.add('good');if(i===right)score++;else b.classList.add('bad')
$('answer').innerHTML='<p>'+(i===right?'Correct!':'Answer — '+answers[right])+'</p><button id=continue class=cta>'+(q===5?'Results':'Next')+' →</button>';$('continue').onclick=()=>{q++;quiz()}})}
function badges(){
let list=[['First class','Find one postcard',data.cards.length>0],['Road trip','Collect all six postcards',data.cards.length===6],['Dial surfer','Play all three stations',data.stations.length===3],['Local knowledge','Get 6/6 on the quiz',data.score===6],['Night owl','Look for a star offshore after dark',data.egg]]
view('Badges','<h3>'+list.filter(a=>a[2]).length+' of 5 earned</h3>'+list.map(([n,h,yes])=>'<div class="rowItem '+(yes?'hot':'')+'">'+ic(yes?'trophy':'lock')+'<span>'+n+'<small>'+h+'</small></span></div>').join('')+'<p>Progress stays in this browser.</p>')}
const egg=L.marker([290,659],{title:'Offshore star',icon:L.divIcon({className:'treasure star',iconSize:[30,30],html:'★'})}).addTo(map)
egg.on('click',()=>{data.egg=true;persist();view('Night owl','<h3>Midnight in Vice City</h3><div class=post><img src="14.jpg" alt="Vice City at night">Wish you were here</div><p>You found the hidden seventh postcard and earned the Night owl badge.</p><button class=link id=nightBadges>View badges</button>');$('nightBadges').onclick=badges})
})()


