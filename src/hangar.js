import * as T from 'three'

const frames=[
 ['Nova',0,0],
 ['Glide',3,3],
 ['Forge',6,9],
 ['Quartz',12,12],
 ['Solstice',20,4]
]
export function hangar({renderer,dock,gallery,read,save,refreshQueue}){
 const $=id=>document.getElementById(id)
 function count(){
  let n=0
  for(let i=1;i<=20;i++)if(gallery.has(i))n++
  return n
 }
 const stage=dock.studio()
 const camera=new T.OrthographicCamera(-196,196,290,-290,1,1000)
 camera.position.set(0,190,400)
 camera.lookAt(0,0,0)
 const turntable=new T.Group()
 stage.add(turntable)
 const ring=new T.Mesh(new T.RingGeometry(119,121,100),new T.MeshBasicMaterial({color:0x82faff,side:T.DoubleSide}))
 ring.rotation.x=-Math.PI/2;ring.position.y=-77;stage.add(ring)
 const pad=new T.Mesh(new T.CylinderGeometry(126,117,10,64),new T.MeshStandardMaterial({color:0x244169,metalness:.35}))
 pad.position.y=-83;stage.add(pad)
 let active=Number(read('frame',0))
 if(!Number.isInteger(active)||!frames[active]||frames[active][1]>count())active=0
 dock.equip(active)
 let selected=active,drag=null,initialized=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function summary(){
  const n=count()
  $('frameCount').textContent=frames.filter(([,limit])=>n>=limit).length+'/'+frames.length
 }
 function select(i){
  selected=i
  const [name,goal,color]=frames[i],n=count()
  turntable.clear()
  const model=dock.preview(i,color)
  model.scale.setScalar(51)
  model.position.y=-76
  model.rotation.set(0,0,0)
  turntable.add(model)
  turntable.rotation.y=-.68
  $('frameName').textContent=name
  $('frameInfo').textContent=n<goal?'Collect '+goal+' holograms  ·  '+n+'/'+goal:'Cosmetic frame  ·  All colors supported'
  $('equip').disabled=active===i||goal>n
  $('equip').textContent=active===i?'EQUIPPED':goal>n?'LOCKED':'EQUIP'
  Array.from($('frames').children).forEach((btn,j)=>{
   btn.setAttribute('aria-pressed',i===j)
   btn.classList.toggle('locked',frames[j][1]>n)
   btn.classList.toggle('worn',j===active)
  })
 }
 function open(){
  if(!initialized){
   frames.forEach(([name,goal,color],i)=>{
    const button=document.createElement('button')
    button.style.backgroundImage=dock.sprite(color,i)
    button.setAttribute('aria-label',name+' · '+goal+' holograms')
    button.onclick=()=>select(i)
    $('frames').append(button)
   })
   initialized=true
  }
  drag=null
  $('hangar').hidden=false
  select(active)
 }
 $('equip').onclick=()=>{
  if(frames[selected][1]>count())return
  active=selected
  dock.equip(active);refreshQueue();save('frame',active)
  select(active)
 }
 const zone=$('orbitFrame')
 zone.onpointerdown=e=>{
  zone.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,yaw:turntable.rotation.y}
 }
 zone.onpointermove=e=>{
  if(drag?.id===e.pointerId)turntable.rotation.y=drag.yaw+(e.clientX-drag.x)*6/zone.getBoundingClientRect().width
 }
 zone.onlostpointercapture=()=>{drag=null}
 function draw(dt){
  if(!drag&&!reduced.matches)turntable.rotation.y+=dt*.34
  renderer.render(stage,camera)
 }
 return {open,draw,summary}
}
