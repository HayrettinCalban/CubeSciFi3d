const BADGE_META = [
 { target: 1,   type: 'models',  color: '#57edff', path: 'M12 2 21 7v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10' },
 { target: 25,  type: 'combo',   color: '#ffcc69', path: 'M14 2 4 14h7l-1 8 10-13h-7Z' },
 { target: 5,   type: 'models',  color: '#90adff', path: 'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z' },
 { target: 100, type: 'combo',   color: '#ff977d', path: 'M3 14 12 4l9 10M5 20l7-8 7 8' },
 { target: 10,  type: 'models',  color: '#d1a0ff', path: 'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM5 12C-8 24 27 12 22 7Q21 6 18 7' },
 { target: 20,  type: 'models',  color: '#60ffbe', path: 'M2 6l5 5 5-8 5 8 5-5-3 12H5ZM6 21h12' },
 { target: 30,  type: 'models',  color: '#ff7ee6', path: 'M12 2l3 7h7l-5.5 4.5 2 7.5L12 16.5 5.5 21l2-7.5L2 9h7Z' },
 { target: 40,  type: 'models',  color: '#73ffff', path: 'M12 2 22 9l-4 13H6L2 9ZM7 11l5 4 5-4' },
 { target: 4,   type: 'bosses',  color: '#ff5d8f', path: 'M12 3 4 7v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7ZM9 12l2 2 4-4' },
 { target: 5,   type: 'purist',  color: '#7cff9b', path: 'M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9Zm0 4v5l4 2' },
 { target: 60,  type: 'stars',   color: '#ffe36e', path: 'M12 3l2.6 5.4L20.5 9.2l-4.3 4.2 1 5.9L12 16.5 6.8 19.3l1-5.9-4.3-4.2 5.9-.8Z' },
 { target: 1,   type: 'daily',   color: '#68b9ff', path: 'M4 7h16v13H4ZM8 3v4M16 3v4M8 13l3 3 5-5' }
]

export function medals(read, save, gallery, i18n, stats, onUnlock){
 const $=id=>document.getElementById(id)
 const main = document.querySelector('main')
 let count=0, deadline=0, levelBest=0, best=Number(read('combo',0))||0, saved=best
 const knownEarned = new Set()

 function getProgress(type){
  if(type === 'combo') return best
  if(type === 'models') return gallery.count()
  if(type === 'bosses') return [10,20,30,40].filter(n => gallery.has(n)).length
  if(type === 'purist') return stats.puristCount()
  if(type === 'stars') return stats.totalStars()
  if(type === 'daily') return stats.dailyCount()
  return 0
 }

 // Initialize already-earned badges so reload doesn't re-toast them
 BADGE_META.forEach((b, i) => {
  if(getProgress(b.type) >= b.target) knownEarned.add(i)
 })

 function checkUnlocks(notify = true){
  BADGE_META.forEach((b, i) => {
   if(!knownEarned.has(i) && getProgress(b.type) >= b.target){
    knownEarned.add(i)
    if(notify){
     const [title, desc] = i18n.badgeInfo(i)
     onUnlock?.(title, desc, b.color)
    }
   }
  })
 }

 function flush(){
  if(best > saved){ save('combo', best); saved = best }
 }
 window.addEventListener('pagehide', flush)
 document.addEventListener('visibilitychange', () => { if(document.hidden) flush() })

 function syncOverdrive(){
  const over = count >= 25, hyper = count >= 60
  main.classList.toggle('overdrive', over)
  main.classList.toggle('hyperdrive', hyper)
  const label = $('comboLabel')
  if(label) label.textContent = hyper ? i18n.t('hyperdrive') : over ? i18n.t('overdrive') : i18n.t('combo')
 }

 function reset(clearLevelBest = false){
  flush()
  count = 0
  if(clearLevelBest) levelBest = 0
  $('combo').hidden = true
  main.classList.remove('overdrive', 'hyperdrive')
 }

 function hit(now){
  if(now >= deadline) count = 0
  count++
  deadline = now + 1.2
  if(count > levelBest) levelBest = count
  if(count > best){
   best = count
   checkUnlocks(true)
  }
  syncOverdrive()
  if(count < 5) return
  $('combo').hidden = false
  $('chain').textContent = '×' + count
  $('combo').classList.toggle('charged', count >= 25)
  $('combo').classList.toggle('hyper', count >= 60)
 }

 function tick(now){
  if(!count) return
  if(now >= deadline) reset(false)
  else if(count >= 5) $('decay').style.transform = 'scaleX(' + ((deadline - now) / 1.2) + ')'
 }

 function refresh(){
  flush()
  checkUnlocks(false)
  let unlocked = 0
  $('medalList').innerHTML = BADGE_META.map((b, i) => {
   const [title, description] = i18n.badgeInfo(i)
   const value = Math.min(b.target, getProgress(b.type))
   const done = value === b.target
   if(done) unlocked++
   return '<li class="' + (done ? 'earned' : '') + '" style="--tint:' + b.color + '">' +
    '<svg viewBox="0 0 48 52" aria-hidden="true"><path d="M24 2 45 14V38L24 50 3 38V14Z" fill="currentColor" fill-opacity=".13"/><path transform="translate(12 14)" d="' + b.path + '"/></svg>' +
    '<div><strong>' + title + '</strong><small>' + description + '</small><i style="--fill:' + (value / b.target * 100) + '%"></i></div>' +
    '<b>' + (done ? '✓' : value + '/' + b.target) + '</b></li>'
  }).join('')
  $('medalTotal').textContent = unlocked + '/' + BADGE_META.length
  $('medalSummary').textContent = i18n.t('badgeSummary', {
   unlocked,
   total: BADGE_META.length,
   best,
   stars: stats.totalStars()
  })
 }

 return {
  reset,
  hit,
  tick,
  refresh,
  checkUnlocks,
  get combo(){ return count },
  get best(){ return best },
  get levelBest(){ return levelBest },
  get overdrive(){ return count >= 25 },
  get hyperdrive(){ return count >= 60 },
  total: BADGE_META.length
 }
}
