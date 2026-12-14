const goals=[
 ['First Contact','Collect 1 hologram',1,'#57edff','M12 2 21 7v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10'],
 ['Pulse Drive','Reach a 25-hit combo',25,'#ffcc69','M14 2 4 14h7l-1 8 10-13h-7Z'],
 ['Pathfinder','Collect 5 holograms',5,'#90adff','M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z'],
 ['Overdrive','Reach a 100-hit combo',100,'#ff977d','M3 14 12 4l9 10M5 20l7-8 7 8'],
 ['Orbital Pilot','Collect 10 holograms',10,'#d1a0ff','M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM5 12C-8 24 27 12 22 7Q21 6 18 7'],
 ['Fleet Commander','Collect all 20 holograms',20,'#60ffbe','M2 6l5 5 5-8 5 8 5-5-3 12H5ZM6 21h12']
]
export function medals(read,save,gallery){
 const $=id=>document.getElementById(id)
 let count=0,deadline=0,best=Number(read('combo',0))||0,saved=best
 function flush(){
  if(best>saved){save('combo',best);saved=best}
 }
 window.addEventListener('pagehide',flush)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
 function reset(){
  flush();count=0;$('combo').hidden=true
 }
 function hit(now){
  if(now>=deadline)count=0
  count++;deadline=now+1.2
  if(count>best)best=count
  if(count<5)return
  $('combo').hidden=false
  $('chain').textContent='×'+count
  $('combo').classList.toggle('charged',count>=25)
 }
 function tick(now){
  if(!count)return
  if(now>=deadline)reset()
  else if(count>=5)$('decay').style.transform='scaleX('+((deadline-now)/1.2)+')'
 }
 function refresh(){
  flush()
  const collected=Array.from({length:20},(_,i)=>gallery.has(i+1)).filter(Boolean).length
  let unlocked=0
  $('medalList').innerHTML=goals.map(([title,description,target,color,path],i)=>{
   const value=Math.min(target,i===1||i===3?best:collected)
   const done=value===target
   if(done)unlocked++
   return '<li class="'+(done?'earned':'')+'" style="--tint:'+color+'">'+
    '<svg viewBox="0 0 48 52" aria-hidden="true"><path d="M24 2 45 14V38L24 50 3 38V14Z" fill="currentColor" fill-opacity=".13"/><path transform="translate(12 14)" d="'+path+'"/></svg>'+
    '<div><strong>'+title+'</strong><small>'+description+'</small><i style="--fill:'+value/target*100+'%"></i></div>'+
    '<b>'+(done?'✓':value+'/'+target)+'</b></li>'
  }).join('')
  $('medalTotal').textContent=unlocked+'/'+goals.length
  $('medalSummary').textContent=unlocked+' of '+goals.length+' earned · Best combo ×'+best
 }
 return {reset,hit,tick,refresh}
}
