module.exports = async ({ browser, open, origin, center, wait, assert }) => {
  const { context, page } = await open(browser)
  try {
    await page.goto(origin + '/contato', { waitUntil: 'load' })
    await page.waitForFunction(() => document.documentElement.dataset.folio === 'on' && document.querySelector('.m-glyphs')?.width > 0)
    await center(page, '[data-glyphs]')
    await page.evaluate(() => document.fonts.ready)
    await wait(page, 1400)
    const base = await page.evaluate(() => {
      const cv = document.querySelector('.m-glyphs')
      window.__base = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data
      const r = cv.getBoundingClientRect()
      return { x: r.left + r.width * 0.8, y: Math.max(20, r.top + r.height * 0.7) }
    })
    const diff = () => page.evaluate(() => {
      const cv = document.querySelector('.m-glyphs')
      const data = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data
      let changed = 0
      for (let i = 0; i < data.length; i += 4) {
        if ([0, 1, 2, 3].some(k => Math.abs(data[i + k] - window.__base[i + k]) > 8)) changed++
      }
      return changed
    })
    await page.mouse.move(base.x, base.y)
    await wait(page, 1300)
    const hover = await diff()
    await page.mouse.move(1, 1)
    await wait(page, 2400)
    const after = await diff()
    console.log('canvas pixels alterados no contato', { hover, after })
    assert.ok(hover > 100, 'o contato reage ao mouse')
    assert.ok(after < Math.max(30, hover * 0.02), 'os tipos voltam ao canvas de origem')
  } finally { await context.close() }
}
