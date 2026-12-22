const el=id=>document.getElementById(id)
const all=selector=>Array.from(document.querySelectorAll(selector))
function icon(node,name){node.style.setProperty('--icon','url("./'+name+'.svg")')}
all('[data-icon]').forEach(i=>icon(i,i.dataset.icon))
let step=0,existing=false,timer
const samples=['an interactive star map that lets me find constellations by season','a beat pad with eight original sounds I can play with my keyboard','a photo journal with a month-by-month timeline and fullscreen photos']
const rules='Follow the project’s existing framework, router and launcher layout. For a static launcher, put each site in a new folder beside the launcher index.html, with its own index.html and relative assets. Pick a unique lowercase hyphenated path. Preserve every existing site. Add one launcher entry with the title, a short description and a working link. Include a link back to the launcher.\n\nIf you cannot edit files, give me complete new files, their paths and the exact launcher edit. Ask for missing launcher code if needed. Test the main interaction, mobile layout, links and direct page refresh where possible. Report what you verified and what I need to check. Leave publishing to me.'
const common='When I ask you to make a site and add it to my launcher, build the complete responsive site and register it in the launcher. '+rules+'\n\nIf this project supports persistent agent instructions, save these rules there with the launcher path and entry format. Keep existing instructions intact. Otherwise use these rules in this chat. Tell me where the rules will apply.'
function promptText(){
if(step===0)return (existing?'Inspect the project files and locate the existing launcher and its entries. Keep its design and use its current conventions. Do not create a second launcher. If there are several candidates, ask which one to use.':'Build a responsive launcher called “AI Experiments” in this project. Give it a tidy layout, a helpful empty state and a single editable list of experiments. If a launcher already exists, reuse it. Do not add placeholder projects.')+'\n\n'+common
if(step===1)return 'Make '+(el('idea').value.trim().replace(/^(please )?(make|create|build|design) (me )?/i,'').replace(/ and add it to my launcher[.!?]*$/i,'').replace(/[.!?]+$/,'')||samples[0])+' and add it to my launcher.'+(el('full').checked?'\n\nBuild the complete responsive site in the supplied project. '+rules:'')
return 'Check the newest launcher entry in this project. If you have browser access, open its link, refresh the destination directly, test its main interaction and follow the back link. Check narrow and wide layouts, missing assets, browser errors and older entries. If you cannot run the site, review the supplied code and give me manual test steps. Fix any problems, then report what you verified and anything you could not test. Leave publishing to me.'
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
el('caption').textContent=['Setup prompt',el('full').checked?'Self-contained prompt':'Your one-sentence prompt','Optional testing prompt'][step]
el('text').rows=[7,el("full").checked?7:3,5][step]
el('previous').disabled=n===0
el('next').firstChild.textContent=['Next ','Next ','Start over '][n]
el('note').textContent=['Send this first','Reuse for each idea',''][step]
generate()
if(move){if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el('view').animate([{opacity:.35,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:220});if(innerWidth<851)document.querySelector('nav').scrollIntoView({block:'start'});else if(panel.getBoundingClientRect().top<0)panel.scrollIntoView({block:'start'})}
}
all('nav button').forEach((b,i)=>b.onclick=()=>show(i))
el('previous').onclick=()=>show(step-1)
el('next').onclick=()=>{if(step===2){all('.checks input').forEach(c=>c.checked=false);checks()}show((step+1)%3)}
el('idea').oninput=generate
el('full').onchange=()=>show(1,false)
el('helpLink').onclick=()=>{el('help').open=true}
el('text').oninput=clearCopy
all('.examples button').forEach((b,i)=>b.onclick=()=>{el('idea').value=samples[i];generate()})
el('reset').onclick=generate
function checks(){
let count=all('.checks input:checked').length
el('advice').textContent=count===4?'All four checks passed. Publish through your usual host or deployment workflow. Open the live launcher and try the new tile again.':'If something breaks, send the testing prompt below with the error or a screenshot.'
}
all('.checks input').forEach(c=>c.onchange=checks)
el('copy').addEventListener('clipboard-copy',()=>{clearCopy();el('copy').classList.add('copied');el('copy').querySelector('span').textContent='Copied';icon(el('copy').querySelector('i'),'check');timer=setTimeout(clearCopy,2400)})
el('copy').addEventListener('click',()=>{setTimeout(()=>{if(!el('copy').classList.contains('copied')){el('text').focus();el('text').select();el('copy').querySelector('span').textContent='Select Copy on your device'}},900)})
function theme(dark){document.body.classList.toggle('dark',dark);icon(el('theme').querySelector('i'),dark?'sun':'moon');el('theme').setAttribute('aria-pressed',dark)}
el('theme').onclick=()=>{theme(!document.body.classList.contains('dark'));try{localStorage.setItem('how-to-theme',document.body.classList.contains('dark')?'dark':'light')}catch{}}
try{theme(localStorage.getItem('how-to-theme')==='dark')}catch{theme(false)}
const panel=document.querySelector('.panel')
panel.onpointermove=e=>{let r=panel.getBoundingClientRect();panel.style.setProperty('--x',e.clientX-r.left+'px');panel.style.setProperty('--y',e.clientY-r.top+'px')}
checks();show(0,false)
