import {bossFight} from './boss.js'
import {hangar} from './hangar.js'
import {ICE,ARMOR,tips,decorate,loadout,extraTargets} from './anomalies.js'
import {medals} from './medals.js'
import {navigation} from './menu.js'
import {archive} from './archive.js'
import thumbs from './thumbs.json'
import {buildShape,batches,missions,lastLevel} from './shapes.js'
import {createDock} from './dock.js'
import * as T from "three"
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
const $=id=>document.getElementById(id), main=document.querySelector('main')
const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
renderer.setPixelRatio(2)
renderer.setSize(392,580)
$('board').append(renderer.domElement)
const scene=new T.Scene(), camera=new T.PerspectiveCamera(2*Math.atan(290/(38.8*64))*180/Math.PI,392/580,1,100)
camera.position.z=64
camera.updateMatrixWorld()
const fx=$('fx'),ctx=fx.getContext('2d')
let scale,ox,oy
function resize(){
 scale=Math.min(innerWidth/392,innerHeight/850)
 ox=(innerWidth-scale*392)/2;oy=(innerHeight-scale*850)/2
 main.style.setProperty('--scale',scale)
 document.documentElement.style.setProperty('--ui',scale)
 const d=Math.min(devicePixelRatio,2)
 // Shots stay in the board's stacking context, below the booster overlays.
 fx.width=Math.round(392*scale*d);fx.height=Math.round(850*scale*d)
 ctx.setTransform(fx.width/392,0,0,fx.height/850,0,0)
}
window.onresize=resize;resize()
const colors=[
 ['#67baff','#2273f7','#154a83'],
 ['#ff64ff','#ff28d1','#c00098'],
 ['#ffbc32','#ff9300','#bd5300'],
 ['#8fffff','#0fd5e8','#007f96'],
 ['#fff954','#ffe61a','#d59700'],
 ['#b77d4e','#7a3f1d','#4c200e'],
 ['#caf650','#87cb25','#409210'],
 ['#fff0bf','#ffcb98','#ba724a'],
 ['#ffffff','#ceddf6','#6988a8'],
 ['#e73547','#c90419','#82031a'],
 ['#677392','#293452','#0d142d'],
 ['#796e71','#534748','#372627'],
 ['#b831ee','#9504cf','#58078f'],
 ['#38f789','#04cd58','#008133'],
 ['#c5b5b2','#a59292','#655252'],
 ['#63df45','#00a636','#005b1b']
]
// Keep the banana's lemon-colored peel distinct from the orange underneath.
const bananaYellow=['#fff344','#f8de06','#b58800']
const dock=createDock($('dock'),colors)
const names=['Blue','Pink','Orange','Cyan','Yellow','Brown','Lime','Cream','White','Red','Black','Gray','Purple','Green','Stone','Leaf']
const V=T.Vector3, Q=T.Quaternion
const group=new T.Group()
scene.add(group)
const geometry=new RoundedBoxGeometry(.998,.998,.998,1,.105)
const materials=[...colors,bananaYellow].map(([hi,mid,lo])=>new T.ShaderMaterial({
 uniforms:{hi:{value:new T.Color(hi).convertLinearToSRGB()},mid:{value:new T.Color(mid).convertLinearToSRGB()},lo:{value:new T.Color(lo).convertLinearToSRGB()}},
 vertexShader:`
 varying vec3 p,n; varying float tag;
 void main(){
 tag=instanceColor.r; p=position;n=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 uniform vec3 hi,mid,lo;
 varying vec3 p,n; varying float tag;
 void main(){
 vec3 N=normalize(n);
 vec3 a=abs(p);
 float edge=max(min(a.x,a.y),max(min(a.y,a.z),min(a.x,a.z)));
 float l=clamp(dot(N,vec3(-.08,.37,.91)),0.,1.);
 float glow=1.-smoothstep(.27,.54,edge);
 vec3 c=mix(lo,mid,l);
 c=mix(c,hi,glow*(.25+.60*l)*pow(max(0.,N.z),1.25)+.07*l);
 // Reflect a soft vertical strip along the rounded edge of each cell.
 float rim=smoothstep(.32,.45,edge)*(1.-smoothstep(.45,.50,edge));
 float shine=pow(max(0.,dot(N,normalize(vec3(-.48,.28,1.)))),8.);
 c+=vec3(.38,.42,.47)*rim*shine;
 c*=.90+.10*smoothstep(0.,.065,.5-edge);
 c+=.065*glow*l;
 c*=.85+.15*max(0.,N.z);
 if(tag>.5){
  vec2 uv=a.x>a.y&&a.x>a.z?p.yz:a.y>a.z?p.xz:p.xy;
  float r=length(uv);
  if(tag<1.5){
   float frost=min(abs(uv.x),abs(abs(uv.y)-abs(uv.x)*.58));
   c=mix(c,vec3(.45,.88,1.),.36);
   if(frost<.042||edge>.39)c=vec3(.88,1.,1.);
  }else if(tag<2.5){
   if(edge>.27)c=mix(vec3(.15,.21,.32),vec3(.91,.96,1.),smoothstep(.29,.41,edge));
   if(abs(uv.y+.09-abs(uv.x)*.7)<.065&&abs(uv.x)<.23)c=vec3(1.);
  }else if(tag<3.5){
   if(r<.34)c=vec3(.62,.11,.035);
   if(abs(uv.x)+abs(uv.y)<.28)c=vec3(1.,.85,.18);
   if(r<.105)c=vec3(1.);
  }else{
   if(r<.39)c=vec3(.93,.51,1.);
   if(r<.29)c=vec3(.13,.04,.33);
   if(r<.13)c=vec3(.45,1.,1.);
  }
 }
 gl_FragColor=vec4(c,1.);
 }`
}))
let ac,clock=0,nextNote=0,note=0
function unlock(){
 ac??=new AudioContext()
 if(ac.state==='suspended')ac.resume()
}
function tone(f,to,d,vol=.05,music=false){
 if(!ac||!$(music?'music':'sound').checked)return
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(ac.destination);o.start();o.stop(t+d)
}
const read=(k,d)=>{try{return localStorage.getItem('orbit_'+k)??d}catch{return d}}
const save=(k,v)=>{try{localStorage.setItem('orbit_'+k,v)}catch{}}
for(const id of ['music','sound','vibration']){
 $(id).checked=read(id,id==='vibration'?'0':'1')==='1'
 $(id).onchange=()=>{save(id,+$(id).checked);tone(440,650,.1)}
}
let level=+read('level',1)
let blocks,queues,docks,shots,chips,started,drag,vx,vy,finish,finalHit,still
let shape,byColor,occupied,spin,magnetic,uses,wands,shuffling,completed,autoAt,pace
let suctionFX=[],spaceChecked=false
let liftUses,choosingLift,upper,vacuumUses,sucking,tutorial
for(let n=$('levels').children.length+1;n<=lastLevel;n++){
 const btn=document.createElement('button')
 btn.value=n;btn.textContent=n;$('levels').append(btn)
}
let initialCount,elapsed,lastSecond
const recordKeys=Array.from({length:lastLevel},(_,i)=>'bestTime'+(i+1))
const records=recordKeys.map(key=>Number(read(key,0)))
function formatTime(seconds){
 return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function updateClearance(){
 const cleared=initialCount-blocks.length
 const percent=Math.floor(100*cleared/initialCount)
 const bar=$('clearance')
 bar.firstElementChild.style.transform='scaleX('+(cleared/initialCount)+')'
 if(bar.getAttribute('aria-valuenow')!==String(percent)){
  bar.setAttribute('aria-valuenow',percent)
  $('percent').textContent=percent+'%'
 }
}
function updateTimer(){
 const second=Math.floor(elapsed)
 if(second===lastSecond)return
 lastSecond=second
 $('elapsed').textContent=formatTime(second)
}
const gallery=archive(renderer,camera,geometry,read,save)
const boss=bossFight(main,tone)
const awards=medals(read,save,gallery)
$('library').onclick=()=>{
 if(finish||magnetic||sucking||shuffling||choosingLift||!$('settings').hidden)return
 drag=null;main.classList.add('archiving');gallery.open()
}
$('return').onclick=()=>{
 main.classList.remove('archiving');gallery.close();renderer.render(scene,camera)
}
const lessons={
 6:['Magnet','Select any shooter!','claimed'],
 8:['Hidden Shooter','Tap to reveal!','hiddenClaimed'],
 9:['Magic Wand','Shuffle the shooters!','wandClaimed'],
 12:['Bounce','Pop a shooter to free a slot!','bounceClaimed'],
 13:['Connected Shooters','They stay together until the last bullet!','linkClaimed'],
 15:['Vacuum','Pick a color to vacuum!','vacuumClaimed'],
 18:['Extra Slot','Play with an extra slot!','extraClaimed']
}
if(!Number.isInteger(level)||level<1||level>lastLevel)level=1
const NORMAL={rate:1,travel:1}, FULL={rate:1.45,travel:1.3}, FINISHER={rate:2.25,travel:1.8}
const key=([x,y,z])=>(x+32)*4096+(y+32)*64+z+32
// Only blocks on an exposed face can be selected. Update just the six
// neighbors on each hit, so an entirely buried color is cheap to skip.
const offsets=[4096,-4096,64,-64,1,-1]
function exposeNeighbors(b){
 const id=key(b.cell)
 offsets.forEach((offset,i)=>{
  const neighbor=occupied.get(id+offset)
  if(neighbor){
   neighbor.faces|=1<<(i^1)
   if(neighbor.kind===ICE)strip(neighbor)
  }
 })
}
function init(){
 boss.start(level)
 main.classList.toggle('neonSector',level>20)
 awards.reset()
 for(const mesh of group.children)mesh.dispose()
 group.clear();dock.clear()
 shape=buildShape(level);blocks=shape.blocks
 initialCount=blocks.length;elapsed=0;lastSecond=-1
 updateClearance();updateTimer()
 occupied=new Map(blocks.map(b=>[key(b.cell),b]))
 for(const b of blocks){
  const id=key(b.cell)
  b.faces=offsets.reduce((mask,offset,i)=>occupied.has(id+offset)?mask:mask|(1<<i),0)
 }
 decorate(level,blocks)
 completed=shuffling=choosingLift=false;autoAt=null
 spaceChecked=false;$('blocked').hidden=true
 suctionFX=[];upper=null;liftUses=level>=12?1:0
 $('liftPanel').hidden=true;main.classList.remove('lifting')
 $('liftLock').hidden=level>=12;$('lift').hidden=level<12
 group.position.y=-.92
 spin=-1;group.rotation.set(shape.pitch,shape.yaw,shape.roll,shape.roll?'ZXY':'XYZ')
 group.position.x=0
 group.scale.setScalar(shape.unit/38.8)
 $('slots').innerHTML='<i></i>'.repeat(5)
 $('dockLinks').replaceChildren()
 setSuction(false)
 tutorial=false
 main.classList.toggle('tutorial',tutorial)
 main.classList.toggle('coffee',tutorial)
 main.classList.toggle('hard',level===19)
 docks=Array(5).fill(null);shots=[];chips=[];finalHit=null
 started=false;drag=null;vx=vy=finish=still=0
 $('queue').replaceChildren()

 $('hint').hidden=level!==1&&!tips[level];$('hand').toggleAttribute('hidden',level!==1)
 $('hint').textContent=tips[level]||'SELECT A NOVA'
 $('level').textContent='LEVEL '+level
 $('settings').hidden=$('support').hidden=$('jump').hidden=true
 const journey=$('journey')
 journey.hidden=false
 journey.replaceChildren()
 const start=Math.max(1,Math.min(level-2,lastLevel-4))
 for(let n=start;n<start+5;n++){
  const icon=new Image()
  icon.src=thumbs[n-1]
  icon.alt='Level '+n
  if(n===level)icon.setAttribute('aria-current','step')
  journey.append(icon)
 }
 byColor=new Map()
 for(const color of new Set(blocks.map(b=>b.color))){
  const same=blocks.filter(b=>b.color===color)
  byColor.set(color,same)
  const material=materials[color]
  const mesh=new T.InstancedMesh(geometry,material,same.length)
  same.forEach((b,index)=>{
   b.pos=new V(...b.cell.map((v,i)=>v-(shape.min[i]+shape.max[i])/2))
   b.mesh=mesh;b.index=index;b.same=same
   mesh.setColorAt(index,new T.Color(b.kind||0,0,0))
   mesh.setMatrixAt(index,new T.Matrix4().makeTranslation(b.pos))
  })
  group.add(mesh)
 }
 if([2,3,4,5,7,9,10,11,14,16,17,18,19].includes(level)){
  const corners=new Set()
  for(const {pos,faces} of blocks){
   if(!faces)continue
   for(const x of [-.5,.5])for(const y of [-.5,.5])for(const z of [-.5,.5]){
    corners.add([pos.x+x,pos.y+y,pos.z+z].join())
   }
  }
  shape.hull=Array.from(corners,k=>k.split(',').map(Number))
  fitShape()
 }
 queues=loadout(level,blocks,batches(level,blocks)).map(q=>q.map(args=>makePiece(...args)))
 configureQueues()
 uses=level>=6?1:0
 $('magnet').hidden=level<6;$('magnetLock').hidden=level>=6
 $('boost').hidden=false
 wands=level>=9?1:0
 vacuumUses=level>=15?1:0
 for(const [id,n] of [['wand',9],['vacuum',15],['extra',18]]){
  $(id+'Lock').hidden=level>=n;$(id).hidden=level<n
 }
 $('unlock').hidden=true
 $('mission').textContent=missions[level]
 setMagnet(false)
 dock.draw(0,clock)
 ctx.clearRect(0,0,392,850)
 renderer.render(scene,camera)
}
function makePiece(color,n,mode){
 const el=document.createElement('button')
 el.className='piece'
 el.style.setProperty('--nova',dock.sprite(color))
 el.innerHTML='<span>'+n+'</span>'
 el.setAttribute('aria-label',names[color]+' '+n)
 colors[color].forEach((v,i)=>el.style.setProperty(['--hi','--mid','--lo'][i],v))
 $('queue').append(el)
 if(mode)el.dataset.mode=mode
 const p={color,n,el,mode}
 el.onclick=()=>select(p)
 return p
}
function configureQueues(){
 // Each group is an ordered list of [column, row] pairs.
 const links={
  13:[[[0,0],[1,0]],[[0,1],[1,1]]],
  14:[[[1,1],[2,1]],[[0,2],[1,2]]],
  16:[[[0,1],[1,2]]],
  19:[[[0,0],[1,0],[2,0],[3,0]],[[1,1],[2,2],[3,1]]],
  20:[[[0,0],[1,0],[2,0]]]
 }
 if(level>=24)links[level]=level<32?[[[0,0],[1,0]]]:[[[0,0],[1,0]],[[2,1],[3,1]]]
 for(const coords of links[level]||[]){
  const link=coords.map(([j,i])=>queues[j][i])
  for(const p of link)p.link=link
 }
 queues.forEach((q,j)=>q.forEach((p,i)=>{
  p.secret=i>0&&((level>20&&i<=1+Math.floor((level-21)/7)&&(i+j)%3!==0)||(level===8&&i<=2)||(level===9&&i===2&&j!==1)||
   (level===10&&i===2&&j===3)||(level===11&&i===1)||
   (level===18&&(i===1||i===2&&(j===0||j===3))))
 }))
}
function connect(p,q,container,placed=false){
 const [x,y,u,v]=placed?[p.x,567,q.x,567]:[p.left,p.top,q.left,q.top]
 const a=Math.atan2(v-y,u-x),pad=placed?16:15
 const line=document.createElement('i')
 line.className='joint'
 Object.assign(line.style,{
  left:(x+pad*Math.cos(a))+'px',top:(y+pad*Math.sin(a)-4)+'px',
  width:(Math.hypot(u-x,v-y)-2*pad)+'px',transform:'rotate('+a+'rad)',
  zIndex:placed?1:Math.max(p.row,q.row)+2,
  background:'linear-gradient(90deg,'+colors[p.color][0]+' 50%,'+colors[q.color][0]+' 50%)'
 })
 container.append(line)
}
// Linked members may only leave together from the front of their columns.
function ready(p){
 const front=member=>queues.some(q=>q[0]===member)
 if(p.link)return p.link.every(front)
 return magnetic?queues.some(q=>q.includes(p)):front(p)
}
function layout(){
 $('queue').querySelectorAll('.joint').forEach(el=>el.remove())
 const rows=Math.max(...queues.map(q=>q.length))
 const choosing=magnetic||shuffling
 const step=magnetic?Math.min(53,246/rows):50
 queues.forEach((q,j)=>q.forEach((p,i)=>{
  const {el}=p
  const hidden=p.secret&&i>0&&!magnetic
  el.classList.toggle('mystery',hidden)
  el.setAttribute('aria-label',hidden?'Hidden shooter':(p.mode?p.mode+' ':'')+names[p.color]+' '+p.n)
  el.style.left=(174+(j-(queues.length-1)/2)*64)+'px'
  el.style.top=((choosing?588:624)+i*step)+'px'
  // Lower rows sit closer to the viewer, independently of selection order.
  el.style.zIndex=i+1
  el.disabled=shuffling||!ready(p)
  el.classList.toggle('waiting',i===0&&el.disabled&&!shuffling)
  el.classList.toggle('back',i>0)
  el.style.scale=magnetic?Math.min(1,step/53):1
  p.left=parseFloat(el.style.left)+22;p.top=parseFloat(el.style.top)+25;p.row=i
 }))
 if(!shuffling)for(const p of queues.flat()){
  const q=p.link?.[p.link.indexOf(p)+1]
  if(q)connect(p,q,$('queue'))
 }
}
function updateBoosts(){
 spaceChecked=false
 $('dockLinks').replaceChildren()
 for(const p of docks){
  const q=p?.link?.[p.link.indexOf(p)+1]
  if(q&&docks.includes(q))connect(p,q,$('dockLinks'),true)
 }
 $('vacuum').disabled=!vacuumUses||!!finish
 $('vacuumCount').textContent=vacuumUses
 $('extra').disabled=docks.length===6||!!finish
 $('extraCount').textContent=docks.length===6?0:1
 const free=docks.filter(p=>!p).length,full=free===0
 const count=queues.reduce((n,q)=>n+q.length,0)
 pace=count===0?FINISHER:full?FULL:NORMAL
 if(count>0&&free>count)autoAt??=clock
 else autoAt=null
 $('magnet').disabled=!uses||full||!count
 $('wand').disabled=!wands||full||count<2
 $('wandCount').textContent=wands
 $('amount').textContent=uses
 $('lift').disabled=!liftUses||!docks.some(Boolean)||!!finish
 $('lift').classList.toggle('available',!!liftUses)
 $('liftCount').textContent=liftUses
}
function setMagnet(active){
 magnetic=active
 main.classList.toggle('magnetic',active||shuffling)
 main.classList.toggle('shuffling',shuffling)
 $('shufflePanel').hidden=!shuffling
 $('pick').hidden=!active
 updateBoosts()
 layout()
}
$('claim').onclick=()=>{
 unlock();tone(440,990,.27)
 $('unlock').hidden=true;if(lessons[level])save(lessons[level][2],1)
}
$('magnet').onclick=()=>{
 if(choosingLift||!uses||finish||shuffling||!$('unlock').hidden||!$('settings').hidden)return
 if(!docks.includes(null)){full();return}
 unlock();tone(320,900,.25);drag=null;setMagnet(true)
}
$('cancel').onclick=()=>setMagnet(false)
$('wand').onclick=()=>{
 if(choosingLift||finish||magnetic||!$('settings').hidden||!$('unlock').hidden)return
 unlock();tone(430,980,.22);drag=null;shuffling=true;setMagnet(false)
}
$('wandCancel').onclick=()=>{shuffling=false;setMagnet(false)}
$('shuffle').onclick=()=>{
 if(!shuffling||!wands)return
 const original=queues.flat(),mixed=original.slice()
 for(let i=mixed.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[mixed[i],mixed[j]]=[mixed[j],mixed[i]]
 }
 if(mixed.every((p,i)=>p.color===original[i].color&&p.n===original[i].n))mixed.push(mixed.shift())
 for(const p of original)p.link=null
 const old=new Map(original.map(p=>[p,p.el.getBoundingClientRect()]))
 let idx=0
 queues=queues.map(q=>q.map(()=>mixed[idx++]))
 wands--;shuffling=false;setMagnet(false)
 queues.flat().forEach(p=>{
  const el=p.el,r=old.get(p)
  const x=(r.left-ox)/scale-parseFloat(el.style.left),y=(r.top-oy)/scale-parseFloat(el.style.top)
  el.animate([{translate:x+'px '+y+'px'},{translate:'0 -42px',rotate:'12deg'},{translate:'0 0'}],{duration:420,easing:'ease-out'})
 })
 tone(280,1340,.4,.08)
}
// Shooter occupies an independent upper position. Choosing a slot pauses the
// action so a shot cannot spend its final charge while the player is tapping.
function closeLift(){
 choosingLift=false
 main.classList.remove('lifting')
 $('liftPanel').hidden=true
 $('liftTargets').replaceChildren()
}
$('lift').onclick=()=>{
 if(choosingLift||!liftUses||!docks.some(Boolean)||magnetic||shuffling||finish||!$('settings').hidden)return
 unlock();tone(400,790,.2);drag=null
 choosingLift=true
 for(const p of docks)if(p)p.arrive=Math.min(p.arrive,clock-.21)
 dock.draw(0,clock)
 main.classList.add('lifting')
 $('liftPanel').hidden=false
 $('liftTargets').replaceChildren()
 docks.forEach((p,i)=>{
  if(!p?.n)return
  const choice=document.createElement('button')
  choice.style.left=(p.x-29)+'px'
  choice.setAttribute('aria-label','Move '+names[p.color]+' '+p.n+' from slot '+(i+1))
  choice.onclick=()=>liftShooter(i)
  $('liftTargets').append(choice)
 })
}
$('liftCancel').onclick=closeLift
function liftShooter(i){
 const p=docks[i]
 if(!choosingLift||!p?.n||!liftUses)return
 detach(p)
 releaseEmpty()
 docks[i]=null;liftUses--;still=0
 // Reuse the same model, keeping its remaining charge and assigned shots.
 upper=p
 p.liftStart=clock
 p.oldX=p.base.position.x+196
 p.oldZ=p.base.position.z
 p.oldY=p.base.position.y
 p.x=docks.length===6?46:71;p.next=clock+.34
 closeLift();updateBoosts()
 tone(360,1160,.26,.1)
 if($('vibration').checked)navigator.vibrate?.(15)
}
// Check the entire outside surface, including the back. A color that can
// be exposed by rotating the object should never trigger a retry.
function outOfSpace(){
 const free=docks.filter(p=>!p).length
 if(queues.some(q=>q.length&&ready(q[0])&&(q[0].link?.length||1)<=free))return false
 const loaded=new Set([...docks,upper].filter(p=>p?.n).map(p=>p.color))
 const [a,b,c]=shape.min,[x,y,z]=shape.max
 const stack=[[a-1,b-1,c-1]],seen=new Set()
 while(stack.length){
  const cell=stack.pop(),k=key(cell)
  if(seen.has(k))continue
  seen.add(k)
  const block=occupied.get(k)
  if(block){
   if(loaded.has(block.color))return false
   continue
  }
  const [i,j,h]=cell
  if(i>a-1)stack.push([i-1,j,h])
  if(i<x+1)stack.push([i+1,j,h])
  if(j>b-1)stack.push([i,j-1,h])
  if(j<y+1)stack.push([i,j+1,h])
  if(h>c-1)stack.push([i,j,h-1])
  if(h<z+1)stack.push([i,j,h+1])
 }
 return true
}
$('seeBoard').onclick=()=>{$('blocked').hidden=true}
$('tryAgain').onclick=init
function full(){
 $('slots').animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],180)
 tone(130,65,.15)
}
function seat(p,i,preset=false){
 const q=queues.find(q=>q.includes(p))
 q.splice(q.indexOf(p),1)
 p.el.remove()
 const x=196+(i-(docks.length-1)/2)*60
 docks[i]=Object.assign(p,{x,from:preset?x:p.left,top:preset?558:p.top-25,next:clock+.21,arrive:clock-(preset ? .25 : 0),angle:0})
 dock.add(p)
}
function detach(p){
 if(!p.link)return
 const rest=p.link.filter(q=>q!==p)
 for(const q of rest)q.link=rest.length>1?rest:null
 p.link=null
}
// Check only on active frames, after completed shots have freed their slots.
function autoSeat(){
 if(autoAt===null||clock<autoAt||finish)return
 const p=queues.map(q=>q[0]).find(member=>member&&ready(member))
 if(!p){autoAt=null;return}
 autoAt=clock+.105
 select(p,true)
}
function select(p,automatic=false){
 if(tutorial||sucking||choosingLift||shuffling||!$('settings').hidden||!$('unlock').hidden||finish)return
 if(!ready(p))return
 if(!automatic)unlock()
 const party=p.link||[p]
 if(party.length>docks.filter(v=>!v).length){full();return}
 started=true;still=0;$('hint').hidden=true;$('hand').toggleAttribute('hidden',true)
 tone(310,880,.13,.12)
 if(!automatic&&$('vibration').checked)navigator.vibrate?.(12)

 for(const member of party)seat(member,docks.indexOf(null))
 if(magnetic){if(!p.link)uses--;setMagnet(false);tone(1000,400,.22)}
 else {layout();updateBoosts()}
}
const board=$('board')
function setSuction(on){
 sucking=on
 drag=null
 main.classList.toggle('sucking',on)
 $('suction').hidden=!on
}
$('extra').onclick=()=>{
 if(sucking||magnetic||shuffling||choosingLift||finish||docks.length!==5)return
 unlock();tone(410,1080,.3)
 docks.push(null)
 $('slots').append(document.createElement('i'))
 for(const p of docks)if(p)p.x-=30
 if(upper)upper.x=46
 updateBoosts()
}
$('vacuum').onclick=()=>{
 if(!vacuumUses||finish||choosingLift||magnetic||shuffling)return
 unlock();setSuction(true)
}
$('stopVacuum').onclick=()=>setSuction(false)
function vacuumAt(e){
 const ray=new T.Raycaster()
 ray.setFromCamera({x:((e.clientX-ox)/scale-196)/196,y:1-(e.clientY-oy)/scale/290},camera)
 const hit=ray.intersectObjects(group.children,false)[0]
 if(!hit)return
 const color=blocks.find(b=>b.mesh===hit.object).color
 setSuction(false);vacuumUses--;started=true
 const debris=[]
 for(const b of blocks.slice())if(b.color===color){
  const point=project(b)
  if(debris.length<340)debris.push({...point,color,start:clock+Math.random()*.38})
  burst(b,point,true)
 }
 suctionFX=debris
 shots=shots.filter(o=>o.b.color!==color)
 for(const q of queues)for(const p of q.slice())if(p.color===color){
  detach(p);q.splice(q.indexOf(p),1);p.el.remove()
 }
 for(const p of [...docks,upper])if(p?.color===color){detach(p);p.n=0}
 releaseEmpty()
 layout();updateBoosts();tone(680,95,.67,.16)
}
function releaseEmpty(){
 for(const p of [...docks,upper]){
  if(!p||p.n||p.link?.some(q=>q.n))continue
  if(p===upper)upper=null
  else docks[docks.indexOf(p)]=null
  p.empty=clock
 }
}
board.onpointerdown=e=>{
 if(sucking){vacuumAt(e);return}
 if(choosingLift||finish||!$('settings').hidden||shuffling||magnetic||!$('unlock').hidden)return
 if(tutorial){
  tutorial=false;main.classList.remove('tutorial');$('hint').hidden=true;unlock()
 }
 if(e.isTrusted)board.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,id:e.pointerId};vx=vy=0
}
// Fit long models in the portrait viewport at any angle.
const orientation=new T.Matrix4()
function fitShape(){
 const m=orientation.makeRotationFromQuaternion(group.quaternion).elements
 let span=0
 for(const [x,y,z] of shape.hull){
  const w=x*m[0]+y*m[4]+z*m[8],depth=x*m[2]+y*m[6]+z*m[10]
  span=Math.max(span,Math.abs(w)+.079*depth)
 }
 group.scale.setScalar(Math.min(shape.unit,(193-Math.abs(group.position.x)*38.8)/span)/38.8)
}
function rotate(dx,dy){
 group.quaternion.premultiply(new Q().setFromEuler(new T.Euler(dy,dx,0)))
 if(shape.hull)fitShape()
}
board.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const dx=(e.clientX-drag.x)/scale*.009,dy=(e.clientY-drag.y)/scale*.009
 boss.drag(Math.hypot(dx,dy))
 rotate(dx,dy)
 if(Math.abs(dx)>.002)spin=Math.sign(dx)
 vx=T.MathUtils.clamp(dx*16,-2,2);vy=T.MathUtils.clamp(dy*16,-2,2);drag.time=performance.now();drag.x=e.clientX;drag.y=e.clientY
 still=0;if(started)$('hint').hidden=true
}
board.onlostpointercapture=()=>{
 if(!drag?.time||performance.now()-drag.time>80)vx=vy=0
 drag=null
}
$('gear').onclick=()=>{
 if(sucking||choosingLift||magnetic||shuffling||finish||!$('unlock').hidden)return
 unlock();$('settings').hidden=false;drag=null
 $('retry').hidden=$('goHome').hidden=nav.active()
 $('resume').textContent=nav.active()?'Back':'Continue'
 $('support').hidden=$('jump').hidden=true
 for(const button of $('levels').children)button.classList.toggle('current',+button.value===level)
}
$('levels').onclick=e=>{
 if(!e.target.value)return
 level=Number(e.target.value);save('level',level);init()
}
$('resume').onclick=()=>{$('settings').hidden=true}
$('retry').onclick=init
$('closeSettings').onclick=$('resume').onclick
$('supportBtn').onclick=()=>{$('support').hidden=false}
$('backSettings').onclick=()=>{$('support').hidden=true}
$('level').onclick=()=>{$('gear').click();$('jump').hidden=false}
$('jumpBtn').onclick=()=>nav.map()
$('backJump').onclick=()=>{$('jump').hidden=true}
$('reset').onclick=()=>{
 if(!confirm('Reset progress, collection and settings on this device?'))return
 awards.reset()
 for(const k of ['level','models','combo','frame',...recordKeys,...Object.values(lessons).map(l=>l[2]),'music','sound','vibration']){
  try{localStorage.removeItem('orbit_'+k)}catch{}
 }
 location.reload()
}
// Draw the jump behind the controls. The new board stays interactive throughout.
function jumpToOrbit(){
 $('warp')?.remove()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const layer=document.createElement('div')
 layer.id='warp'
 layer.setAttribute('aria-hidden','true')
 for(let i=0;i<56;i++){
  const ray=document.createElement('i')
  ray.style.transform='rotate('+i*137.508+'deg) translateX('+(24+i*37%110)+'px)'
  ray.style.width=12+i*17%58+'px'
  layer.append(ray)
 }
 main.append(layer)
 const flight=layer.animate([
  {transform:'scale(.32)',opacity:0},
  {transform:'scale(.91)',opacity:.86,offset:.32},
  {transform:'scale(2.8)',opacity:0}
 ],{duration:520,easing:'ease-out'})
 flight.onfinish=()=>layer.remove()
}
function nextLevel(){
 $('scan').hidden=true
 level=level===lastLevel?1:level+1;save('level',level)
 tone(520,1160,.32)
 init();jumpToOrbit()
}
window.onkeydown=e=>{
 if(gallery.active){if(e.key==='Escape')$('return').click();return}
 if(nav.key(e))return
 if(!$('blocked').hidden){if(e.key==='Escape')$('seeBoard').click();return}
 if(sucking){if(e.key==='Escape')setSuction(false);return}

 if(choosingLift){
  if(e.key==='Escape')closeLift()
  else if(/^[1-6]$/.test(e.key))liftShooter(+e.key-1)
  return
 }
 if(shuffling){if(e.key==='Escape')$('wandCancel').click();return}
 if(magnetic){if(e.key==='Escape')setMagnet(false);return}
 if(!$('unlock').hidden){if(e.key==='Enter')$('claim').click();return}

 if(e.key==='Escape')$('settings').hidden?$('gear').click():$('resume').click()
 if(!$('settings').hidden)return
 if(['1','2','3','4'].includes(e.key))queues[e.key-1]?.[0]?.el.click()
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')spin=e.key==='ArrowRight'?1:-1
 if(e.key.startsWith('Arrow'))boss.drag(.14)
 if(e.key.startsWith('Arrow'))rotate(({ArrowRight:.14,ArrowLeft:-.14})[e.key]||0,({ArrowUp:-.14,ArrowDown:.14})[e.key]||0)
}
function project(b){
 const p=b.pos.clone().multiplyScalar(group.scale.x).applyQuaternion(group.quaternion).add(group.position).project(camera)
 return {x:196+196*p.x,y:290-290*p.y,z:p.z}
}
// Test the visible face centers against occupied grid cells along the viewing ray.
function target(p){
 const eye=new V(-group.position.x,-group.position.y,64).divideScalar(group.scale.x).applyQuaternion(group.quaternion.clone().invert()).toArray()

 let best=null,score=Infinity
 for(const b of byColor.get(p.color)){
  if(!b.faces||b.busy)continue
  const s=project(b),rank=Math.hypot(s.x-p.x,s.y-(p===upper?490:540))+s.z*13000
  if(rank>=score)continue
  const dir=[eye[0]-b.pos.x,eye[1]-b.pos.y,eye[2]-b.pos.z]
  for(let a=0;a<3;a++){
   const face=2*a+(dir[a]<0?1:0)
   if(!(b.faces&(1<<face))||Math.abs(dir[a])<8/group.scale.x)continue
   const ray=dir.slice(),step=ray.map(Math.sign),cell=b.cell.slice()
   cell[a]+=step[a];ray[a]-=.5*step[a]
   const delta=ray.map(v=>1/Math.abs(v)),t=delta.map((v,i)=>i===a?v:v/2)
   while(cell.every((v,i)=>v>=shape.min[i]&&v<=shape.max[i])&&!occupied.has(key(cell))){
    const k=t.indexOf(Math.min(...t));cell[k]+=step[k];t[k]+=delta[k]
   }
   if(!occupied.has(key(cell))){best=b;score=rank;break}
  }
 }
 return best
}
function acquire(p,active){
 if(p.mode==='prism'&&p.relay){
  for(const donor of active){
   if(!donor?.n||donor.color===p.color||donor.arrive+.21>clock)continue
   const b=target({color:donor.color,x:p.x})
   if(b)return {b,source:donor}
  }
 }
 const b=target(p)
 if(b)return {b,source:p}
 if(p.mode==='prism'&&!p.relay){p.relay=true;return acquire(p,active)}
}
function launch(p,source,b){
 p.velocity=Math.min(18,p.velocity+13)
 const s=project(b)
 const raised=p===upper
 const origin=raised?510:565,reach=raised ? .72 : 1
 b.busy=true;p.aim=T.MathUtils.clamp(Math.atan2(s.x-p.x,origin-10-s.y),-.52,.52)
 p.next+=(level===1 ? .049 : .032)/pace.rate
 const start=clock,duration=Math.hypot(s.x-p.x,s.y-origin+20)/(1030*pace.travel)
 const extras=extraTargets(b,p.mode,source.n-1)
 for(const [j,{target,from,style}] of extras.entries()){
  target.busy=true
  shots.push({b:target,from,style,start:start+duration+(style==='arc'?j*.075:0),duration:style==='portal'?.16:.09})
 }
 shots.push({b,color:colors[source.color][0],x:p.x+Math.sin(p.aim)*40*reach,y:origin-28*reach*Math.cos(p.aim),start,duration})
 if(p.mode==='prism')p.relay=source===p
 source.n-=1+extras.length;source.number()
 if(ac&&ac.currentTime>=laserAt){laserAt=ac.currentTime+.045;tone(940,266,.068,.019)}
 if(!source.n){
  releaseEmpty();updateBoosts()
 }
}
function strip(b){
 b.kind=0
 b.mesh.setColorAt(b.index,new T.Color(0,0,0))
 b.mesh.instanceColor.needsUpdate=true
}
function burst(b,s,silent=false){
 if(!silent&&b.kind===ARMOR){
  strip(b);b.busy=false;still=0
  tone(1050,480,.08,.025)
  return
 }
 if(!silent)awards.hit(clock)
 spaceChecked=false
 occupied.delete(key(b.cell))
 exposeNeighbors(b)
 const last=b.same.pop()
 if(last!==b){
  last.index=b.index;b.same[b.index]=last
  b.mesh.setMatrixAt(b.index,new T.Matrix4().makeTranslation(last.pos))
  b.mesh.setColorAt(b.index,new T.Color(last.kind||0,0,0))
  b.mesh.instanceColor.needsUpdate=true
  b.mesh.instanceMatrix.needsUpdate=true
 }
 b.mesh.count--
 blocks.splice(blocks.indexOf(b),1)
 updateClearance()
 if(!blocks.length){
  const seconds=Math.max(1,Math.floor(elapsed))
  if(!records[level-1]||seconds<records[level-1]){
   records[level-1]=seconds
   save(recordKeys[level-1],seconds)
  }
  finish=clock+1.65;finalHit=s;gallery.collect(level);drag=null
  $('hint').hidden=true
 }
 if(silent&&!finish)return
 for(let j=0;j<(finish?54:level===1?12:6);j++){
  const a=Math.random()*6.28,v=40+Math.random()*208
  chips.push({x:s.x,y:s.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-96,r:(3+Math.random()*7)*Math.sqrt(group.scale.x),c:b.color,life:.35+Math.random()*.33,a})
 }
 fracture(b.color,!!finish)
 still=0
}
let noise,crackAt=0,laserAt=0
function fracture(color,last){
 if(!ac||!$('sound').checked||(!last&&ac.currentTime<crackAt))return
 const now=ac.currentTime
 crackAt=now+.04
 if(!noise){
  noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.23),ac.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),amp=ac.createGain()
 src.buffer=noise
 filter.type='bandpass';filter.frequency.value=last?850:2200+Math.random()*1500
 const dur=last?.21:.058
 amp.gain.setValueAtTime(last?.38:.135,now)
 amp.gain.exponentialRampToValueAtTime(.0001,now+dur)
 src.connect(filter).connect(amp).connect(ac.destination)
 src.start(now);src.stop(now+dur)
 const f=[659,784,988,1175,1318][color%5]*(.96+.08*Math.random())
 tone(last?196:226,last?43:89,last?.35:.075,last?.13:.04)
 tone(f,f*.84,last?.39:.1,.024)
 if(last)tone(f*1.5,f*1.5,.48,.025)
}
function glow(x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'white');g.addColorStop(.18,color);g.addColorStop(1,color+'00')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function trail(x,y,u,v,width,col){
 const g=ctx.createLinearGradient(x,y,u,v)
 g.addColorStop(0,col);g.addColorStop(1,'transparent')
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle=g;ctx.lineWidth=width;ctx.stroke()
}
function effects(dt){
 ctx.clearRect(0,0,392,850)
 suctionFX=suctionFX.filter(c=>{
  const t=Math.max(0,(clock-c.start)/.53)
  if(t>=1)return false
  const r=14-12*t
  ctx.fillStyle=colors[c.color][0]
  ctx.fillRect(c.x+(196-c.x)*t*t+Math.sin(7*t)*42,c.y+(745-c.y)*t*t,r,r)
  return true
 })
 shots=shots.filter(o=>{
  const s=project(o.b),t=(clock-o.start)/o.duration
  if(t<0)return true
  if(t>=1){
   if(o.b.kind===ICE&&t<1+.58/o.duration){
    glow(s.x,s.y,12,'#77eeff')
    return true
   }
   burst(o.b,s);return false
  }
  if(o.style){
   const a=project(o.from)
   ctx.save()
   ctx.strokeStyle=o.style==='portal'?'#e797ff':o.style==='arc'?'#97fcff':'#ffb046'
   ctx.lineWidth=2;ctx.globalAlpha=1-.6*t
   ctx.beginPath()
   if(o.style==='arc'){
    ctx.moveTo(a.x,a.y)
    for(let j=1;j<=6;j++)ctx.lineTo(a.x+(s.x-a.x)*j/6,a.y+(s.y-a.y)*j/6+(j===6?0:j%2?4:-4))
   }else{
    ctx.arc(a.x,a.y,5+t*22,0,Math.PI*2)
    if(o.style==='portal'){ctx.moveTo(s.x+24-t*18,s.y);ctx.arc(s.x,s.y,24-t*18,0,Math.PI*2)}
   }
   ctx.stroke();ctx.restore()
   return true
  }
  const dx=s.x-o.x,dy=s.y-o.y,x=o.x+t*dx,y=o.y+t*dy,k=Math.min(t,.095/o.duration)
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  trail(x,y,x-k*dx,y-k*dy,7,o.color+'88')
  trail(x,y,x-k*dx,y-k*dy,2.4,'#edffff')
  glow(x,y,12,o.color)
  if(t<.38)glow(o.x,o.y,15*(1-t),o.color)
  ctx.restore()
  return true
 })
 if(finalHit){
  const age=1.65-(finish-clock)
  if(age<.55){
   dt*=.22
   ctx.save();ctx.globalCompositeOperation='lighter'
   ctx.globalAlpha=1-age/.55
   glow(finalHit.x,finalHit.y,64+age*90,'#6beaff')
   ctx.strokeStyle='#cafaff';ctx.lineWidth=2;ctx.beginPath()
   ctx.arc(finalHit.x,finalHit.y,9+age*202,0,Math.PI*2);ctx.stroke();ctx.restore()
  }
 }
 chips=chips.filter(c=>{
  c.life-=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=690*dt;c.a+=dt*8
  const r=c.r*Math.min(1,c.life*3)
  if(r<=0)return false
  trail(c.x,c.y,c.x-c.vx*.09,c.y-c.vy*.09,r*.73,'#fff4')
  ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a)
  ctx.fillStyle=colors[c.c][2];ctx.fillRect(-r*.5,-r*.5,r,r)
  ctx.fillStyle=colors[c.c][0];ctx.fillRect(-r*.5,-r*.5,r*.82,r*.78);ctx.restore()
  return true
 })
}

let last=performance.now()
function loop(now){
 requestAnimationFrame(loop)
 const dt=Math.min(.065,(now-last)/1000);last=now
 if(gallery.active){gallery.draw(dt);return}
 if(nav.active()){nav.draw(dt);return}
 if(!$('blocked').hidden||tutorial||sucking||choosingLift||!$('settings').hidden||magnetic||shuffling||!$('unlock').hidden)return
 clock+=dt
 awards.tick(clock)
 autoSeat()
 if(!drag&&!finish){
  rotate(dt*(vx+spin*(level===1&&!started ? .32 : boss.speed())),vy*dt)
  vx*=Math.exp(-7*dt);vy*=Math.exp(-7*dt)
 }
 if(started&&!finish){
  elapsed+=dt;updateTimer()
  if(clock>nextNote){
   const f=[262,330,392,494,440,392,330,294][note++%8]
   tone(f,f,.53,.016,true);nextNote=clock+.37
  }
  const shield=boss.tick(clock,blocks.length/initialCount)
  const actives=upper?[...docks,upper]:docks
  actives.forEach(p=>{
   if(!p||shield||clock<p.next)return
   // Accumulate the fractional interval, so short intervals still work at 30/60 Hz.
   p.next=Math.max(p.next,clock-dt)
   while(p.n&&clock>=p.next){
    const hit=acquire(p,actives)
    if(!hit){p.next=clock+.07;p.aim=0;break}
    launch(p,hit.source,hit.b)
   }
  })
  if(shield)still=0
  else still+=dt
  if(!spaceChecked&&still>2.8&&!shots.length&&blocks.length){
   spaceChecked=true
   if(outOfSpace()){
    $('blocked').hidden=false;drag=null;tone(320,80,.31)
   }
  }
  $('hint').hidden=still<2.2||!docks.some(Boolean)||!!upper
  if(!$('hint').hidden)$('hint').textContent='Drag To Rotate'
 }
 dock.draw(dt,clock)
 effects(dt)
 if(started&&!finish)boss.refresh(blocks.length/initialCount)
 if(finish){
  boss.tick(clock,0)
  if(clock>=finish){nextLevel();return}
  if(finish-clock<=1.05){
   $('scan').hidden=false
   gallery.draw(dt,1-(finish-clock)/1.05)
   return
  }
 }
 renderer.render(scene,camera)
}
const collection=hangar({renderer,dock,gallery,read,save,refreshQueue(){
 for(const p of queues.flat())p.el.style.setProperty('--nova',dock.sprite(p.color))
 dock.draw(0,clock)
}})
const nav=navigation({
 collection,
 bestTime:n=>records[n-1]?'BEST  '+formatTime(records[n-1]):'',
 renderer,colors,gallery,awards,current:()=>level,inProgress:()=>started,
 sound:()=>{unlock();tone(390,720,.12,.036)},
 enter(n){
  if(n!==level||!started)jumpToOrbit()
  if(n!==level){level=n;save('level',level);init()}
  else renderer.render(scene,camera)
 }
})
init();nav.home();requestAnimationFrame(loop)
