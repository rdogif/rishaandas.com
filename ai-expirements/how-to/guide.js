const el=id=>document.getElementById(id)
const all=selector=>Array.from(document.querySelectorAll(selector))
function icon(node,name){node.style.setProperty('--icon','url("./'+name+'.svg")')}
all('[data-icon]').forEach(i=>icon(i,i.dataset.icon))
let step=0,existing=false,timer
const samples=['an interactive star map that lets me find constellations by season','a beat pad with eight original sounds I can play with my keyboard','a photo journal with a month-by-month timeline and fullscreen photos']
const common='In the root replit.md, add or update a short “Launcher rules” section. Preserve unrelated instructions. Save the actual launcher path, its data source, and a working example entry.\n\nWhen I say “make [idea] and add it to my launcher”, build the complete responsive site in this project. Use a unique lowercase hyphenated path. Follow the existing framework and router. For a static launcher, use a new subfolder next to its index.html, with its own index.html and relative asset paths. Add exactly one entry with a title, a short description and a working URL. Include a link back to the launcher. Preserve existing projects. If a path is taken, pick another.\n\nTest the launcher link, the new page on refresh, its main interaction, mobile layout and back navigation. Fix errors and report the final path. Leave publishing to me.'
function promptText(){
if(step===0)return (existing?'Inspect this Replit project and locate the existing launcher and its entries. Keep its design and use its current conventions. Do not create a second launcher. If there are several candidates, ask which one to use.':'Build a responsive launcher called “AI Experiments” in this Replit project. Give it a tidy layout, a helpful empty state and a single editable list of experiments. If a launcher already exists, reuse it. Do not add placeholder projects.')+'\n\n'+common
if(step===1)return 'Make '+(el('idea').value.trim().replace(/^(please )?(make|create|build|design) (me )?/i,'').replace(/ and add it to my launcher[.!?]*$/i,'').replace(/[.!?]+$/,'')||samples[0])+' and add it to my launcher.'
return 'Check the newest launcher entry in this project. Open its link, refresh the destination directly, test its main interaction and follow the back link. Check narrow and wide layouts, missing assets, browser errors and older entries. Fix any problems, then report what you verified and anything you could not test. Leave publishing to me.'
}
function clearCopy(){clearTimeout(timer);el('copy').classList.remove('copied');el('copy').querySelector('span').textContent='Copy prompt';icon(el('copy').querySelector('i'),'copy')}
function generate(){clearCopy();el('text').value=promptText();el('text').scrollTop=0}
function startingPoint(useExisting){existing=useExisting;el('existing').setAttribute('aria-pressed',existing);el('new').setAttribute('aria-pressed',!existing);generate()}
el('new').onclick=()=>startingPoint(false)
el('existing').onclick=()=>startingPoint(true)
function show(n,move=true){
step=n
;['setup','build','publish'].forEach((id,i)=>{el(id).hidden=i!==step})
all('nav button').forEach((b,i)=>{b.classList.toggle('active',i===n);if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})
all('#meter b').forEach((b,i)=>b.classList.toggle('done',i<=n))
el('number').textContent='Step '+(step+1)+' of 3'
el('caption').textContent=['Setup prompt','Your one-sentence prompt','Optional testing prompt'][step]
el('text').rows=[7,3,5][step]
el('previous').disabled=n===0
el('next').firstChild.textContent=['Next ','Next ','Start over '][n]
el('note').textContent=['Run once per project','Reuse for each idea',''][step]
generate()
if(move){if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el('view').animate([{opacity:.35,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:220});if(innerWidth<851)document.querySelector('nav').scrollIntoView({block:'start'});else if(panel.getBoundingClientRect().top<0)panel.scrollIntoView({block:'start'})}
}
all('nav button').forEach((b,i)=>b.onclick=()=>show(i))
el('previous').onclick=()=>show(step-1)
el('next').onclick=()=>{if(step===2){all('input').forEach(c=>c.checked=false);checks()}show((step+1)%3)}
el('idea').oninput=generate
el('text').oninput=clearCopy
all('.examples button').forEach((b,i)=>b.onclick=()=>{el('idea').value=samples[i];generate()})
el('reset').onclick=generate
function checks(){
let count=all('input:checked').length
el('advice').textContent=(count===4?'All four checks passed. ':'After all four checks, ')+(count===4?'Open':'open')+' Publishing in Replit, review access and any costs, then publish or republish. Open the live launcher and try the new tile again.'
}
all('input').forEach(c=>c.onchange=checks)
el('copy').addEventListener('clipboard-copy',()=>{clearCopy();el('copy').classList.add('copied');el('copy').querySelector('span').textContent='Copied';icon(el('copy').querySelector('i'),'check');timer=setTimeout(clearCopy,2400)})
el('copy').addEventListener('click',()=>{setTimeout(()=>{if(!el('copy').classList.contains('copied')){el('text').focus();el('text').select();el('copy').querySelector('span').textContent='Select Copy on your device'}},900)})
function theme(dark){document.body.classList.toggle('dark',dark);icon(el('theme').querySelector('i'),dark?'sun':'moon');el('theme').setAttribute('aria-pressed',dark)}
el('theme').onclick=()=>{theme(!document.body.classList.contains('dark'));try{localStorage.setItem('how-to-theme',document.body.classList.contains('dark')?'dark':'light')}catch{}}
try{theme(localStorage.getItem('how-to-theme')==='dark')}catch{theme(false)}
const panel=document.querySelector('.panel')
panel.onpointermove=e=>{let r=panel.getBoundingClientRect();panel.style.setProperty('--x',e.clientX-r.left+'px');panel.style.setProperty('--y',e.clientY-r.top+'px')}
checks();show(0,false)
