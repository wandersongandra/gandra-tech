const assert = require('node:assert/strict')
const { chromium, firefox, webkit } = require('playwright')
const engine = process.env.QA_ENGINE || 'chromium'
const origin = process.env.QA_ORIGIN || 'http://127.0.0.1:4173'
const wait = (page, ms) => page.waitForTimeout(ms)
async function open(browser, options = {}) {
  const { mobile = false, viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }, jitter = false } = options
  const context = await browser.newContext({
    viewport, hasTouch: mobile, ignoreHTTPSErrors: true,
    ...(mobile && engine !== 'firefox' ? { isMobile: true } : {}),
  })
  await context.addInitScript(({ jitter }) => {
    sessionStorage.setItem('gt-intro', '1')
    const native = window.requestAnimationFrame.bind(window)
    window.__nativeRaf = native
    window.__jitter = jitter
    if (!jitter) return
    let nativeTime = -1, syntheticTime = 0, frame = 0
    window.requestAnimationFrame = callback => native(now => {
      if (!window.__jitter) return callback(now)
      if (now !== nativeTime) {
        syntheticTime = nativeTime < 0 ? now : syntheticTime + (frame++ % 2 ? 28.3 : 5)
        nativeTime = now
      }
      callback(syntheticTime)
    })
  }, { jitter })
  return { context, page: await context.newPage() }
}
async function home(page) {
  await page.goto(origin + '/', { waitUntil: 'load' })
  await page.waitForFunction(() => document.documentElement.dataset.folio === 'on', null, { timeout: 20000 })
}
async function center(page, selector) {
  await page.locator(selector).first().evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await wait(page, 400)
}
async function drop(page) {
  await center(page, '.m-drop__toggle')
  await page.locator('.m-drop__toggle').click()
  await page.waitForSelector('.m-drop__letter')
}
async function settled(page) {
  await page.evaluate(() => { window.__stable = null })
  await page.waitForFunction(() => {
    const letters = [...document.querySelectorAll('.m-drop__letter')]
    const value = letters.map(el => el.style.transform).join('|')
    if (!letters.length || !letters.every(el => el.style.transform)) return false
    if (!window.__stable || window.__stable.value !== value) {
      window.__stable = { value, since: performance.now() }
      return false
    }
    return performance.now() - window.__stable.since > 650
  }, null, { timeout: 25000 })
}
async function run() {
  const browsers = { chromium, firefox, webkit }
  const browser = await browsers[engine].launch(engine === 'firefox' ? {
    headless: false, firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disabled': false },
  } : engine === 'chromium' ? { args: ['--enable-unsafe-swiftshader'] } : {})
  const available = require('node:fs').readdirSync(__dirname).filter(f => /^\d+\.cjs$/.test(f)).map(f => parseInt(f)).sort((a, b) => a - b)
  const selected = process.env.QA_ITEM ? [Number(process.env.QA_ITEM)] : available.filter(n => !process.env.QA_NO_WEBGL || n !== 6)
  let failed = 0
  try {
    for (const item of selected) {
      try {
        await require('./' + item + '.cjs')({ browser, open, home, center, drop, settled, wait, origin, assert })
        console.log(engine, 'interação', item, 'OK')
      } catch (error) {
        failed++
        console.error(engine, 'interação', item, error.stack)
      }
    }
  } finally { await browser.close() }
  if (failed) process.exitCode = 1
}
run().catch(error => { console.error(error); process.exitCode = 1 })
