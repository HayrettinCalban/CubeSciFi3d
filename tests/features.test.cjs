const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')
const path = require('node:path')
const url = require('node:url')

;(async () => {
 // 1. Pure Node check on procedural Daily & Endless balance (ESM dynamic import)
 const modes = await import(url.pathToFileURL(path.join(__dirname, '../src/modes.js')).href)
 const shapes = await import(url.pathToFileURL(path.join(__dirname, '../src/shapes.js')).href)
 const anomalies = await import(url.pathToFileURL(path.join(__dirname, '../src/anomalies.js')).href)

 for(let d = 1; d <= 15; d++){
  const cfg = modes.dailyConfig('2026-12-' + String(d).padStart(2, '0'))
  const s = modes.buildProceduralShape(cfg.seed, 2)
  assert.ok(s.blocks.length > 40, 'Daily shape too small')
  const cells = new Set(s.blocks.map(b => b.cell.join()))
  for(const b of s.blocks){
   b.faces = b.cell.some((v, i) => [-1, 1].some(dir => { const c = b.cell.slice(); c[i] = v + dir; return !cells.has(c.join()) }))
  }
  modes.decorateProcedural(cfg.seed, s.blocks, cfg.modifier, 2)
  const units = anomalies.loadout(25, s.blocks, shapes.batches(25, s.blocks)).flat()
  for(const color of new Set(s.blocks.map(b => b.color))){
   const need = s.blocks.reduce((n, b) => n + (b.color === color ? (b.kind === anomalies.ARMOR ? 2 : 1) : 0), 0)
   const supply = units.reduce((n, [c, count]) => n + (c === color ? count : 0), 0)
   assert.equal(supply, need, 'Daily ammo mismatch ' + cfg.date)
  }
 }
 for(let wave = 1; wave <= 10; wave++){
  const s = modes.buildProceduralShape(wave * 7919 + 1337, Math.min(4, 1 + Math.floor((wave - 1) / 2)))
  assert.ok(s.blocks.length > 40, 'Endless wave shape too small')
  const cells = new Set(s.blocks.map(b => b.cell.join()))
  for(const b of s.blocks){
   b.faces = b.cell.some((v, i) => [-1, 1].some(dir => { const c = b.cell.slice(); c[i] = v + dir; return !cells.has(c.join()) }))
  }
  modes.decorateProcedural(wave * 7919 + 1337, s.blocks, null, wave)
  const units = anomalies.loadout(Math.min(40, 10 + wave * 3), s.blocks, shapes.batches(Math.min(40, 10 + wave * 3), s.blocks)).flat()
  for(const color of new Set(s.blocks.map(b => b.color))){
   const need = s.blocks.reduce((n, b) => n + (b.color === color ? (b.kind === anomalies.ARMOR ? 2 : 1) : 0), 0)
   const supply = units.reduce((n, [c, count]) => n + (c === color ? count : 0), 0)
   assert.equal(supply, need, 'Endless ammo mismatch wave ' + wave)
  }
 }
 console.log('Procedural Daily & Endless voxel shapes and ammo balance OK')

 // 2. Playwright E2E checks for all new features
 const browser = await chromium.launch({channel: 'chrome', args: ['--enable-unsafe-swiftshader']})
 try{
  const p = await browser.newPage({viewport: {width: 392, height: 850}, hasTouch: true, reducedMotion: 'reduce'})
  p.on('pageerror', e => { throw e })
  p.setDefaultTimeout(8000)
  const href = url.pathToFileURL(path.join(__dirname, '../index.html')).href
  await p.goto(href)

  // Seed stars & models to verify Hangar 3 tabs (Frames, Lasers, Ship) & Archive
  await p.evaluate(() => {
   localStorage.setItem('orbit_models', JSON.stringify(Array.from({length: 40}, (_, i) => i + 1)))
   for(let i = 1; i <= 40; i++) localStorage.setItem('orbit_stars' + i, '3')
   localStorage.setItem('orbit_bestTime1', '14')
  })
  await p.reload()

  // Verify total stars on Home
  assert.equal(await p.innerText('#homeStars'), '★ 120/120')
  assert.equal(await p.innerText('#frameCount'), '7/7')

  // Hangar Lasers & Ship tabs
  await p.tap('#openHangar')
  await p.tap('#hangarTabs [data-tab="lasers"]')
  assert.equal(await p.locator('#frames button').count(), 5)
  await p.locator('#frames button').nth(4).tap()
  assert.equal(await p.innerText('#frameName'), 'NOVA')
  await p.tap('#equip')
  await p.screenshot({path: path.join(__dirname, 'hangar-lasers.png')})
  assert.equal(await p.evaluate(() => localStorage.getItem('orbit_laser')), '4')

  await p.tap('#hangarTabs [data-tab="ship"]')
  assert.equal(await p.locator('#frames button').count(), 5)
  await p.locator('#frames button').nth(4).tap()
  assert.equal(await p.innerText('#frameName'), 'ECLIPSE')
  await p.tap('#equip')
  await p.screenshot({path: path.join(__dirname, 'hangar-ship.png')})
  assert.equal(await p.evaluate(() => localStorage.getItem('orbit_ship')), '4')
  await p.tap('#closeHangar')

  // Archive Color toggle + Stats + Play Level
  await p.tap('#collection')
  assert.match(await p.innerText('#archiveStats'), /cubes/)
  assert.equal(await p.innerText('#toggleHolo'), 'COLOR')
  await p.tap('#toggleHolo')
  assert.equal(await p.innerText('#toggleHolo'), 'HOLO')
  await p.screenshot({path: path.join(__dirname, 'archive-color.png')})
  await p.tap('#archivePlay')
  assert.equal(await p.innerText('#level'), 'LEVEL 40')

  // Colorblind mode & Turkish language switch
  await p.tap('#gear')
  await p.evaluate(() => {
   const cb = document.getElementById('colorblind')
   cb.checked = true; cb.dispatchEvent(new Event('change'))
   const lang = document.getElementById('langSelect')
   lang.value = 'tr'; lang.dispatchEvent(new Event('change'))
  })
  assert.equal(await p.innerText('#resume'), 'Devam')
  await p.tap('#resume')
  assert.equal(await p.innerText('#level'), 'BÖLÜM 40')
  assert.equal(await p.locator('main.colorblind').count(), 1)
  assert.ok((await p.locator('#queue .piece .cbSym').first().innerText()).length > 0)
  await p.screenshot({path: path.join(__dirname, 'colorblind-tr.png')})

  // Keyboard shortcuts: WASD, R, Q (magnet)
  await p.keyboard.press('w')
  await p.keyboard.press('r')
  await p.keyboard.press('q')
  assert.equal(await p.locator('#pick').isVisible(), true)
  await p.keyboard.press('Escape')

  // Switch back to EN & test Save Export / Import
  await p.tap('#gear')
  await p.evaluate(() => {
   const lang = document.getElementById('langSelect')
   lang.value = 'en'; lang.dispatchEvent(new Event('change'))
  })
  await p.tap('#saveBtn')
  const code = await p.locator('#saveCode').inputValue()
  assert.ok(code.length > 20, 'Exported save code empty')
  await p.evaluate(() => localStorage.clear())
  await p.locator('#saveCode').fill(code)
  await Promise.all([p.waitForEvent('load'), p.tap('#applySave')])
  assert.equal(await p.evaluate(() => localStorage.getItem('orbit_laser')), '4')
  assert.equal(await p.evaluate(() => localStorage.getItem('orbit_ship')), '4')

  // Special Modes: Daily Orbit, Boss Rush, Endless Orbit
  await p.tap('#openModes')
  await p.screenshot({path: path.join(__dirname, 'modes.png')})
  await p.tap('#startDaily')
  assert.equal(await p.innerText('#level'), 'DAILY ORBIT')
  await p.tap('#gear'); await p.tap('#goHome')

  await p.tap('#openModes')
  await p.tap('#startRush')
  assert.equal(await p.innerText('#level'), 'BOSS RUSH 1/4')
  assert.equal(await p.innerText('#mission'), 'Rift Gate')
  await p.tap('#gear'); await p.tap('#goHome')

  await p.tap('#openModes')
  await p.tap('#startEndless')
  assert.equal(await p.innerText('#level'), 'WAVE 1')

  // Clean desktop layout (no floating side cheat-sheets, no toast overlay clutter)
  await p.setViewportSize({width: 1366, height: 768})
  assert.equal(await p.locator('#wideLeft').count(), 0)
  assert.equal(await p.locator('#toasts').count(), 0)
  await p.screenshot({path: path.join(__dirname, 'desktop-wide.png')})

  // Switch to Turkish screenshot check on Home
  await p.tap('#gear')
  await p.evaluate(() => {
   const lang = document.getElementById('langSelect')
   lang.value = 'tr'; lang.dispatchEvent(new Event('change'))
  })
  await p.tap('#goHome')
  assert.equal(await p.innerText('#playLabel'), 'DEVAM ET')

  console.log('All new features (Hangar tabs, Archive color/play, Colorblind, TR/EN, Modes, Save Transfer, Hotkeys, Clean UI) OK')
 } finally {
  await browser.close()
 }
})()
