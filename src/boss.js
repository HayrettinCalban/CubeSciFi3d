// Active game time freezes while the player is in a menu or choosing a booster.
export function bossFight(main, tone, i18n, hooks = {}){
 const $=id=>document.getElementById(id)
 let drift=0,rank=0,phase=1,until=0,turn=0,limit=0,phases=0,speedMult=1
 function start(level, mult = 1){
  speedMult = mult
  drift=(.11+.004*Math.min(level, 50))*mult
  rank=level%10===0&&level<=40?level/10:0
  phases=rank+1;phase=1;turn=until=0
  main.classList.toggle('boss',!!rank)
  main.classList.remove('guarded','eclipse')
  $('shieldField')?.removeAttribute('data-ability')
  $('shieldField')?.style.setProperty('--break','0%')
  if(rank){
   $('vitals').style.setProperty('--steps',phases)
   display(1,false)
  }
 }
 function display(health,guard){
  $('bossName').textContent=guard?i18n.t('shieldBreak'):i18n.t('bossPhase',{phase,phases})
  $('bossHP').textContent=Math.ceil(100*health)+'%'
  $('vitals').style.setProperty('--hp',health*100+'%')
 }
 function tick(clock,health){
  if(!rank)return false
  if(!health){
   main.classList.remove('guarded','eclipse')
   display(0,false)
   return false
  }
  if(!until&&phase<phases&&health<=1-phase/phases){
   phase++;turn=0;limit=.72+.34*rank
   until=clock+1.4+.55*rank
   tone(780,120,.35,.075)
   main.classList.toggle('eclipse', rank===4)
   hooks.onPhaseAbility?.(rank, phase)
  }
  if(until&&(clock>=until||turn>=limit)){
   const dragged = turn >= limit
   until=0;tone(380,1240,.22,.065)
   main.classList.remove('eclipse')
   hooks.onShieldBreak?.(rank, dragged)
  }
  main.classList.toggle('guarded',!!until)
  return !!until
 }
 return {
  start,
  tick,
  refresh:health=>{if(rank)display(health,!!until)},
  drag:(angle,overdrive=false)=>{if(until)turn+=angle*(overdrive?1.35:1)},
  speed:()=>rank?(.17+.055*rank+.085*(phase-1))*speedMult:drift,
  tumble:clock=>rank===2&&phase>=2?Math.sin(clock*1.9)*.18:0,
  get rank(){return rank},
  get phase(){return phase},
  get shielded(){return !!until}
 }
}
