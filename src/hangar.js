import * as T from 'three'
import {SHIP_LIVERIES, previewShip} from './flight.js'

export const FRAMES = [
 ['Nova',     0,  0],
 ['Glide',    3,  3],
 ['Forge',    6,  9],
 ['Quartz',   12, 12],
 ['Solstice', 20, 4],
 ['Nebula',   30, 3],
 ['Eclipse',  40, 1]
]

export const LASERS = [
 ['Ion',    0,  '#54efff', '#ffffff'],
 ['Plasma', 15, '#ff8048', '#fff0a8'],
 ['Volt',   35, '#72ffff', '#d8f4ff'],
 ['Twin',   60, '#d978ff', '#ffe2ff'],
 ['Nova',   90, '#ffd84d', '#ffffff']
]

export function hangar({renderer, dock, gallery, read, save, refreshQueue, i18n, stats, onShipChange, onUnlock}){
 const $=id=>document.getElementById(id)
 const count = () => gallery.count()
 const stars = () => stats.totalStars()

 const stage = dock.studio()
 const camera = new T.OrthographicCamera(-196, 196, 290, -290, 1, 1000)
 camera.position.set(0, 190, 400)
 camera.lookAt(0, 0, 0)
 const turntable = new T.Group()
 stage.add(turntable)
 const ring = new T.Mesh(new T.RingGeometry(119, 121, 100), new T.MeshBasicMaterial({color: 0x82faff, side: T.DoubleSide}))
 ring.rotation.x = -Math.PI / 2; ring.position.y = -77; stage.add(ring)
 const pad = new T.Mesh(new T.CylinderGeometry(126, 117, 10, 64), new T.MeshStandardMaterial({color: 0x244169, metalness: .35}))
 pad.position.y = -83; stage.add(pad)

 let activeFrame = Number(read('frame', 0))
 if(!Number.isInteger(activeFrame) || !FRAMES[activeFrame] || FRAMES[activeFrame][1] > count()) activeFrame = 0
 dock.equip(activeFrame)

 let activeLaser = Number(read('laser', 0))
 if(!Number.isInteger(activeLaser) || !LASERS[activeLaser] || LASERS[activeLaser][1] > stars()) activeLaser = 0

 let activeShip = Number(read('ship', 0))
 if(!Number.isInteger(activeShip) || !SHIP_LIVERIES[activeShip] || SHIP_LIVERIES[activeShip].goal > count()) activeShip = 0

 const knownFrames = new Set(FRAMES.map(([,g], i) => g <= count() ? i : -1).filter(i => i >= 0))
 const knownLasers = new Set(LASERS.map(([,g], i) => g <= stars() ? i : -1).filter(i => i >= 0))
 const knownShips  = new Set(SHIP_LIVERIES.map((s, i) => s.goal <= count() ? i : -1).filter(i => i >= 0))

 let tab = 'frames', selected = activeFrame, drag = null, animTime = 0, beamMesh = null
 const reduced = matchMedia('(prefers-reduced-motion: reduce)')

 function checkUnlocks(notify = true){
  const n = count(), s = stars()
  FRAMES.forEach(([name, g], i) => {
   if(!knownFrames.has(i) && n >= g){ knownFrames.add(i); if(notify) onUnlock?.('frame', name) }
  })
  LASERS.forEach(([name, g], i) => {
   if(!knownLasers.has(i) && s >= g){ knownLasers.add(i); if(notify) onUnlock?.('laser', name) }
  })
  SHIP_LIVERIES.forEach((sh, i) => {
   if(!knownShips.has(i) && n >= sh.goal){ knownShips.add(i); if(notify) onUnlock?.('ship', sh.name) }
  })
 }

 function summary(){
  const n = count()
  $('frameCount').textContent = FRAMES.filter(([,limit]) => n >= limit).length + '/' + FRAMES.length
 }

 function buildBeamPreview(laserIdx){
  const g = new T.Group()
  const [, , col, coreCol] = LASERS[laserIdx]
  const matOuter = new T.MeshBasicMaterial({color: col, transparent: true, opacity: .68, blending: T.AdditiveBlending, depthWrite: false})
  const matCore = new T.MeshBasicMaterial({color: coreCol, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false})
  if(laserIdx === 3){
   for(const sx of [-14, 14]){
    const m = new T.Mesh(new T.CylinderGeometry(4.5, 4.5, 220, 12), matOuter)
    m.rotation.x = Math.PI / 2; m.position.set(sx, 0, 110); g.add(m)
    const c = new T.Mesh(new T.CylinderGeometry(2, 2, 220, 10), matCore)
    c.rotation.x = Math.PI / 2; c.position.set(sx, 0, 110); g.add(c)
   }
  } else {
   const rad = laserIdx === 1 ? 13 : laserIdx === 4 ? 11 : 7.5
   const outer = new T.Mesh(new T.CylinderGeometry(rad, rad * .7, 220, 16), matOuter)
   outer.rotation.x = Math.PI / 2; outer.position.z = 110; g.add(outer)
   const core = new T.Mesh(new T.CylinderGeometry(rad * .42, rad * .32, 220, 12), matCore)
   core.rotation.x = Math.PI / 2; core.position.z = 110; g.add(core)
   if(laserIdx === 4 || laserIdx === 1){
    for(let k = 0; k < 3; k++){
     const r = new T.Mesh(new T.TorusGeometry(16 + k * 6, 2, 8, 28), matOuter)
     r.position.z = 36 + k * 52; g.add(r)
    }
   }
  }
  g.position.set(0, -11, 88)
  return g
 }

 function renderButtons(){
  const box = $('frames')
  box.replaceChildren()
  box.dataset.tab = tab
  if(tab === 'frames'){
   FRAMES.forEach(([name, goal, color], i) => {
    const button = document.createElement('button')
    button.style.backgroundImage = dock.sprite(color, i)
    button.setAttribute('aria-label', name + ' · ' + goal + ' holograms')
    button.onclick = () => select(i)
    box.append(button)
   })
  } else if(tab === 'lasers'){
   LASERS.forEach(([name, goal, col, core], i) => {
    const button = document.createElement('button')
    button.className = 'swatchBtn'
    button.innerHTML = '<span class="beamIcon" style="--c:' + col + ';--core:' + core + '"></span><small>' + name + '</small>'
    button.setAttribute('aria-label', name + ' · ' + goal + ' stars')
    button.onclick = () => select(i)
    box.append(button)
   })
  } else {
   SHIP_LIVERIES.forEach((sh, i) => {
    const button = document.createElement('button')
    button.className = 'swatchBtn'
    const c1 = '#' + sh.blue.toString(16).padStart(6, '0')
    const c2 = '#' + sh.pearl.toString(16).padStart(6, '0')
    const c3 = '#' + sh.neon.toString(16).padStart(6, '0')
    button.innerHTML = '<span class="shipSwatch" style="background:linear-gradient(135deg,' + c2 + ' 25%,' + c1 + ' 65%,' + c3 + ')"></span><small>' + sh.name + '</small>'
    button.setAttribute('aria-label', sh.name + ' · ' + sh.goal + ' holograms')
    button.onclick = () => select(i)
    box.append(button)
   })
  }
  for(const btn of $('hangarTabs').children){
   btn.setAttribute('aria-pressed', btn.dataset.tab === tab)
  }
 }

 function select(i){
  selected = i
  turntable.clear()
  beamMesh = null
  const n = count(), s = stars()
  let name, goal, currentVal, isEquipped, infoText
  if(tab === 'frames'){
   const [fname, fgoal, color] = FRAMES[i]
   name = fname; goal = fgoal; currentVal = n; isEquipped = activeFrame === i
   const model = dock.preview(i, color)
   model.scale.setScalar(51)
   model.position.y = -76
   model.rotation.set(0, 0, 0)
   turntable.add(model)
   turntable.rotation.y = -.68
   infoText = n < goal ? i18n.t('frameUnlock', {goal, n}) : i18n.t('frameReady')
  } else if(tab === 'lasers'){
   const [lname, lgoal] = LASERS[i]
   name = lname; goal = lgoal; currentVal = s; isEquipped = activeLaser === i
   const model = dock.preview(activeFrame, 0)
   model.scale.setScalar(42)
   model.position.set(0, -76, -18)
   model.rotation.set(0, 0, 0)
   turntable.add(model)
   beamMesh = buildBeamPreview(i)
   turntable.add(beamMesh)
   turntable.rotation.y = -.72
   infoText = s < goal ? i18n.t('laserUnlock', {goal, n: s}) : i18n.t('laserReady')
  } else {
   const sh = SHIP_LIVERIES[i]
   name = sh.name; goal = sh.goal; currentVal = n; isEquipped = activeShip === i
   const shipModel = previewShip(i)
   shipModel.scale.setScalar(.86)
   shipModel.position.y = -18
   shipModel.rotation.set(.18, 0, 0)
   turntable.add(shipModel)
   turntable.rotation.y = -.62
   infoText = n < goal ? i18n.t('shipUnlock', {goal, n}) : i18n.t('shipReady')
  }
  $('frameName').textContent = name
  $('frameInfo').textContent = infoText
  $('equip').disabled = isEquipped || goal > currentVal
  $('equip').textContent = isEquipped ? i18n.t('equipped') : goal > currentVal ? i18n.t('locked') : i18n.t('equip')
  Array.from($('frames').children).forEach((btn, j) => {
   const itemGoal = tab === 'frames' ? FRAMES[j][1] : tab === 'lasers' ? LASERS[j][1] : SHIP_LIVERIES[j].goal
   const activeIdx = tab === 'frames' ? activeFrame : tab === 'lasers' ? activeLaser : activeShip
   btn.setAttribute('aria-pressed', i === j)
   btn.classList.toggle('locked', itemGoal > currentVal)
   btn.classList.toggle('worn', j === activeIdx)
  })
 }

 function switchTab(nextTab){
  tab = nextTab
  renderButtons()
  select(tab === 'frames' ? activeFrame : tab === 'lasers' ? activeLaser : activeShip)
 }

 for(const btn of $('hangarTabs').children){
  btn.onclick = () => switchTab(btn.dataset.tab)
 }

 function open(){
  drag = null
  tab = 'frames'
  $('hangar').hidden = false
  renderButtons()
  select(activeFrame)
 }

 $('equip').onclick = () => {
  if(tab === 'frames'){
   if(FRAMES[selected][1] > count()) return
   activeFrame = selected
   dock.equip(activeFrame); refreshQueue(); save('frame', activeFrame)
   select(activeFrame)
  } else if(tab === 'lasers'){
   if(LASERS[selected][1] > stars()) return
   activeLaser = selected
   save('laser', activeLaser)
   select(activeLaser)
  } else {
   if(SHIP_LIVERIES[selected].goal > count()) return
   activeShip = selected
   save('ship', activeShip)
   onShipChange?.(activeShip)
   select(activeShip)
  }
 }

 const zone = $('orbitFrame')
 zone.onpointerdown = e => {
  zone.setPointerCapture(e.pointerId)
  drag = {id: e.pointerId, x: e.clientX, yaw: turntable.rotation.y}
 }
 zone.onpointermove = e => {
  if(drag?.id === e.pointerId) turntable.rotation.y = drag.yaw + (e.clientX - drag.x) * 6 / zone.getBoundingClientRect().width
 }
 zone.onlostpointercapture = () => { drag = null }

 function draw(dt){
  animTime += dt
  if(!drag && !reduced.matches) turntable.rotation.y += dt * .34
  if(beamMesh){
   const pulse = 1 + Math.sin(animTime * 16) * .12
   beamMesh.scale.set(pulse, pulse, 1)
  }
  renderer.render(stage, camera)
 }

 return {
  open,
  draw,
  summary,
  checkUnlocks,
  get laserStyle(){ return activeLaser },
  get shipLivery(){ return activeShip },
  refreshLang(){ if(!$('hangar').hidden) select(selected) }
 }
}
