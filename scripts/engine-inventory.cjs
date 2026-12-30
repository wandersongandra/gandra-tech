const assert = require('node:assert/strict')
const { chromium, firefox, webkit } = require('playwright')

const engine = process.env.QA_ENGINE || 'chromium'
const engines = { chromium, firefox, webkit }
const origin = process.env.QA_ORIGIN || 'http://127.0.0.1:4173'
const wait = (page, ms) => page.waitForTimeout(ms)
const ready = page => page.waitForFunction(() => document.documentElement.dataset.folio === 'on', null, { timeout: 20000 })
const center = async (page, selector) => {
  await page.locator(selector).first().evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await wait(page, 800)
}
const centerContent = page => page.evaluate(() => {
  const y = innerHeight / 2
  const section = [...document.querySelectorAll('main section')].find(el => {
    const r = el.getBoundingClientRect()
    return r.top <= y && r.bottom > y
  })
  return { section: [...(section?.classList || [])].find(c => c.startsWith('m-')) || '',
    title: section?.querySelector('h2')?.textContent || '' }
})
const check = async (page, selector) => {
  assert.ok(await page.locator(selector).count(), engine + ': ausente ' + selector)
}
async function run() {
  const browser = await engines[engine].launch(engine === 'firefox' ? {
    headless: false,
    firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disabled': false },
  } : {})
  try {
    for (const width of [1440, 768, 390]) {
      const mobile = width < 1000
      const ctx = await browser.newContext({
        viewport: { width, height: mobile ? 844 : 900 },
        hasTouch: mobile,
        ignoreHTTPSErrors: true,
        ...(mobile && engine !== 'firefox' ? { isMobile: true } : {}),
      })
      await ctx.addInitScript(() => sessionStorage.setItem('gt-intro', '1'))
      const page = await ctx.newPage(), errors = [], diagnostics = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('console', message => {
        if (message.type() === 'error') diagnostics.push(message.text().slice(0, 400))
      })
      page.on('requestfailed', request => diagnostics.push(request.url() + ' ' + request.failure()?.errorText))
      try {
        await page.goto(origin + '/', { waitUntil: 'load' })
        await ready(page)
        await check(page, '.m-hero__wordmark')
        await check(page, '.m-sound')
        await check(page, '.m-clients__track')
        const pulse = await page.evaluate(() => {
          window.__qaPulse = false
          window.addEventListener('gt:wordmark-pulse', () => { window.__qaPulse = true }, { once: true })
          return true
        })
        assert.ok(pulse)
        await page.locator('.m-hero__wordmark')[mobile ? 'tap' : 'click']()
        if (mobile) assert.ok(await page.evaluate(() => window.__qaPulse), 'pulso do GANDRA')
        const webgl = await page.evaluate(() => {
          const canvas = document.createElement('canvas')
          const gl = canvas.getContext('webgl')
          if (!gl) return false
          gl.getExtension('WEBGL_lose_context')?.loseContext()
          return true
        })
        if (webgl) {
          await page.waitForFunction(() => document.documentElement.dataset.fluid === 'on', null, { timeout: 12000 })
        } else console.log(engine, width, 'WebGL indisponível neste ambiente')
        for (const key of ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'])
          await page.keyboard.press(key)
        await page.waitForFunction(() => document.documentElement.dataset.tinta === 'on', null, { timeout: 4000 })
        await center(page, '.m-clients')
        assert.notEqual(await page.locator('.m-clients__track').evaluate(el => getComputedStyle(el).animationName), 'none')
        await center(page, '.m-services')
        await center(page, '.work-row__link')
        await center(page, '.m-dive')
        await center(page, '.m-manifesto__statement')
        await center(page, '.m-stack__track')
        await center(page, '.m-process__title')
        const before = await centerContent(page)
        assert.match(before.title, /O que acontece depois do/)
        await page.reload({ waitUntil: 'load' })
        await ready(page)
        await wait(page, 1700)
        const after = await centerContent(page)
        assert.equal(after.section, before.section, 'seção após recarga')
        assert.match(after.title, /O que acontece depois do/)
        await center(page, '.m-contact')
        await page.emulateMedia({ media: 'print' })
        const print = await page.evaluate(() => {
          const overlay = document.querySelector('.m-press__blind')
          const contact = document.querySelector('.m-contact')
          return { overlay: !overlay || getComputedStyle(overlay).display, opacity: getComputedStyle(contact).opacity,
            clip: getComputedStyle(contact).clipPath }
        })
        assert.ok(print.overlay === true || print.overlay === 'none', 'camada da prensa no papel')
        assert.equal(print.opacity, '1')
        assert.equal(print.clip, 'none')
        await page.emulateMedia({ media: 'screen' })
        if (!mobile) {
          await center(page, '.m-drop__toggle')
          await page.locator('.m-drop__toggle').click()
          await wait(page, 900)
          await check(page, '.m-drop__letter')
          const links = await page.locator('.m-footer__bar a').count()
          assert.ok(links > 0)
          await page.emulateMedia({ reducedMotion: 'reduce' })
          await wait(page, 250)
          assert.equal(await page.locator('.m-drop').count(), 0, 'letras com movimento reduzido')
          await page.emulateMedia({ reducedMotion: 'no-preference' })
        }
        for (const [path, selector] of [
          ['/servicos', '.service-page__item'], ['/trabalhos', '.project-card'],
          ['/trabalhos/gisley-nunes-imoveis', '.m-case__reg'],
          ['/precos', '.m-plan'], ['/contato', 'canvas.m-glyphs'], ['/404', '.nf-play'],
        ]) {
          await page.goto(origin + path, { waitUntil: 'load' })
          await ready(page)
          await check(page, selector)
          if (path === '/404') {
            await page.locator('.nf-play')[mobile ? 'tap' : 'click']()
            await wait(page, 800)
          }
        }
        assert.deepEqual(errors, [], 'erros de execução')
        console.log(engine, width, 'inventário verificado')
      } catch (error) {
        const state = await page.evaluate(() => ({
          url: location.href, ready: document.readyState, dataset: { ...document.documentElement.dataset },
        })).catch(() => ({}))
        console.error(engine, width, 'diagnóstico', JSON.stringify({ state, errors, diagnostics: diagnostics.slice(0, 12) }))
        throw error
      } finally { await ctx.close() }
    }
  } finally { await browser.close() }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
