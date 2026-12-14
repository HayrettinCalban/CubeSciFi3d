// Active game time freezes while the player is in a menu or choosing a booster.
export function bossFight(main,tone){
 const $=id=>document.getElementById(id)
 let drift=0,rank=0,phase=1,until=0,turn=0,limit=0,phases=0
 function start(level){
  drift=.11+.004*level
  rank=level%10===0?level/10:0
  phases=rank+1;phase=1;turn=until=0
  main.classList.toggle('boss',!!rank)
  main.classList.remove('guarded')
  if(rank){
   $('vitals').style.setProperty('--steps',phases)
   display(1,false)
  }
 }
 function display(health,guard){
  $('bossName').textContent=guard?'SHIELD  ·  DRAG TO BREAK':'BOSS  ·  PHASE '+phase+' / '+phases
  $('bossHP').textContent=Math.ceil(100*health)+'%'
  $('vitals').style.setProperty('--hp',health*100+'%')
 }
 function tick(clock,health){
  if(!rank)return false
  if(!health){main.classList.remove('guarded');display(0,false);return false}
  if(!until&&phase<phases&&health<=1-phase/phases){
   phase++;turn=0;limit=.55+.28*rank
   until=clock+1.4+.55*rank
   tone(780,120,.35,.075)
  }
  if(until&&(clock>=until||turn>=limit)){
   until=0;tone(380,1240,.22,.065)
  }
  main.classList.toggle('guarded',!!until)
  return !!until
 }
 return {start,tick,refresh:health=>{if(rank)display(health,!!until)},drag:angle=>{if(until)turn+=angle},speed:()=>rank ? .14+.045*rank+.06*(phase-1):drift}
}
