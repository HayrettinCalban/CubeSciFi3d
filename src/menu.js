import {flight} from './flight.js'
import {missions} from './shapes.js'
import {chart} from './chart.js'

export function navigation({collection,renderer,colors,gallery,awards,current,inProgress,bestTime,enter,sound,i18n,stats,modeHooks}){
 const $=id=>document.getElementById(id),main=document.querySelector('main')
 const {draw:render,vessel,setLivery}=flight(renderer)
 const route=chart(renderer,colors,vessel,gallery,current,select,i18n,stats)
 let selected,fromGame=false
 const active=()=>!$('flight').hidden
 const format=n=>String(n).padStart(2,'0')

 // Apply persisted ship livery on startup
 setLivery(collection.shipLivery)

 function refreshModes(){
  const info = modeHooks.getSummary()
  const dailyParts = [info.dailyName, i18n.t('mod_' + info.dailyMod)]
  if(info.dailyDone) dailyParts.push(i18n.t('dailyDone'))
  else if(info.streak) dailyParts.push(i18n.t('dailyStreak',{n:info.streak}))
  $('dailyMeta').textContent = dailyParts.join(' · ')
  $('rushMeta').textContent = info.rushBest ? i18n.t('bossRushBest',{time:info.rushBest}) : ''
  $('endlessMeta').textContent = info.endlessBest ? i18n.t('endlessBest',{n:info.endlessBest}) : ''
 }

 const home=()=>{
  $('settings').hidden=true
  $('hangar').hidden=true;collection.summary()
  $('medals').hidden=true;awards.refresh()
  if($('modesPanel'))$('modesPanel').hidden=true
  $('home').hidden=false
  $('atlas').hidden=true
  $('flight').hidden=false
  main.classList.add('flying')
  $('playLabel').textContent=current()===1&&!gallery.has(1)&&!inProgress()?i18n.t('play'):i18n.t('continue')
  $('currentMission').textContent=i18n.t('missionLine',{nn:format(current()),name:missions[current()]})
  $('homeTotal').textContent=$('total').textContent
  if($('homeStars'))$('homeStars').textContent='★ '+stats.totalStars()+'/120'
 }

 function play(n, modeSpec = null){
  sound()
  main.classList.remove('flying')
  $('flight').hidden=true
  $('atlas').hidden=true
  if($('modesPanel'))$('modesPanel').hidden=true
  enter(n, modeSpec)
 }

 $('preferences').append($('gear').firstElementChild.cloneNode(true))
 $('preferences').onclick=()=>$('gear').click()
 $('collection').onclick=()=>$('library').click()
 $('play').onclick=()=>play(current())
 $('goHome').onclick=home
 $('depart').onclick=()=>play(selected)

 function select(n){
  selected=n
  route.point(n)
  const label=n%10?i18n.t('levelWord'):i18n.t('bossLabel')
  const suffix=n===current()?'  /  '+i18n.t('statusCurrent'):gallery.has(n)?'  /  '+i18n.t('statusCleared'):''
  $('routeStatus').textContent=label+' '+format(n)+suffix
  $('routeName').textContent=missions[n]
  const st=stats.starsFor(n)
  const bt=bestTime(n)
  $('bestTime').textContent=[st?'★'.repeat(st)+'☆'.repeat(3-st):'',bt].filter(Boolean).join('  ·  ')
  $('depart').textContent=n===current()&&inProgress()?i18n.t('resume'):gallery.has(n)?i18n.t('replay'):i18n.t('playArrow')
 }

 function map(){
  fromGame=!active()
  home();sound()
  $('home').hidden=true;$('atlas').hidden=false
  route.open(current()>20?20:0)
 }

 function openModes(){
  sound();$('home').hidden=true;$('modesPanel').hidden=false;refreshModes();$('backModes').focus()
 }

 $('badges').onclick=()=>{
  sound();$('badges').classList.remove('notify');$('home').hidden=true;$('medals').hidden=false;awards.refresh();$('backMedals').focus()
 }
 $('backMedals').onclick=()=>{home();$('badges').focus()}
 $('openHangar').onclick=()=>{
  sound();$('openHangar').classList.remove('notify');$('home').hidden=true;collection.open();$('closeHangar').focus()
 }
 $('closeHangar').onclick=()=>{home();$('openHangar').focus()}
 $('route').onclick=map
 $('backToHome').onclick=()=>fromGame?play(current()):home()

 if($('openModes'))$('openModes').onclick=openModes
 if($('backModes'))$('backModes').onclick=()=>{home();$('openModes').focus()}
 if($('startDaily'))$('startDaily').onclick=()=>play(current(),{type:'daily'})
 if($('startRush'))$('startRush').onclick=()=>play(10,{type:'rush'})
 if($('startEndless'))$('startEndless').onclick=()=>play(1,{type:'endless'})

 function key(e){
  if(!active()||!$('settings').hidden)return false
  if(!$('hangar').hidden){
   if(e.key==='Escape')$('closeHangar').click()
   return true
  }
  if(!$('medals').hidden){
   if(e.key==='Escape')$('backMedals').click()
   return true
  }
  if($('modesPanel')&&!$('modesPanel').hidden){
   if(e.key==='Escape')$('backModes').click()
   return true
  }
  if(e.key==='Escape'&&!$('atlas').hidden)$('backToHome').click()
  if(e.key==='Enter'&&document.activeElement===document.body){
   e.preventDefault()
   if(!e.repeat)play($('atlas').hidden?current():selected)
  }
  return true
 }

 function refreshLang(){
  if(!active())return
  if(!$('home').hidden)home()
  else if(!$('atlas').hidden){route.open(route.offset);if(selected)select(selected)}
  else if(!$('medals').hidden)awards.refresh()
  else if($('modesPanel')&&!$('modesPanel').hidden)refreshModes()
  else if(!$('hangar').hidden)collection.refreshLang()
 }

 return {
  home,
  map,
  key,
  active,
  play,
  setLivery,
  refreshLang,
  draw:dt=>!$('atlas').hidden?route.draw(dt):$('hangar').hidden?render(dt,$('home').hidden,!$('modesPanel').hidden):collection.draw(dt)
 }
}
