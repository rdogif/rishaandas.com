const $=id=>document.getElementById(id), canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d')
const base=document.createElement('canvas'), g=base.getContext('2d')
const system=$('system'),param=$('param'),speed=$('speed'),zoom=$('zoom')
const maps=[
 ['a',-1.8,-1.2,-1.4,0,0,(x,y,a)=>[Math.sin(a*y)+Math.cos(a*x),Math.sin(1.6*x)+.7*Math.cos(1.6*y)],
 'x′ = sin(ay) + cos(ax)\ny′ = sin(1.6x) + 0.7cos(1.6y)','Each dot becomes the input for the next step. Brighter curves mark places the orbit visits more often.'],
 ['a',1.1,1.8,1.4,0,0,(x,y,a)=>[Math.sin(a*y)-Math.cos(-2.3*x),Math.sin(2.4*x)-Math.cos(-2.1*y)],
 'x′ = sin(ay) − cos(−2.3x)\ny′ = sin(2.4x) − cos(−2.1y)','Each step jumps to a new point. Try shifting a to see the folds split and reconnect.'],
 ['a',1.2,1.8,1.5,0,0,(x,y,a)=>[1.6*Math.sin(a*x)-Math.sin(1.8*y),.9*Math.cos(a*x)+Math.cos(1.8*y)],
 'x′ = 1.6sin(ax) − sin(1.8y)\ny′ = 0.9cos(ax) + cos(1.8y)','Both equations use the same angles. Vary a to see how they concentrate dots into arcs.']
]
const flows=[
 ['ρ · Rho',24,42,28,.007,1.33,(x,y,z,p)=>[10*(y-x),x*(p-z)-y,x*y-8*z/3],
 'ẋ = 10(y − x)\nẏ = x(ρ − z) − y\nż = xy − 8z/3','Watch a tracer circle one wing, then switch to the other. Raise rho to stretch the wings.'],
 ['c',4,9,5.7,.033,.47,(x,y,z,p)=>[-y-z,x+.2*y,.2+z*(x-p)],
 'ẋ = −y − z\nẏ = x + 0.2y\nż = 0.2 + z(x − c)','Rotate the spiral sideways to see where its outer edge rises and folds back.'],
 ['b · Damping',.15,.21,.208,.14,.66,(x,y,z,p)=>[Math.sin(y)-p*x,Math.sin(z)-p*y,Math.sin(x)-p*z],
 'ẋ = sin(y) − bx\nẏ = sin(z) − by\nż = sin(x) − bz','Each axis drives another in a loop. Lower damping to let the orbit wander farther.'],
 ['a',.91,1,.95,.024,1.02,(x,y,z,p)=>[(z-.7)*x-3.5*y,3.5*x+(z-.7)*y,.6+p*z-z**3/3-(x*x+y*y)*(1+.25*z)+.1*z*x**3],
 'ẋ = (z−0.7)x − 3.5y\nẏ = 3.5x + (z−0.7)y\nż = 0.6 + az − z³/3\n  − (x²+y²)(1+0.25z)\n  + 0.1zx³','Look through the center of the shell, then tilt it to follow the narrow tube inside.']
]
let flat=false,models=flows,N=24000
const names=Array.from(system.options,o=>o.text)
function dimensions(two){
 if(flat===two)return
 flat=two;models=flat?maps:flows;N=flat?85000:24000
 $('xy').setAttribute('aria-pressed',flat)
 $('xyz').setAttribute('aria-pressed',!flat)
 system.replaceChildren(...(flat?['Clifford','Peter de Jong','Svensson']:names).map(name=>new Option(name,name)))
 reset()
}
$('xy').onclick=()=>dimensions(true)
$('xyz').onclick=()=>dimensions(false)
let yaw,pitch,points=[],screen=[],time=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches

function calculate(){
 const index=system.selectedIndex,[,,,,h,,f]=models[index],p=+param.value
 $('value').textContent=p
 let v=flat?[.1,.02]:[.1,.02,.03],lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
 points=[]
 // Fourth-order Runge–Kutta, discarding the initial transient.
 const shift=(k,t)=>v.map((x,j)=>x+h*t*k[j])
 for(let i=-3000;i<N;i++){
  if(flat)v=f(...v,p)
  else{
  const a=f(...v,p),b=f(...shift(a,.5),p),c=f(...shift(b,.5),p),d=f(...shift(c,1),p)
  v=v.map((x,j)=>x+h*(a[j]+2*b[j]+2*c[j]+d[j])/6)
  }
  if(i<0)continue
  points.push(v)
  v.forEach((x,j)=>{lo[j]=Math.min(lo[j],x);hi[j]=Math.max(hi[j],x)})
 }
 points=points.map(v=>v.map((x,j)=>x-(lo[j]+hi[j])/2))
 project()
}
function project(){
 const w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(devicePixelRatio,2)
 canvas.width=base.width=w*r;canvas.height=base.height=h*r
 g.setTransform(r,0,0,r,0,0);ctx.setTransform(r,0,0,r,0,0)
 const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch)
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
 screen=points.map(([x,y,z=0])=>{
  const u=x*ca-y*sa,v=(y*ca+x*sa)*cb-z*sb
  left=Math.min(left,u);right=Math.max(right,u);top=Math.min(top,v);bottom=Math.max(bottom,v)
  return [u,v]
 })
 const s=Math.min(w*.93/(right-left),(h-125)*.94/(bottom-top))*zoom.value/100
 const bg=g.createRadialGradient(w/2,h/2,0,w/2,h/2,h*.6)
 bg.addColorStop(0,'#141831');bg.addColorStop(1,'#070910')
 g.fillStyle=bg;g.fillRect(0,0,w,h)
 g.fillStyle='#ffffff18'
 for(let x=10;x<w;x+=26)for(let y=10;y<h;y+=26)g.fillRect(x,y,1,1)
 screen=screen.map(([x,y])=>[w/2+(x-(left+right)/2)*s,h/2+30+(y-(top+bottom)/2)*s])
 const ink=g.createLinearGradient(0,h*.65,w,h*.35)
 ;['#44ffca','#36bdff','#9260ff','#ff68bd','#ffbc72'].forEach((c,i)=>ink.addColorStop(i/4,c))
 g.globalCompositeOperation='lighter';g.strokeStyle=ink
 if(flat){
  g.fillStyle=ink;g.globalAlpha=.21
  for(const [x,y] of screen)g.fillRect(x,y,1.15,1.15)
 }else for(const [width,alpha] of [[4,.018],[.85,.17]]){
  g.lineWidth=width;g.globalAlpha=alpha
  for(let i=0;i<N-1;i+=80){
   g.beginPath();g.moveTo(...screen[i])
   for(let j=i+1;j<=Math.min(i+80,N-1);j++)g.lineTo(...screen[j])
   g.stroke()
  }
 }
 $('percent').textContent=$('scale').textContent=zoom.value+'%'
 draw()
}
function draw(){
 ctx.drawImage(base,0,0,canvas.clientWidth,canvas.clientHeight)
 ctx.strokeStyle='#fff';ctx.fillStyle='#fff';ctx.lineWidth=1.6
 if(flat){
  ctx.fillStyle='#fff'
  for(let i=0;i<42;i++){
   const step=time/16+i/42
   ctx.globalAlpha=Math.sin(Math.PI*(step%1))*.85
   ctx.beginPath();ctx.arc(...screen[(Math.floor(step)+i*1901)%N],1.65,0,7);ctx.fill()
  }
  ctx.globalAlpha=1;return
 }
 for(let i=0;i<18;i++){
  const k=(Math.floor(time)+i*1301)%N
  for(let j=0;j<32&&k>j;j++){
   ctx.globalAlpha=.82*(1-j/32)
   ctx.beginPath();ctx.moveTo(...screen[k-j]);ctx.lineTo(...screen[k-j-1]);ctx.stroke()
  }
  ctx.globalAlpha=1;ctx.beginPath();ctx.arc(...screen[k],1.8,0,7);ctx.fill()
 }
}
function reset(){
 const i=system.selectedIndex,[name,min,max,start,,angle,,eq,note]=models[i]
 document.querySelector('small').textContent='CHAOS LAB  /  0'+(i+1)
 $('symbol').textContent=name;document.querySelector('pre').textContent=eq;$('note').textContent=note
 Object.assign(param,{min,max,value:start});speed.value=1;speed.oninput();zoom.value=100
 yaw=flat?0:[-.78,.12,.7,.2][i];pitch=angle;time=0;calculate()
}
speed.oninput=()=>$('rate').textContent=speed.value+'×'
system.onchange=$('reset').onclick=reset
param.oninput=calculate;zoom.oninput=project
function playback(){$('play').textContent=playing?'Pause':'Play'}
$('play').onclick=()=>{playing=!playing;playback()}
$('save').onclick=()=>{
 const link=document.createElement('a')
 link.download=system.value+'-'+param.value+'.png';link.href=canvas.toDataURL();link.click()
}
const pointers=new Map(),distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)}
canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
canvas.onpointermove=e=>{
 const last=pointers.get(e.pointerId)
 if(!last)return
 const old=pointers.size===2&&distance()
 pointers.set(e.pointerId,e)
 if(old)zoom.value=zoom.value*distance()/old
 else{yaw+=(e.clientX-last.clientX)*.009;if(!flat)pitch-=(e.clientY-last.clientY)*.009}
 project()
}
canvas.onwheel=e=>{e.preventDefault();zoom.value=zoom.value*Math.exp(-e.deltaY*.001);project()}
canvas.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault();yaw+=.1*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));if(!flat)pitch+=.1*((e.key==='ArrowUp')-(e.key==='ArrowDown'));project()
}
reset();playback();new ResizeObserver(project).observe(canvas)
let prev=0
function frame(now){
 if(playing){time+=Math.min(now-prev,50)*.105*speed.value;draw()}
 prev=now;requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
