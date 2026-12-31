const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { commercialRoutes } = require('../out/site-catalog.json')
const origin = process.env.QA_ORIGIN || 'http://127.0.0.1:4174'
const routes = commercialRoutes.filter((route) => route.startsWith('/guias'))

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.QA_CHROMIUM })
  try {
    assert.ok(routes.length > 1)
    for (const width of [320, 390, 768, 1440]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion: width === 320 ? 'reduce' : 'no-preference',
      })
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.addInitScript(() => sessionStorage.setItem('gt-intro', '1'))
      for (const route of routes) {
        const response = await page.goto(origin + route)
        assert.equal(response.status(), 200)
        await page.evaluate(() => document.fonts.ready)
        await page.locator('.guides h1').waitFor()
        assert.equal(await page.locator('h1').count(), 1)
        const overflow = await page.locator('.guides').evaluate((root) =>
          [...root.querySelectorAll('h1, h2, p, dd, a')].filter((e) =>
            e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1 ||
            e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0
          ).map((e) => e.textContent.slice(0, 65)))
        assert.deepEqual(overflow, [], `${width} ${route}: ${overflow.join(', ')}`)
        if (process.env.QA_SCREENSHOT_DIR) {
          await page.screenshot({ path: `${process.env.QA_SCREENSHOT_DIR}/${width}-${route.split('/').pop()}.png`, animations: 'disabled' })
        }
      }
      if (width === 320) {
        await page.goto(origin + '/guias')
        await page.locator('.guides-index a[href="/guias/custo-site-primeiro-ano"]').click()
        await page.locator('.guide-costs').waitFor()
        assert.equal(await page.locator('.guide-costs strong').count(), 3)
        await page.locator('.guide-next a[href^="/contato"]').click()
        await page.waitForFunction(() => document.querySelector('#brief-service')?.value === 'portfolios-profissionais')
      }
      assert.deepEqual(errors, [])
      await page.close()
      console.log(`Guias verificados em ${width}px`)
    }
  } finally {
    await browser.close()
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
