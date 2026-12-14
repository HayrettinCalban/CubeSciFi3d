import {flight} from './flight.js'
import {missions} from './shapes.js'
import thumbs from './thumbs.json'

export function navigation({collection,renderer,gallery,awards,current,inProgress,bestTime,enter,sound}){
 const $=id=>document.getElementById(id),main=document.querySelector('main')
 const render=flight(renderer)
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
  enter(n)
 }
 $('preferences').append($('gear').firstElementChild.cloneNode(true))
 $('preferences').onclick=()=>$('gear').click()
 $('collection').onclick=()=>$('library').click()
 $('play').onclick=()=>play(current())
 $('goHome').onclick=home
 $('depart').onclick=()=>play(selected)
 const positions=[]
 for(let n=1;n<=20;n++){
  const row=Math.floor((n-1)/4),col=(n-1)%4
  const x=55+(row%2?3-col:col)*94
  const y=53+row*118+Math.round(12*Math.sin(n*1.28))
  positions.push([x,y])
  const btn=document.createElement('button')
  btn.style.left=x-31+'px';btn.style.top=y-31+'px'
  btn.setAttribute('aria-label','Level '+n+' '+missions[n])
  btn.innerHTML='<img alt="" src="'+thumbs[n-1]+'"><b>'+n+'</b>'
  btn.onclick=()=>{sound();select(n)}
  $('systems').append(btn)
 }
 function select(n){
  selected=n
  Array.from($('systems').children).forEach((b,i)=>b.setAttribute('aria-pressed',i+1===n))
  $('routeStatus').textContent='Level '+format(n)+(n===current()?'  /  Current':gallery.has(n)?'  /  Cleared':'')
  $('routeName').textContent=missions[n]
  $('bestTime').textContent=bestTime(n)
  $('depart').textContent=n===current()&&inProgress()?'RESUME':gallery.has(n)?'REPLAY':'PLAY ▸'
 }
 function map(){
  fromGame=!active()
  home();sound()
  $('home').hidden=true;$('atlas').hidden=false
  $('explored').textContent='Solar system   ·   '+$('total').textContent+' cleared'
  $('pathway').innerHTML=positions.slice(1).map(([x,y],i)=>{
   const [a,b]=positions[i],arc=a===x?(x>196?32:-32):0
   return '<path d="M'+a+' '+b+' Q'+((x+a)/2+arc)+' '+((y+b)/2)+' '+x+' '+y+'" fill="none" stroke="'+(gallery.has(i+1)?'#6affca':'#76acd8')+'" stroke-dasharray="4 5" stroke-width="2"/>'
  }).join('')
  Array.from($('systems').children).forEach((b,i)=>{
   b.classList.toggle('cleared',gallery.has(i+1))
   b.classList.toggle('here',current()===i+1)
  })
  select(current())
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
 return {home,map,key,active,draw:dt=>$('hangar').hidden?render(dt,$('home').hidden):collection.draw(dt)}
}
