// node live.cjs <folder of the repo, with node_modules> <browser's .exe> <address> <pages…>, like: popover file-upload chart
// Each SwiftUI page on the live site, or one here, against the code in the folder: its item, its video, the lists, and the page itself.
const { createRequire } = require('module'), path = require('path'), fs = require('fs'), crypto = require('crypto')
const [R, EXE, B, ...names] = process.argv.slice(2), { chromium } = createRequire(path.join(R, 'package.json'))('@playwright/test')
const lf = s => s.replace(/\r\n/g, '\n'), sha = b => crypto.createHash('sha256').update(b).digest('hex')
const items = JSON.parse(fs.readFileSync(path.join(R, 'swift/registry.json'), 'utf8')).items
let wrong = 0; const say = (ok, what) => { if (!ok) wrong++; console.log(`${ok ? 'ok   ' : 'WRONG'} ${what}`) }
const get = async p => { const r = await fetch(B + p, { cache: 'no-store' }); return { ok: r.ok, status: r.status, body: Buffer.from(await r.arrayBuffer()) } }
;(async () => {
  const [llms, full, map] = await Promise.all(['/llms.txt', '/llms-full.txt', '/sitemap.xml'].map(async p => (await get(p)).body.toString()))
  await Promise.all(names.map(async n => {
    // An item can have another name than its page: Time input's is swift-time-field.
    const own = [...new Set((await get(`/docs/components/${n}/swiftui.md`)).body.toString().match(/npx shadcn@latest add \S+\/r\/swift-[a-z0-9-]+\.json/g) ?? [])].map(l => l.match(/swift-[a-z0-9-]+(?=\.json)/)[0])
    if (!own.length) say(false, `${n}'s page has no install line`)
    for (const name of own) {
      const r = await get(`/r/${name}.json`), item = items.find(i => i.name === name)
      if (!r.ok || !item) say(false, `/r/${name}.json answers ${r.status}, ${item ? 'in' : 'NOT in'} swift/registry.json`)
      else for (const f of JSON.parse(r.body).files) say(lf(f.content) === lf(fs.readFileSync(path.join(R, 'swift', f.path), 'utf8')), `${name} has ${path.basename(f.path)} as it is in the code`)
    }
    for (const x of ['mp4', 'webp']) { const v = await get(`/ios/${n}.${x}`); say(v.ok && sha(v.body) === sha(fs.readFileSync(path.join(R, 'public/ios', `${n}.${x}`))), `/ios/${n}.${x} is the one in the code`) }
    say(llms.includes(`/docs/components/${n}/swiftui.md`) && own.every(name => full.includes(`${name}.json`)) && map.includes(`/docs/components/${n}/swiftui`), `llms.txt, llms-full.txt, and the sitemap have ${n}`)
  }))
  const browser = await chromium.launch({ executablePath: EXE }), wide = await browser.newContext({ viewport: { width: 1440, height: 1000 } }), phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  await Promise.all(names.map(async n => {
    const p = await wide.newPage(), bad = []
    p.on('console', e => { if (e.type() === 'error' && !/_vercel/.test(e.text() + e.location().url)) bad.push(e.text().slice(0, 120)) }); p.on('pageerror', e => bad.push(String(e).slice(0, 120)))
    await p.goto(`${B}/docs/components/${n}/swiftui`, { waitUntil: 'load' })
    const v = p.locator('main video').first(); await v.scrollIntoViewIfNeeded(); await p.waitForTimeout(900)
    const plays = await v.evaluate(async e => { const s = e.currentTime; await new Promise(r => setTimeout(r, 900)); return e.currentTime !== s })
    const q = await phone.newPage(); await q.goto(`${B}/docs/components/${n}/swiftui`, { waitUntil: 'load' }); await q.waitForTimeout(500)
    const over = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    say(plays && !bad.length && over <= 0, `${n}'s page: the video plays ${plays}, wider than a phone by ${over}, errors ${bad.join(' ; ') || 'none'}`)
  }))
  await browser.close(); console.log(wrong ? `${wrong} WRONG` : 'all right'); process.exit(wrong ? 1 : 0)
})().catch(e => { console.log(String(e.stack || e).slice(0, 900)); process.exit(1) })
