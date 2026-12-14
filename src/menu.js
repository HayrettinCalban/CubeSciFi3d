import {flight} from './flight.js'
import {missions} from './shapes.js'
import {chart} from './chart.js'

export function navigation({collection,renderer,colors,gallery,awards,current,inProgress,bestTime,enter,sound}){
 const $=id=>document.getElementById(id),main=document.querySelector('main')
 const {draw:render,vessel}=flight(renderer)
 const route=chart(renderer,colors,vessel,gallery,current,select)
 let selected,fromGame=false
 const active=()=>!$('flight').hidden
 const format=n=>String(n).padStart(2,'0')
 const home=()=>{
  $('settings').hidden=true
  $('hangar').hidden=true;collection.summary()
  $('medals').hidden=true;awards.refresh()
  $('home').hidden=false
  $('atlas').hidden=true
  $('flight').hidden=false
  main.classList.add('flying')
  $('playLabel').textContent=current()===1&&!gallery.has(1)&&!inProgress()?'PLAY':'CONTINUE'
  $('currentMission').textContent='Level '+format(current())+'  ·  '+missions[current()]
  $('homeTotal').textContent=$('total').textContent
 }
 function play(n){
  sound()
  main.classList.remove('flying')
  $('flight').hidden=true
  $('atlas').hidden=true
  enter(n)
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
  $('routeStatus').textContent=(n%10?'Level ':'Boss ')+format(n)+(n===current()?'  /  Current':gallery.has(n)?'  /  Cleared':'')
  $('routeName').textContent=missions[n]
  $('bestTime').textContent=bestTime(n)
  $('depart').textContent=n===current()&&inProgress()?'RESUME':gallery.has(n)?'REPLAY':'PLAY ▸'
 }
 function map(){
  fromGame=!active()
  home();sound()
  $('home').hidden=true;$('atlas').hidden=false
  route.open(current()>20?20:0)
 }
 $('badges').onclick=()=>{
  sound();$('home').hidden=true;$('medals').hidden=false;$('backMedals').focus()
 }
 $('backMedals').onclick=()=>{home();$('badges').focus()}
 $('openHangar').onclick=()=>{
  sound();$('home').hidden=true;collection.open();$('closeHangar').focus()
 }
 $('closeHangar').onclick=()=>{home();$('openHangar').focus()}
 $('route').onclick=map
 $('backToHome').onclick=()=>fromGame?play(current()):home()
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
  if(e.key==='Escape'&&!$('atlas').hidden)$('backToHome').click()
  if(e.key==='Enter'&&document.activeElement===document.body){
   e.preventDefault()
   if(!e.repeat)play($('atlas').hidden?current():selected)
  }
  return true
 }
 return {home,map,key,active,draw:dt=>!$('atlas').hidden?route.draw(dt):$('hangar').hidden?render(dt,$('home').hidden):collection.draw(dt)}
}
