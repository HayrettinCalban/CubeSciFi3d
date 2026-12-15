import * as T from 'three'
import {buildShape, missions, lastLevel} from './shapes.js'
import thumbs from './thumbs.json'

export function archive(renderer, camera, geometry, materials, read, save, i18n, stats, onPlayLevel){
 const $=id=>document.getElementById(id)
 const scene=new T.Scene(),panel=$('archive')
 const collected=new Set()
 try{for(const n of JSON.parse(read('models','[]')))if(Number.isInteger(n)&&missions[n])collected.add(n)}catch{}
 const shader=new T.ShaderMaterial({
  uniforms:{time:{value:0},fade:{value:1}},
  vertexShader:`
   varying vec3 N,p;
   varying float height;
   void main(){
    N=normalize(normalMatrix*normal);p=position;
    vec4 v=modelViewMatrix*instanceMatrix*vec4(position,1.);
    height=v.y;
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`
   varying vec3 N,p;
   varying float height;
   uniform float time,fade;
   void main(){
    vec3 a=abs(p);
    float seam=smoothstep(.37,.49,max(min(a.x,a.y),max(min(a.y,a.z),min(a.x,a.z))));
    float l=max(0.,dot(normalize(N),normalize(vec3(-.5,.68,.78))));
    float scan=pow(max(0.,cos(height*.68-time*3.)),28.);
    float lines=.83+.17*sin(height*76.);
    vec3 c=mix(vec3(.03,.18,.59),vec3(.11,.86,.98),l);
    c+=seam*vec3(.27,.55,.65)+scan*.46;
    gl_FragColor=vec4(c*lines,fade*.95);
   }`,transparent:true
 })
 let holder=null,size=1,t=0,drag=null,currentModel=null,colorView=false

 function disposeHolder(){
  if(!holder)return
  holder.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
  scene.remove(holder)
  holder=null
 }

 function show(n, forceHolo = false){
  disposeHolder()
  currentModel=n||null
  const useColor = colorView && !forceHolo
  $('specimen').textContent=n?missions[n]:i18n.t('unlockSpecimen')
  for(const el of $('grid').children)el.classList.toggle('chosen',+el.value===n)
  const actions=$('archiveActions')
  if(actions)actions.hidden=!n
  if(!n){
   if($('archiveStats'))$('archiveStats').textContent=''
   return
  }
  const s=buildShape(n)
  const grp=new T.Group()
  const matrix=new T.Matrix4()
  if(useColor){
   for(const color of new Set(s.blocks.map(b=>b.color))){
    const same=s.blocks.filter(b=>b.color===color)
    const m=new T.InstancedMesh(geometry,materials[color],same.length)
    same.forEach(({cell},i)=>{
     m.setMatrixAt(i,matrix.makeTranslation(...cell.map((v,j)=>v-(s.max[j]+s.min[j])/2)))
     m.setColorAt(i,new T.Color(0,0,0))
    })
    grp.add(m)
   }
  } else {
   const m=new T.InstancedMesh(geometry,shader,s.blocks.length)
   s.blocks.forEach(({cell},i)=>m.setMatrixAt(i,matrix.makeTranslation(...cell.map((v,j)=>v-(s.max[j]+s.min[j])/2))))
   grp.add(m)
  }
  grp.rotation.set(s.pitch,s.yaw,s.roll,'ZXY')
  size=s.unit/38.8
  holder=grp
  scene.add(holder)

  if($('archiveStats')){
   const best=stats.bestFormatted(n)
   const st=stats.starsFor(n)
   const parts=[i18n.t('archiveCubes',{cubes:s.blocks.length})]
   if(best)parts.push(best)
   if(st)parts.push('★'.repeat(st))
   $('archiveStats').textContent=parts.join('  ·  ')
  }
  if($('toggleHolo')){
   $('toggleHolo').textContent=colorView?i18n.t('viewHolo'):i18n.t('viewColor')
  }
 }

 function counter(){
  $('total').textContent=collected.size+'/'+lastLevel
  $('archiveCount').textContent=collected.size+' / '+lastLevel
 }
 counter()

 function open(){
  panel.hidden=false
  $('grid').replaceChildren()
  for(let n=1;n<=lastLevel;n++){
   const b=document.createElement('button')
   b.value=n;b.disabled=!collected.has(n)
   b.setAttribute('aria-label',b.disabled?'Locked '+n:missions[n])
   if(!b.disabled){
    const img=new Image();img.src=thumbs[n-1];img.alt=''
    b.append(img)
   }else b.textContent=String(n).padStart(2,'0')
   b.onclick=()=>show(n)
   $('grid').append(b)
  }
  show([...collected].at(-1))
  $('grid').scrollTop=($('grid').querySelector('.chosen')?.offsetTop||0)-72
  $('return').focus()
 }

 function close(){
  panel.hidden=true;drag=null
  $('library').focus()
 }

 if($('toggleHolo')){
  $('toggleHolo').onclick=()=>{
   colorView=!colorView
   if(currentModel)show(currentModel)
  }
 }
 if($('archivePlay')){
  $('archivePlay').onclick=()=>{
   if(!currentModel)return
   const target=currentModel
   close()
   onPlayLevel?.(target)
  }
 }

 const stage=$('inspect')
 stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
 stage.onpointermove=e=>{
  if(!drag||!holder)return
  const f=3.6/stage.clientWidth
  holder.rotateOnWorldAxis(new T.Vector3(0,1,0),(e.clientX-drag[0])*f)
  holder.rotateOnWorldAxis(new T.Vector3(1,0,0),(e.clientY-drag[1])*f)
  drag=[e.clientX,e.clientY]
 }
 stage.onlostpointercapture=()=>drag=null
 $('return').onclick=close

 function collect(n){
  const fresh=!collected.has(n)
  collected.add(n);save('models',JSON.stringify([...collected]))
  counter();show(n, true)
  $('scan').textContent=i18n.t(fresh?'archivedScan':'scannedScan',{name:missions[n]})
  return fresh
 }

 function draw(dt,progress=null){
  const preview=progress!==null
  t+=dt;shader.uniforms.time.value=t
  if(holder){
   if(!drag)holder.rotateOnWorldAxis(new T.Vector3(0,1,0),dt*(preview?1.65:.49))
   const anim=preview?Math.min(1,progress*6,(1-progress)*6):1
   shader.uniforms.fade.value=anim
   holder.scale.setScalar(size*(preview?.71:.72)*(.65+.35*anim))
   holder.position.y=preview?-.6:1.05
  }
  renderer.render(scene,camera)
 }

 return {
  open,
  close,
  collect,
  draw,
  has:n=>collected.has(n),
  count:()=>collected.size,
  refreshLang(){if(!panel.hidden)show(currentModel)},
  get active(){return !panel.hidden}
 }
}
