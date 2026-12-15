import {bossFight} from './boss.js'
import {hangar, LASERS} from './hangar.js'
import {ICE, ARMOR, BLAST, PORTAL, decorate, loadout, extraTargets} from './anomalies.js'
import {medals} from './medals.js'
import {navigation} from './menu.js'
import {archive} from './archive.js'
import {createI18n} from './i18n.js'
import {createAudio} from './audio.js'
import {dailyConfig, todayKey, yesterdayKey, buildProceduralShape, decorateProcedural, BOSS_RUSH_LEVELS} from './modes.js'
import thumbs from './thumbs.json'
import {buildShape, batches, missions, lastLevel} from './shapes.js'
import {createDock} from './dock.js'
import * as T from "three"
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

const $=id=>document.getElementById(id), main=document.querySelector('main')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const read=(k,d)=>{try{return localStorage.getItem('orbit_'+k)??d}catch{return d}}
const save=(k,v)=>{try{localStorage.setItem('orbit_'+k,v)}catch{}}

const i18n = createI18n(read, save)

const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
renderer.setPixelRatio(2)
renderer.setSize(392,580)
$('board').append(renderer.domElement)
const scene=new T.Scene(), camera=new T.PerspectiveCamera(2*Math.atan(290/(38.8*64))*180/Math.PI,392/580,1,150)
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
const bananaYellow=['#fff344','#f8de06','#b58800']

// Settings persistence & audio engine
for(const id of ['music','sound','vibration','colorblind']){
 $(id).checked=read(id,id==='vibration'||id==='colorblind'?'0':'1')==='1'
}
const audio = createAudio(()=>$('music').checked, ()=>$('sound').checked)
const isColorblind = () => $('colorblind').checked

const dock=createDock($('dock'), colors, i18n, isColorblind)
const V=T.Vector3, Q=T.Quaternion
const group=new T.Group()
scene.add(group)
const geometry=new RoundedBoxGeometry(.998,.998,.998,1,.105)

const materials=[...colors,bananaYellow].map(([hi,mid,lo], idx)=>new T.ShaderMaterial({
 uniforms:{
  hi:{value:new T.Color(hi).convertLinearToSRGB()},
  mid:{value:new T.Color(mid).convertLinearToSRGB()},
  lo:{value:new T.Color(lo).convertLinearToSRGB()},
  uColorblind:{value:isColorblind()?1:0},
  uColorId:{value:idx},
  uHighlight:{value:0}
 },
 vertexShader:`
 varying vec3 p,n; varying float tag;
 void main(){
  tag=instanceColor.r; p=position; n=normalMatrix*normal;
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 uniform vec3 hi,mid,lo;
 uniform float uColorblind,uColorId,uHighlight;
 varying vec3 p,n; varying float tag;
 float glyph(vec2 uv, float id){
  float r=length(uv), ax=abs(uv.x), ay=abs(uv.y);
  if(id<.5) return step(r,.20);
  if(id<1.5) return step(ax+ay,.26);
  if(id<2.5) return step(uv.y,.18)*step(-.20,uv.y)*step(ax,.23*(.20-uv.y)/.40);
  if(id<3.5) return step(max(ax,ay),.22)*step(.11,max(ax,ay));
  if(id<4.5) return max(step(ax,.065)*step(ay,.25),step(ay,.065)*step(ax,.25))*step(ax+ay,.29);
  if(id<5.5) return max(step(ax,.07)*step(ay,.24),step(ay,.07)*step(ax,.24));
  if(id<6.5) return step(-.18,uv.y)*step(uv.y,.20)*step(ax,.23*(uv.y+.20)/.40);
  if(id<7.5) return max(step(length(uv-vec2(-.12,0.)),.10),step(length(uv-vec2(.12,0.)),.10));
  if(id<8.5) return step(r,.24)*step(.13,r);
  if(id<9.5) return step(abs(ax-ay),.065)*step(max(ax,ay),.22);
  if(id<10.5) return step(ay,.075)*step(ax,.25);
  if(id<11.5) return step(ax,.075)*step(ay,.25);
  if(id<12.5) return step(r,.22)*step(0.,uv.x);
  if(id<13.5) return max(step(length(uv-vec2(-.13,.13)),.09),step(length(uv-vec2(.13,-.13)),.09));
  if(id<14.5) return step(abs(ay-.13),.055)*step(ax,.23);
  return step(abs(uv.y+.04-ax*.9),.065)*step(ax,.23);
 }
 void main(){
  vec3 N=normalize(n);
  vec3 a=abs(p);
  float edge=max(min(a.x,a.y),max(min(a.y,a.z),min(a.x,a.z)));
  float l=clamp(dot(N,vec3(-.08,.37,.91)),0.,1.);
  float glow=1.-smoothstep(.27,.54,edge);
  vec3 c=mix(lo,mid,l);
  c=mix(c,hi,glow*(.25+.60*l)*pow(max(0.,N.z),1.25)+.07*l);
  float rim=smoothstep(.32,.45,edge)*(1.-smoothstep(.45,.50,edge));
  float shine=pow(max(0.,dot(N,normalize(vec3(-.48,.28,1.)))),8.);
  c+=vec3(.38,.42,.47)*rim*shine;
  c*=.90+.10*smoothstep(0.,.065,.5-edge);
  c+=.065*glow*l;
  c*=.85+.15*max(0.,N.z);
  vec2 uv=a.x>a.y&&a.x>a.z?p.yz:a.y>a.z?p.xz:p.xy;
  if(tag>.5){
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
  }else if(uColorblind>.5){
   float g=glyph(uv,uColorId);
   float outl=max(max(glyph(uv+vec2(.045,0.),uColorId),glyph(uv-vec2(.045,0.),uColorId)),max(glyph(uv+vec2(0.,.045),uColorId),glyph(uv-vec2(0.,.045),uColorId)));
   if(outl>.5&&g<.5)c=mix(c,vec3(.04,.07,.14),.82);
   if(g>.5)c=mix(c,vec3(.98,.99,1.),.92);
  }
  if(uHighlight>.01){
   c=mix(c,vec3(.82,.98,1.),uHighlight*(.28+.48*smoothstep(.24,.48,edge)));
  }
  gl_FragColor=vec4(c,1.);
 }`
}))

let clock=0, shake=0, hoverColor=-1, zoomZ=64, targetZoomZ=64
let level=+read('level',1)
if(!Number.isInteger(level)||level<1||level>lastLevel)level=1
let gameMode={type:'campaign'}
let blocks,queues,docks,shots,chips,burstRings=[],started,drag,vx,vy,finish,finalHit,still
let shape,byColor,occupied,spin,magnetic,uses,wands,shuffling,completed,autoAt,pace
let suctionFX=[],spaceChecked=false,usedBooster=false
let liftUses,choosingLift,upper,vacuumUses,sucking
let initialCount,elapsed,lastSecond,levelNoBoost=true

for(let n=$('levels').children.length+1;n<=lastLevel;n++){
 const btn=document.createElement('button')
 btn.value=n;btn.textContent=n;$('levels').append(btn)
}

const recordKeys=Array.from({length:lastLevel},(_,i)=>'bestTime'+(i+1))
const records=recordKeys.map(key=>Number(read(key,0)))
const starKeys=Array.from({length:lastLevel},(_,i)=>'stars'+(i+1))
const starRecords=starKeys.map(key=>Number(read(key,0)))
const puristSet=new Set()
try{for(const n of JSON.parse(read('purist','[]')))if(Number.isInteger(n))puristSet.add(n)}catch{}

function formatTime(seconds){
 const s=Math.max(0,Math.floor(seconds))
 return [Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
}

const stats = {
 starsFor: n => starRecords[n-1] || 0,
 totalStars: () => starRecords.reduce((a,b)=>a+b,0),
 bestFormatted: n => records[n-1] ? formatTime(records[n-1]) : '',
 puristCount: () => puristSet.size,
 dailyCount: () => Number(read('dailyCount', 0)) || 0
}

function addShake(amount){
 if(!reducedMotion.matches) shake = Math.min(9, shake + amount)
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

const gallery=archive(renderer,camera,geometry,materials,read,save,i18n,stats, n => {
 main.classList.remove('archiving')
 nav.play(n, {type:'campaign'})
})

const boss=bossFight(main, audio.tone, i18n, {
 onPhaseAbility(rank){
  addShake(4.5)
  burstRings.push({x:196, y:270, r:16, maxR:175, color:rank===4?'#ff6ea8':rank===3?'#54f4ff':rank===2?'#88f4ff':'#c47aff', life:.55, maxLife:.55})
  if(rank === 1 || rank === 4){
   spin = -spin
  }
  if(rank === 2 || rank === 4){
   // Ammo-neutral cryo flare: frost up to 6/8 exposed plain cubes
   const exposed = blocks.filter(b => b.faces && !b.kind && !b.busy)
   const limit = rank === 4 ? 8 : 6
   for(let i = 0; i < Math.min(limit, exposed.length); i++){
    const b = exposed[(i * 7 + rank * 3) % exposed.length]
    if(b.kind) continue
    b.kind = ICE
    b.mesh.setColorAt(b.index, new T.Color(ICE, 0, 0))
    b.mesh.instanceColor.needsUpdate = true
   }
  }
  if(rank === 3){
   // EMP Surge: temporarily lock 1 active turret until shield breaks or 2.2s elapses
   const victim = docks.find(p => p && p.n > 0 && !p.emp)
   if(victim){
    victim.emp = true
    victim.empUntil = clock + 2.2
    victim.number()
    audio.empLock()
   }
  }
 },
 onShieldBreak(rank, dragged){
  addShake(dragged ? 6 : 3)
  burstRings.push({x:196, y:270, r:30, maxR:190, color:'#6ef8ff', life:.42, maxLife:.42})
  for(const p of [...docks, upper]){
   if(p?.emp){ p.emp = false; p.empUntil = 0; p.number() }
  }
 }
})

const awards=medals(read, save, gallery, i18n, stats, () => {
 audio.unlockChime()
 $('badges')?.classList.add('notify')
})

$('library').onclick=()=>{
 if(finish||magnetic||sucking||shuffling||choosingLift||!$('settings').hidden)return
 drag=null;main.classList.add('archiving');gallery.open()
}
$('return').onclick=()=>{
 main.classList.remove('archiving');gallery.close();renderer.render(scene,camera)
}

const NORMAL={rate:1,travel:1}, FULL={rate:1.45,travel:1.3}, FINISHER={rate:2.25,travel:1.8}
const key=([x,y,z])=>(x+32)*4096+(y+32)*64+z+32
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

function setHoverColor(c){
 hoverColor = c
}

function updateColorblindVisuals(){
 const on = isColorblind()
 for(const m of materials) m.uniforms.uColorblind.value = on ? 1 : 0
 dock.refreshNumbers()
 for(const p of (queues ? queues.flat() : [])){
  const badge = p.el.querySelector('.cbSym')
  if(badge) badge.textContent = on ? i18n.symbol(p.color) : ''
 }
 main.classList.toggle('colorblind', on)
}

for(const id of ['music','sound','vibration','colorblind']){
 $(id).onchange=()=>{
  save(id,+$(id).checked)
  audio.unlock()
  audio.tone(440,650,.1)
  if(id==='colorblind') updateColorblindVisuals()
 }
}

if($('langSelect')){
 $('langSelect').value = i18n.lang
 $('langSelect').onchange = e => {
  i18n.setLang(e.target.value)
  refreshLocalizedGameplay()
 }
}

function refreshLocalizedGameplay(){
 if($('level')){
  if(gameMode.type==='daily') $('level').textContent = i18n.t('dailyHud')
  else if(gameMode.type==='rush') $('level').textContent = i18n.t('bossRushHud',{n:(gameMode.index||0)+1})
  else if(gameMode.type==='endless') $('level').textContent = i18n.t('waveLabel',{n:gameMode.wave||1})
  else $('level').textContent = i18n.t('levelLabel',{n:level})
 }
 if(gameMode.type==='daily' && gameMode.config){
  $('mission').textContent = gameMode.config.name + ' · ' + i18n.t('mod_' + gameMode.config.modifier)
 } else if(gameMode.type==='endless'){
  $('mission').textContent = i18n.t('endlessTitle') + ' #' + gameMode.wave
 } else {
  $('mission').textContent = missions[level]
 }
 if(!$('hint').hidden && !started){
  $('hint').textContent = (gameMode.type==='campaign' ? i18n.tip(level) : '') || i18n.t('selectNova')
 }
 if(blocks && initialCount) boss.refresh(blocks.length / initialCount)
 nav?.refreshLang()
 gallery?.refreshLang()
}

function init(modeSpec = null){
 if(modeSpec) gameMode = modeSpec
 const isCampaign = gameMode.type === 'campaign'
 const isDaily = gameMode.type === 'daily'
 const isRush = gameMode.type === 'rush'
 const isEndless = gameMode.type === 'endless'

 if(isDaily && !gameMode.config) gameMode.config = dailyConfig(todayKey())
 if(isRush){
  gameMode.index ??= 0
  gameMode.totalTime ??= 0
  level = BOSS_RUSH_LEVELS[gameMode.index]
 }
 if(isEndless) gameMode.wave ??= 1

 const speedMult = isDaily && gameMode.config.modifier === 'hyper_spin' ? 1.7 : isEndless ? 1 + Math.min(.75, (gameMode.wave - 1) * .08) : 1
 const effectiveLevel = isCampaign || isRush ? level : isDaily ? 25 : Math.min(40, 10 + gameMode.wave * 3)
 boss.start(isCampaign || isRush ? level : 1, speedMult)
 main.classList.toggle('neonSector', isEndless ? gameMode.wave % 2 === 0 : isDaily ? true : level > 20)
 main.classList.remove('eclipse', 'overdrive', 'hyperdrive')
 awards.reset(true)
 audio.resetMusic(clock)

 for(const mesh of group.children)mesh.dispose()
 group.clear();dock.clear()
 hoverColor = -1
 zoomZ = targetZoomZ = 64
 camera.position.z = 64
 camera.updateMatrixWorld()

 if(isDaily){
  shape = buildProceduralShape(gameMode.config.seed, 2)
 } else if(isEndless){
  const depth = Math.min(4, 1 + Math.floor((gameMode.wave - 1) / 2))
  shape = buildProceduralShape(gameMode.wave * 7919 + 1337, depth)
 } else {
  shape = buildShape(level)
 }
 blocks = shape.blocks
 initialCount=blocks.length;elapsed=0;lastSecond=-1;usedBooster=false;levelNoBoost=true
 updateClearance();updateTimer()
 occupied=new Map(blocks.map(b=>[key(b.cell),b]))
 for(const b of blocks){
  const id=key(b.cell)
  b.faces=offsets.reduce((mask,offset,i)=>occupied.has(id+offset)?mask:mask|(1<<i),0)
 }
 if(isDaily) decorateProcedural(gameMode.config.seed, blocks, gameMode.config.modifier, 2)
 else if(isEndless) decorateProcedural(gameMode.wave * 7919 + 1337, blocks, null, gameMode.wave)
 else decorate(level, blocks)

 completed=shuffling=choosingLift=false;autoAt=null
 spaceChecked=false;$('blocked').hidden=true
 if($('victory'))$('victory').hidden=true
 suctionFX=[];burstRings=[];upper=null
 const noBoost = isDaily && gameMode.config.modifier === 'no_boost'
 const baseSlots = isDaily && gameMode.config.modifier === 'four_slots' ? 4 : 5
 const boostUnlockLevel = isCampaign ? level : 40
 liftUses = !noBoost && boostUnlockLevel >= 12 ? 1 : 0
 $('liftPanel').hidden=true;main.classList.remove('lifting')
 $('liftLock').hidden=noBoost || boostUnlockLevel>=12;$('lift').hidden=noBoost || boostUnlockLevel<12
 group.position.y=-.92
 spin=-1;group.rotation.set(shape.pitch,shape.yaw,shape.roll,shape.roll?'ZXY':'XYZ')
 group.position.x=0
 group.scale.setScalar(shape.unit/38.8)
 $('slots').innerHTML='<i></i>'.repeat(baseSlots)
 $('dockLinks').replaceChildren()
 setSuction(false)
 main.classList.toggle('hard', isCampaign && level===19)
 docks=Array(baseSlots).fill(null);shots=[];chips=[];finalHit=null
 started=false;drag=null;vx=vy=finish=still=0
 $('queue').replaceChildren()

 const tipText = isCampaign ? i18n.tip(level) : (isDaily ? i18n.t('mod_' + gameMode.config.modifier) : '')
 $('hint').hidden=(isCampaign && level!==1 && !tipText) || (!isCampaign && !tipText)
 $('hand').toggleAttribute('hidden', !(isCampaign && level===1))
 $('hint').textContent=tipText || i18n.t('selectNova')
 if(isDaily) $('level').textContent = i18n.t('dailyHud')
 else if(isRush) $('level').textContent = i18n.t('bossRushHud', {n: gameMode.index + 1})
 else if(isEndless) $('level').textContent = i18n.t('waveLabel', {n: gameMode.wave})
 else $('level').textContent = i18n.t('levelLabel', {n: level})

 $('settings').hidden=$('support').hidden=$('jump').hidden=true
 if($('savePanel'))$('savePanel').hidden=true
 const journey=$('journey')
 journey.hidden=!isCampaign
 if(isCampaign){
  journey.replaceChildren()
  const start=Math.max(1,Math.min(level-2,lastLevel-4))
  for(let n=start;n<start+5;n++){
   const icon=new Image()
   icon.src=thumbs[n-1]
   icon.alt='Level '+n
   if(n===level)icon.setAttribute('aria-current','step')
   journey.append(icon)
  }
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
 if(!isCampaign || [2,3,4,5,7,9,10,11,14,16,17,18,19].includes(level)){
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
 queues=loadout(effectiveLevel,blocks,batches(effectiveLevel,blocks)).map(q=>q.map(args=>makePiece(...args)))
 configureQueues()

 uses = !noBoost && boostUnlockLevel >= 6 ? 1 : 0
 wands = !noBoost && boostUnlockLevel >= 9 ? 1 : 0
 vacuumUses = !noBoost && boostUnlockLevel >= 15 ? 1 : 0
 $('magnet').hidden=noBoost || boostUnlockLevel<6;$('magnetLock').hidden=noBoost || boostUnlockLevel>=6
 $('boost').hidden=noBoost
 for(const [id,n] of [['wand',9],['vacuum',15],['extra',18]]){
  $(id+'Lock').hidden=noBoost || boostUnlockLevel>=n;$(id).hidden=noBoost || boostUnlockLevel<n
 }
 if($('unlock'))$('unlock').hidden=true
 if(isDaily) $('mission').textContent = gameMode.config.name + ' · ' + i18n.t('mod_' + gameMode.config.modifier)
 else if(isEndless) $('mission').textContent = i18n.t('endlessTitle') + ' #' + gameMode.wave
 else $('mission').textContent = missions[level]

 updateColorblindVisuals()
 setMagnet(false)
 dock.draw(0,clock)
 ctx.clearRect(0,0,392,850)
 renderer.render(scene,camera)
}

function makePiece(color,n,mode){
 const el=document.createElement('button')
 el.className='piece'
 el.style.setProperty('--nova',dock.sprite(color))
 el.innerHTML='<span>'+n+'</span><em class="cbSym">'+(isColorblind()?i18n.symbol(color):'')+'</em>'
 el.setAttribute('aria-label',i18n.colorName(color)+' '+n)
 colors[color].forEach((v,i)=>el.style.setProperty(['--hi','--mid','--lo'][i],v))
 $('queue').append(el)
 if(mode)el.dataset.mode=mode
 const p={color,n,el,mode}
 el.onclick=()=>select(p)
 el.onpointerenter=()=>{if(!(p.secret&&p.row>0&&!magnetic))setHoverColor(p.color)}
 el.onpointerleave=()=>{if(hoverColor===p.color)setHoverColor(-1)}
 el.onfocus=()=>{if(!(p.secret&&p.row>0&&!magnetic))setHoverColor(p.color)}
 el.onblur=()=>{if(hoverColor===p.color)setHoverColor(-1)}
 return p
}

function configureQueues(){
 const isCampaign = gameMode.type === 'campaign'
 const links={
  13:[[[0,0],[1,0]],[[0,1],[1,1]]],
  14:[[[1,1],[2,1]],[[0,2],[1,2]]],
  16:[[[0,1],[1,2]]],
  19:[[[0,0],[1,0],[2,0],[3,0]],[[1,1],[2,2],[3,1]]],
  20:[[[0,0],[1,0],[2,0]]]
 }
 if(isCampaign && level>=24)links[level]=level<32?[[[0,0],[1,0]]]:[[[0,0],[1,0]],[[2,1],[3,1]]]
 if(isCampaign){
  for(const coords of links[level]||[]){
   if(coords.every(([j,i])=>queues[j]?.[i])){
    const link=coords.map(([j,i])=>queues[j][i])
    for(const p of link)p.link=link
   }
  }
 }
 queues.forEach((q,j)=>q.forEach((p,i)=>{
  if(isCampaign){
   p.secret=i>0&&((level>20&&i<=1+Math.floor((level-21)/7)&&(i+j)%3!==0)||(level===8&&i<=2)||(level===9&&i===2&&j!==1)||
    (level===10&&i===2&&j===3)||(level===11&&i===1)||
    (level===18&&(i===1||i===2&&(j===0||j===3))))
  } else if(gameMode.type==='endless' && gameMode.wave>=3){
   p.secret=i>0&&i<=1&&(i+j)%3!==0
  } else {
   p.secret=false
  }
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

function ready(p){
 const front=member=>queues.some(q=>q[0]===member)
 if(p.link)return p.link.every(front)
 return magnetic?queues.some(q=>q.includes(p)):front(p)
}

function layout(){
 $('queue').querySelectorAll('.joint').forEach(el=>el.remove())
 const rows=Math.max(1,...queues.map(q=>q.length))
 const choosing=magnetic||shuffling
 const step=magnetic?Math.min(53,246/rows):50
 queues.forEach((q,j)=>q.forEach((p,i)=>{
  const {el}=p
  const hidden=p.secret&&i>0&&!magnetic
  el.classList.toggle('mystery',hidden)
  el.setAttribute('aria-label',hidden?'Hidden shooter':(p.mode?p.mode+' ':'')+i18n.colorName(p.color)+' '+p.n)
  el.style.left=(174+(j-(queues.length-1)/2)*64)+'px'
  el.style.top=((choosing?588:624)+i*step)+'px'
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
 const maxSlots = gameMode.type === 'daily' && gameMode.config?.modifier === 'four_slots' ? 4 : 6
 $('vacuum').disabled=!vacuumUses||!!finish
 $('vacuumCount').textContent=vacuumUses
 $('extra').disabled=docks.length>=maxSlots||!!finish
 $('extraCount').textContent=docks.length>=maxSlots?0:1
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

$('magnet').onclick=()=>{
 if(choosingLift||!uses||finish||shuffling||!$('settings').hidden)return
 if(!docks.includes(null)){full();return}
 audio.unlock();audio.tone(320,900,.25);drag=null;setMagnet(true)
}
$('cancel').onclick=()=>setMagnet(false)
$('wand').onclick=()=>{
 if(choosingLift||finish||magnetic||!wands||!$('settings').hidden)return
 audio.unlock();audio.tone(430,980,.22);drag=null;shuffling=true;setMagnet(false)
}
$('wandCancel').onclick=()=>{shuffling=false;setMagnet(false)}
$('shuffle').onclick=()=>{
 if(!shuffling||!wands)return
 usedBooster=true;levelNoBoost=false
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
 audio.tone(280,1340,.4,.08)
}

function closeLift(){
 choosingLift=false
 main.classList.remove('lifting')
 $('liftPanel').hidden=true
 $('liftTargets').replaceChildren()
}
$('lift').onclick=()=>{
 if(choosingLift||!liftUses||!docks.some(Boolean)||magnetic||shuffling||finish||!$('settings').hidden)return
 audio.unlock();audio.tone(400,790,.2);drag=null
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
  choice.setAttribute('aria-label','Move '+i18n.colorName(p.color)+' '+p.n+' from slot '+(i+1))
  choice.onclick=()=>liftShooter(i)
  $('liftTargets').append(choice)
 })
}
$('liftCancel').onclick=closeLift
function liftShooter(i){
 const p=docks[i]
 if(!choosingLift||!p?.n||!liftUses)return
 usedBooster=true;levelNoBoost=false
 detach(p)
 releaseEmpty()
 docks[i]=null;liftUses--;still=0
 upper=p
 p.liftStart=clock
 p.oldX=p.base.position.x+196
 p.oldZ=p.base.position.z
 p.oldY=p.base.position.y
 p.x=docks.length===6?46:71;p.next=clock+.34
 closeLift();updateBoosts()
 audio.tone(360,1160,.26,.1)
 if($('vibration').checked)navigator.vibrate?.(15)
}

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
$('tryAgain').onclick=()=>init()

function full(){
 $('slots').animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],180)
 audio.tone(130,65,.15)
}
function seat(p,i,preset=false){
 const q=queues.find(q=>q.includes(p))
 q.splice(q.indexOf(p),1)
 p.el.remove()
 if(hoverColor===p.color) hoverColor=-1
 const x=196+(i-(docks.length-1)/2)*60
 docks[i]=Object.assign(p,{x,from:preset?x:p.left,top:preset?558:p.top-25,next:clock+.21,arrive:clock-(preset ? .25 : 0),angle:0,emp:false,empUntil:0})
 dock.add(p)
}
function detach(p){
 if(!p.link)return
 const rest=p.link.filter(q=>q!==p)
 for(const q of rest)q.link=rest.length>1?rest:null
 p.link=null
}
function autoSeat(){
 if(autoAt===null||clock<autoAt||finish)return
 const p=queues.map(q=>q[0]).find(member=>member&&ready(member))
 if(!p){autoAt=null;return}
 autoAt=clock+.105
 select(p,true)
}
function select(p,automatic=false){
 if(sucking||choosingLift||shuffling||!$('settings').hidden||finish)return
 if(!ready(p))return
 if(!automatic)audio.unlock()
 const party=p.link||[p]
 if(party.length>docks.filter(v=>!v).length){full();return}
 started=true;still=0;$('hint').hidden=true;$('hand').toggleAttribute('hidden',true)
 audio.tone(310,880,.13,.12)
 if(!automatic&&$('vibration').checked)navigator.vibrate?.(12)

 for(const member of party)seat(member,docks.indexOf(null))
 if(magnetic){
  usedBooster=true;levelNoBoost=false
  if(!p.link)uses--;setMagnet(false);audio.tone(1000,400,.22)
 } else {layout();updateBoosts()}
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
 usedBooster=true;levelNoBoost=false
 audio.unlock();audio.tone(410,1080,.3)
 docks.push(null)
 $('slots').append(document.createElement('i'))
 for(const p of docks)if(p)p.x-=30
 if(upper)upper.x=46
 updateBoosts()
}
$('vacuum').onclick=()=>{
 if(!vacuumUses||finish||choosingLift||magnetic||shuffling)return
 audio.unlock();setSuction(true)
}
$('stopVacuum').onclick=()=>setSuction(false)
function vacuumAt(e){
 const ray=new T.Raycaster()
 ray.setFromCamera({x:((e.clientX-ox)/scale-196)/196,y:1-(e.clientY-oy)/scale/290},camera)
 const hit=ray.intersectObjects(group.children,false)[0]
 if(!hit)return
 const color=blocks.find(b=>b.mesh===hit.object).color
 setSuction(false);vacuumUses--;usedBooster=true;levelNoBoost=false;started=true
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
 layout();updateBoosts();audio.tone(680,95,.67,.16)
}
function releaseEmpty(){
 for(const p of [...docks,upper]){
  if(!p||p.n||p.link?.some(q=>q.n))continue
  if(p===upper)upper=null
  else docks[docks.indexOf(p)]=null
  p.empty=clock
 }
}

// Multi-touch pinch-to-zoom, wheel zoom, and double-tap/R reset view
const pointers = new Map()
let pinchDist = 0, lastTap = 0

function resetView(){
 targetZoomZ = 64
 vx = vy = 0
 group.rotation.set(shape.pitch, shape.yaw, shape.roll, shape.roll ? 'ZXY' : 'XYZ')
 if(shape.hull) fitShape()
}

board.onwheel = e => {
 if(sucking||choosingLift||finish||!$('settings').hidden||shuffling||magnetic) return
 e.preventDefault()
 targetZoomZ = T.MathUtils.clamp(targetZoomZ + Math.sign(e.deltaY) * 4.5, 42, 82)
}

board.ondblclick = () => {
 if(!sucking&&!choosingLift&&!finish&&$('settings').hidden&&!shuffling&&!magnetic) resetView()
}

board.onpointerdown=e=>{
 if(sucking){vacuumAt(e);return}
 if(choosingLift||finish||!$('settings').hidden||shuffling||magnetic)return
 pointers.set(e.pointerId, {x: e.clientX, y: e.clientY})
 if(pointers.size === 2){
  const [a, b] = [...pointers.values()]
  pinchDist = Math.hypot(a.x - b.x, a.y - b.y)
  drag = null
  return
 }
 const now = performance.now()
 if(e.pointerType === 'touch' && now - lastTap < 280){
  resetView(); lastTap = 0; return
 }
 lastTap = now
 if(e.isTrusted)board.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,id:e.pointerId};vx=vy=0
}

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
 if(pointers.has(e.pointerId)) pointers.set(e.pointerId, {x: e.clientX, y: e.clientY})
 if(pointers.size === 2){
  const [a, b] = [...pointers.values()]
  const d = Math.hypot(a.x - b.x, a.y - b.y)
  if(pinchDist > 0){
   targetZoomZ = T.MathUtils.clamp(targetZoomZ - (d - pinchDist) * .12, 42, 82)
  }
  pinchDist = d
  return
 }
 if(drag?.id!==e.pointerId)return
 const dx=(e.clientX-drag.x)/scale*.009,dy=(e.clientY-drag.y)/scale*.009
 boss.drag(Math.hypot(dx,dy), awards.overdrive)
 rotate(dx,dy)
 if(Math.abs(dx)>.002)spin=Math.sign(dx)
 vx=T.MathUtils.clamp(dx*16,-2,2);vy=T.MathUtils.clamp(dy*16,-2,2);drag.time=performance.now();drag.x=e.clientX;drag.y=e.clientY
 still=0;if(started)$('hint').hidden=true
}
const endPointer = e => {
 pointers.delete(e.pointerId)
 if(pointers.size < 2) pinchDist = 0
 if(drag?.id === e.pointerId){
  if(!drag?.time||performance.now()-drag.time>80)vx=vy=0
  drag=null
 }
}
board.onpointerup = endPointer
board.onpointercancel = endPointer
board.onlostpointercapture = endPointer

// Settings, Save Export/Import & Reset
$('gear').onclick=()=>{
 if(sucking||choosingLift||magnetic||shuffling||finish)return
 audio.unlock();$('settings').hidden=false;drag=null
 $('retry').hidden=$('goHome').hidden=nav.active()
 $('resume').textContent=nav.active()?i18n.t('back'):i18n.t('btnContinue')
 $('support').hidden=$('jump').hidden=true
 if($('savePanel'))$('savePanel').hidden=true
 for(const button of $('levels').children)button.classList.toggle('current',+button.value===level)
}
$('levels').onclick=e=>{
 if(!e.target.value)return
 level=Number(e.target.value);save('level',level);init({type:'campaign'})
}
$('resume').onclick=()=>{$('settings').hidden=true}
$('retry').onclick=()=>init()
$('closeSettings').onclick=$('resume').onclick
$('supportBtn').onclick=()=>{$('support').hidden=false}
$('backSettings').onclick=()=>{$('support').hidden=true}
$('level').onclick=()=>{$('gear').click();$('jump').hidden=false}
$('jumpBtn').onclick=()=>nav.map()
$('backJump').onclick=()=>{$('jump').hidden=true}

// Save Transfer (Export / Import)
if($('saveBtn')){
 $('saveBtn').onclick=()=>{
  $('savePanel').hidden=false
  $('saveStatus').textContent=''
  const dump={}
  try{
   for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i)
    if(k?.startsWith('orbit_')) dump[k]=localStorage.getItem(k)
   }
  }catch{}
  $('saveCode').value = btoa(unescape(encodeURIComponent(JSON.stringify(dump))))
 }
 $('backSave').onclick=()=>{$('savePanel').hidden=true}
 $('copySave').onclick=async()=>{
  try{
   await navigator.clipboard?.writeText($('saveCode').value)
   $('saveStatus').textContent = i18n.t('copied')
  }catch{
   $('saveCode').select()
   $('saveStatus').textContent = i18n.t('copied')
  }
 }
 $('applySave').onclick=()=>{
  try{
   const raw = decodeURIComponent(escape(atob($('saveCode').value.trim())))
   const obj = JSON.parse(raw)
   if(!obj || typeof obj !== 'object') throw Error('bad')
   const entries = Object.entries(obj).filter(([k])=>k.startsWith('orbit_'))
   if(!entries.length) throw Error('empty')
   for(const [k,v] of entries) localStorage.setItem(k, String(v))
   $('saveStatus').textContent = i18n.t('imported')
   setTimeout(()=>location.reload(), 450)
  }catch{
   $('saveStatus').textContent = i18n.t('invalidCode')
  }
 }
}

$('reset').onclick=()=>{
 if(!confirm(i18n.t('resetConfirm')))return
 awards.reset(true)
 try{
  const toRemove=[]
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i)
   if(k?.startsWith('orbit_')) toRemove.push(k)
  }
  for(const k of toRemove) localStorage.removeItem(k)
 }catch{}
 location.reload()
}

// Victory modal controls
if($('victoryContinue')) $('victoryContinue').onclick = () => { $('victory').hidden = true }
if($('victoryEndless')) $('victoryEndless').onclick = () => { $('victory').hidden = true; init({type:'endless', wave:1}); jumpToOrbit() }
if($('victoryRush')) $('victoryRush').onclick = () => { $('victory').hidden = true; init({type:'rush', index:0, totalTime:0}); jumpToOrbit() }

function jumpToOrbit(){
 $('warp')?.remove()
 if(reducedMotion.matches)return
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
 const flightAnim=layer.animate([
  {transform:'scale(.32)',opacity:0},
  {transform:'scale(.91)',opacity:.86,offset:.32},
  {transform:'scale(2.8)',opacity:0}
 ],{duration:520,easing:'ease-out'})
 flightAnim.onfinish=()=>layer.remove()
}

function nextLevel(){
 $('scan').hidden=true
 if(gameMode.type === 'daily'){
  const today = todayKey()
  if(read('dailyLast','') !== today){
   const prev = read('dailyLast','')
   const streak = prev === yesterdayKey() ? (Number(read('dailyStreak',0))||0) + 1 : 1
   save('dailyLast', today)
   save('dailyStreak', streak)
   save('dailyCount', (Number(read('dailyCount',0))||0) + 1)
  }
  awards.checkUnlocks(true)
  audio.victoryFanfare()
  nav.home()
  return
 }
 if(gameMode.type === 'rush'){
  gameMode.totalTime += Math.max(1, Math.floor(elapsed))
  if(gameMode.index < BOSS_RUSH_LEVELS.length - 1){
   gameMode.index++
   audio.tone(520,1160,.32)
   init(gameMode); jumpToOrbit()
  } else {
   const prevBest = Number(read('bossRushBest', 0))
   if(!prevBest || gameMode.totalTime < prevBest) save('bossRushBest', gameMode.totalTime)
   audio.victoryFanfare()
   gameMode = {type:'campaign'}
   level = Number(read('level', 1)) || 1
   nav.home()
  }
  return
 }
 if(gameMode.type === 'endless'){
  const prevBest = Number(read('endlessBest', 0))
  if(gameMode.wave > prevBest) save('endlessBest', gameMode.wave)
  gameMode.wave++
  audio.tone(520,1160,.32)
  init(gameMode); jumpToOrbit()
  return
 }

 const justFinished40 = level === lastLevel
 level = justFinished40 ? 1 : level + 1
 save('level', level)
 audio.tone(520,1160,.32)
 init({type:'campaign'}); jumpToOrbit()
 if(justFinished40 && $('victory')){
  audio.victoryFanfare()
  $('victoryStats').textContent = i18n.t('victoryStats', {
   archive: gallery.count(),
   stars: stats.totalStars(),
   combo: awards.best
  })
  $('victory').hidden = false
 }
}

window.onkeydown=e=>{
 if(gallery.active){if(e.key==='Escape')$('return').click();return}
 if($('victory') && !$('victory').hidden){if(e.key==='Escape')$('victory').hidden=true;return}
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

 if(e.key==='Escape')$('settings').hidden?$('gear').click():$('resume').click()
 if(!$('settings').hidden)return
 if(['1','2','3','4'].includes(e.key))queues[e.key-1]?.[0]?.el.click()
 const k = e.key.toLowerCase()
 if(e.key==='ArrowRight'||k==='d')spin=1
 if(e.key==='ArrowLeft'||k==='a')spin=-1
 const rotX = ({ArrowRight:.14,ArrowLeft:-.14,d:.14,a:-.14})[e.key] ?? ({d:.14,a:-.14})[k] ?? 0
 const rotY = ({ArrowUp:-.14,ArrowDown:.14})[e.key] ?? ({w:-.14,s:.14})[k] ?? 0
 if(rotX || rotY){
  boss.drag(.14, awards.overdrive)
  rotate(rotX, rotY)
  still = 0
 }
 if(k==='r') resetView()
 if(k==='q' && !$('magnet').hidden && !$('magnet').disabled) $('magnet').click()
 if(k==='e' && !$('wand').hidden && !$('wand').disabled) $('wand').click()
 if(k==='f' && !$('lift').hidden && !$('lift').disabled) $('lift').click()
 if(k==='g' && !$('vacuum').hidden && !$('vacuum').disabled) $('vacuum').click()
 if(k==='x' && !$('extra').hidden && !$('extra').disabled) $('extra').click()
}

function project(b){
 const p=b.pos.clone().multiplyScalar(group.scale.x).applyQuaternion(group.quaternion).add(group.position).project(camera)
 return {x:196+196*p.x,y:290-290*p.y,z:p.z}
}

function target(p){
 const eye=new V(-group.position.x,-group.position.y,camera.position.z).divideScalar(group.scale.x).applyQuaternion(group.quaternion.clone().invert()).toArray()

 let best=null,score=Infinity
 const list = byColor.get(p.color)
 if(!list) return null
 for(const b of list){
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
   if(!donor?.n||donor.emp||donor.color===p.color||donor.arrive+.21>clock)continue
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
 const overRate = awards.hyperdrive ? 1.40 : awards.overdrive ? 1.25 : 1
 const overTravel = awards.hyperdrive ? 1.25 : awards.overdrive ? 1.18 : 1
 p.next+=(level===1 && gameMode.type==='campaign' ? .049 : .032)/(pace.rate*overRate)
 const start=clock,duration=Math.hypot(s.x-p.x,s.y-origin+20)/(1030*pace.travel*overTravel)
 const extras=extraTargets(b,p.mode,source.n-1)
 for(const [j,{target:tBlock,from,style}] of extras.entries()){
  tBlock.busy=true
  if(style==='arc') audio.arcZap()
  shots.push({b:tBlock,from,style,start:start+duration+(style==='arc'?j*.075:0),duration:style==='portal'?.16:.09})
 }
 shots.push({
  b,
  color:colors[source.color][0],
  beam:collection.laserStyle,
  x:p.x+Math.sin(p.aim)*40*reach,
  y:origin-28*reach*Math.cos(p.aim),
  start,
  duration
 })
 if(p.mode==='prism')p.relay=source===p
 source.n-=1+extras.length;source.number()
 audio.laser(awards.combo, collection.laserStyle)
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
 const kind = b.kind || 0
 if(!silent&&kind===ARMOR){
  strip(b);b.busy=false;still=0
  audio.armorHit()
  for(let j=0;j<8;j++){
   const a=Math.random()*6.28,v=70+Math.random()*160
   chips.push({x:s.x,y:s.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,r:3+Math.random()*3,c:b.color,life:.26+Math.random()*.18,a,kind:'armor'})
  }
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
  if(gameMode.type==='campaign'){
   const isNewBest = !records[level-1] || seconds < records[level-1]
   if(isNewBest){
    records[level-1]=seconds
    save(recordKeys[level-1],seconds)
   }
   const par = Math.max(18, Math.round(initialCount * .22 + (boss.rank ? 15 : 0)))
   const stars = 1 + ((!usedBooster || seconds <= par || awards.levelBest >= 25) ? 1 : 0) + (!usedBooster && (seconds <= par * 1.15 || awards.levelBest >= 30) ? 1 : 0)
   if(stars > starRecords[level-1]){
    starRecords[level-1] = stars
    save(starKeys[level-1], stars)
   }
   if(!usedBooster){
    puristSet.add(level)
    save('purist', JSON.stringify([...puristSet]))
   }
   gallery.collect(level)
   awards.checkUnlocks(true)
   collection.checkUnlocks(true)
  } else {
   awards.checkUnlocks(true)
  }
  finish=clock+1.65;finalHit=s;drag=null
  addShake(7.5)
  $('hint').hidden=true
 }
 if(silent&&!finish)return
 if(kind===BLAST){
  addShake(3.2)
  burstRings.push({x:s.x,y:s.y,r:6,maxR:44,color:'#ff9d3b',life:.28,maxLife:.28})
 } else if(kind===PORTAL){
  burstRings.push({x:s.x,y:s.y,r:5,maxR:34,color:'#e280ff',life:.26,maxLife:.26})
 }
 const chipKind = kind===ICE?'ice':kind===BLAST?'blast':'normal'
 for(let j=0;j<(finish?54:level===1?12:6);j++){
  const a=Math.random()*6.28,v=40+Math.random()*208
  chips.push({x:s.x,y:s.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-96,r:(3+Math.random()*7)*Math.sqrt(group.scale.x),c:b.color,life:.35+Math.random()*.33,a,kind:chipKind})
 }
 audio.fracture(b.color,!!finish,kind,awards.combo)
 still=0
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

// Target radar: points toward hidden matching cubes when player stalls or few cubes remain
function drawRadar(){
 if(!started || finish || boss.shielded || !(still > 1.8 || blocks.length <= 10)) return
 const actives = (upper ? [...docks, upper] : docks).filter(p => p && p.n > 0 && !p.emp)
 if(!actives.length) return
 const activeColors = new Set(actives.map(p => p.color))
 // Only show radar if no active shooter currently has an immediate shot
 if(actives.some(p => target(p))) return
 let bestBlock = null, bestZ = -Infinity
 const temp = new V()
 for(const b of blocks){
  if(!b.faces || b.busy || !activeColors.has(b.color)) continue
  temp.copy(b.pos).multiplyScalar(group.scale.x).applyQuaternion(group.quaternion)
  if(temp.z > bestZ){ bestZ = temp.z; bestBlock = b }
 }
 if(!bestBlock) return
 temp.copy(bestBlock.pos).multiplyScalar(group.scale.x).applyQuaternion(group.quaternion)
 // Direction to drag to bring cube around to front (+Z)
 const ang = Math.atan2(temp.y, -temp.x)
 const cx = 196, cy = 278, rad = 162
 const px = cx + Math.cos(ang) * rad, py = cy - Math.sin(ang) * rad
 const pulse = .55 + .45 * Math.sin(clock * 7)
 const col = colors[bestBlock.color][0]
 ctx.save()
 ctx.translate(px, py)
 ctx.rotate(-ang)
 ctx.globalAlpha = .78 * pulse
 ctx.fillStyle = col
 ctx.strokeStyle = '#ffffff'
 ctx.lineWidth = 1.5
 ctx.beginPath()
 ctx.moveTo(11, 0); ctx.lineTo(-7, -8); ctx.lineTo(-3, 0); ctx.lineTo(-7, 8); ctx.closePath()
 ctx.fill(); ctx.stroke()
 ctx.restore()
}

function drawLaserBeam(o, s, t){
 const dx=s.x-o.x, dy=s.y-o.y, x=o.x+t*dx, y=o.y+t*dy, k=Math.min(t,.095/o.duration)
 const bx = x - k * dx, by = y - k * dy
 const beam = o.beam || 0
 ctx.save()
 ctx.globalCompositeOperation='lighter'
 if(beam === 1){
  // Plasma: thick blazing bolt + bright ember core
  trail(x,y,bx,by,12,o.color+'77')
  trail(x,y,bx,by,5,'#fff2b0')
  glow(x,y,17,o.color)
 } else if(beam === 2){
  // Volt: jagged lightning from barrel to head
  ctx.strokeStyle = o.color
  ctx.lineWidth = 3.2
  ctx.beginPath()
  ctx.moveTo(bx, by)
  for(let j=1;j<=5;j++){
   const f=j/5
   const jx = bx + (x - bx)*f + (j<5 ? (Math.sin(clock*70+j*9)*6) : 0)
   const jy = by + (y - by)*f + (j<5 ? (Math.cos(clock*70+j*7)*6) : 0)
   ctx.lineTo(jx, jy)
  }
  ctx.stroke()
  trail(x,y,bx,by,1.6,'#ffffff')
  glow(x,y,14,o.color)
 } else if(beam === 3){
  // Twin: dual parallel laser rails
  const len = Math.hypot(dx, dy) || 1
  const nx = -dy / len * 4.5, ny = dx / len * 4.5
  trail(x+nx,y+ny,bx+nx,by+ny,4.5,o.color+'99')
  trail(x-nx,y-ny,bx-nx,by-ny,4.5,o.color+'99')
  trail(x+nx,y+ny,bx+nx,by+ny,1.6,'#ffffff')
  trail(x-nx,y-ny,bx-nx,by-ny,1.6,'#ffffff')
  glow(x,y,12,o.color)
 } else if(beam === 4){
  // Nova: prismatic gold-white flare + energy rings
  const hue = (clock * 260) % 360
  trail(x,y,bx,by,10,`hsla(${hue},100%,72%,.65)`)
  trail(x,y,bx,by,3.2,'#ffffff')
  glow(x,y,16,'#ffe985')
  ctx.strokeStyle = `hsla(${(hue+60)%360},100%,80%,.7)`
  ctx.lineWidth = 1.6
  ctx.beginPath(); ctx.arc(x, y, 7 + Math.sin(t*18)*3, 0, Math.PI*2); ctx.stroke()
 } else {
  // Ion (default)
  trail(x,y,bx,by,7,o.color+'88')
  trail(x,y,bx,by,2.4,'#edffff')
  glow(x,y,12,o.color)
 }
 if(t<.38)glow(o.x,o.y,15*(1-t),o.color)
 ctx.restore()
}

function effects(dt){
 ctx.clearRect(0,0,392,850)
 drawRadar()
 suctionFX=suctionFX.filter(c=>{
  const t=Math.max(0,(clock-c.start)/.53)
  if(t>=1)return false
  const r=14-12*t
  ctx.fillStyle=colors[c.color][0]
  ctx.fillRect(c.x+(196-c.x)*t*t+Math.sin(7*t)*42,c.y+(745-c.y)*t*t,r,r)
  return true
 })
 burstRings=burstRings.filter(r=>{
  r.life-=dt
  if(r.life<=0)return false
  const f=1-r.life/r.maxLife
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  ctx.globalAlpha=(1-f)*.85
  ctx.strokeStyle=r.color
  ctx.lineWidth=2.5*(1-f*.5)
  ctx.beginPath()
  ctx.arc(r.x,r.y,r.r+(r.maxR-r.r)*f,0,Math.PI*2)
  ctx.stroke()
  ctx.restore()
  return true
 })
 const thawTime = awards.overdrive ? .29 : .58
 shots=shots.filter(o=>{
  const s=project(o.b),t=(clock-o.start)/o.duration
  if(t<0)return true
  if(t>=1){
   if(o.b.kind===ICE&&t<1+thawTime/o.duration){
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
  drawLaserBeam(o, s, t)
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
  if(c.kind==='ice'){
   ctx.fillStyle='#a8f9ff'
   ctx.beginPath();ctx.moveTo(0,-r*.75);ctx.lineTo(r*.55,0);ctx.lineTo(0,r*.75);ctx.lineTo(-r*.55,0);ctx.closePath();ctx.fill()
  } else if(c.kind==='armor'){
   ctx.fillStyle='#e5f4ff';ctx.fillRect(-r*.6,-r*.22,r*1.2,r*.44)
  } else if(c.kind==='blast'){
   ctx.fillStyle='#ffb830';ctx.fillRect(-r*.5,-r*.5,r,r)
   ctx.fillStyle='#fff6b0';ctx.fillRect(-r*.28,-r*.28,r*.56,r*.56)
  } else {
   ctx.fillStyle=colors[c.c][2];ctx.fillRect(-r*.5,-r*.5,r,r)
   ctx.fillStyle=colors[c.c][0];ctx.fillRect(-r*.5,-r*.5,r*.82,r*.78)
  }
  ctx.restore()
  return true
 })
}

let last=performance.now()
function loop(now){
 requestAnimationFrame(loop)
 const dt=Math.min(.065,(now-last)/1000);last=now
 if(gallery.active){gallery.draw(dt);return}
 if(nav.active()){nav.draw(dt);return}
 if(!$('blocked').hidden||sucking||choosingLift||!$('settings').hidden||magnetic||shuffling||($('victory')&&!$('victory').hidden))return
 clock+=dt
 awards.tick(clock)
 autoSeat()

 // Smooth zoom & hover highlight uniforms
 if(Math.abs(zoomZ - targetZoomZ) > .05){
  zoomZ += (targetZoomZ - zoomZ) * (1 - Math.exp(-14 * dt))
  camera.position.z = zoomZ
  camera.updateMatrixWorld()
 }
 const pulse = .55 + .45 * Math.sin(clock * 8)
 for(let i = 0; i < materials.length; i++){
  materials[i].uniforms.uHighlight.value = i === hoverColor ? pulse : 0
 }

 // Micro screen shake decay
 if(shake > .08){
  shake *= Math.exp(-18 * dt)
  const sx = (Math.random() - .5) * shake * 2
  const sy = (Math.random() - .5) * shake * 2
  board.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)`
  fx.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)`
 } else if(shake){
  shake = 0
  board.style.transform = fx.style.transform = ''
 }

 if(!drag&&!finish){
  const tumbleY = started ? boss.tumble(clock) : 0
  rotate(dt*(vx+spin*(level===1&&gameMode.type==='campaign'&&!started ? .32 : boss.speed())), (vy+tumbleY)*dt)
  vx*=Math.exp(-7*dt);vy*=Math.exp(-7*dt)
 }
 if(started&&!finish){
  elapsed+=dt;updateTimer()
  audio.tickMusic(clock, {
   neon: main.classList.contains('neonSector'),
   boss: !!boss.rank,
   bossPhase: boss.phase,
   overdrive: awards.overdrive,
   shield: boss.shielded
  })
  const shield=boss.tick(clock,blocks.length/initialCount)
  const actives=upper?[...docks,upper]:docks
  actives.forEach(p=>{
   if(!p)return
   if(p.emp && clock >= p.empUntil){ p.emp = false; p.empUntil = 0; p.number() }
   if(p.emp||shield||clock<p.next)return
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
    $('blocked').hidden=false;drag=null;audio.tone(320,80,.31)
   }
  }
  $('hint').hidden=still<2.2||!docks.some(Boolean)||!!upper
  if(!$('hint').hidden)$('hint').textContent=i18n.t('dragPrompt')
 }
 dock.draw(dt,clock)
 effects(dt)
 if(started&&!finish)boss.refresh(blocks.length/initialCount)
 if(finish){
  boss.tick(clock,0)
  if(clock>=finish){nextLevel();return}
  if(finish-clock<=1.05 && gameMode.type==='campaign'){
   $('scan').hidden=false
   gallery.draw(dt,1-(finish-clock)/1.05)
   return
  }
 }
 renderer.render(scene,camera)
}

const collection=hangar({
 renderer, dock, gallery, read, save, i18n, stats,
 refreshQueue(){
  for(const p of queues.flat())p.el.style.setProperty('--nova',dock.sprite(p.color))
  dock.draw(0,clock)
 },
 onShipChange(idx){ nav?.setLivery?.(idx) },
 onUnlock(){
  audio.unlockChime()
  $('openHangar')?.classList.add('notify')
 }
})

const modeHooks = {
 getSummary(){
  const cfg = dailyConfig(todayKey())
  const rush = Number(read('bossRushBest', 0))
  return {
   dailyName: cfg.name,
   dailyMod: cfg.modifier,
   dailyDone: read('dailyLast', '') === cfg.date,
   streak: Number(read('dailyStreak', 0)) || 0,
   rushBest: rush ? formatTime(rush) : '',
   endlessBest: Number(read('endlessBest', 0)) || 0
  }
 }
}

const nav=navigation({
 collection,
 bestTime:n=>records[n-1]?i18n.t('bestTime',{time:formatTime(records[n-1])}):'',
 renderer, colors, gallery, awards, i18n, stats, modeHooks,
 current:()=>level,
 inProgress:()=>started && gameMode.type==='campaign',
 sound:()=>{audio.unlock();audio.tone(390,720,.12,.036)},
 enter(n, modeSpec = null){
  if(modeSpec && modeSpec.type !== 'campaign'){
   jumpToOrbit()
   init(modeSpec)
   return
  }
  if(gameMode.type !== 'campaign' || n !== level || !started) jumpToOrbit()
  if(gameMode.type !== 'campaign' || n !== level){
   level = n; save('level', level); init({type:'campaign'})
  } else {
   renderer.render(scene, camera)
  }
 }
})

// Register PWA Service Worker safely on http(s) origins only (never errors on file://)
if('serviceWorker' in navigator && /^https?:/.test(location.protocol)){
 navigator.serviceWorker.register('./sw.js').catch(()=>{})
}

i18n.applyDom()
init({type:'campaign'})
nav.home()
requestAnimationFrame(loop)
