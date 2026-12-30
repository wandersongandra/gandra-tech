module.exports = async ({ browser, open, home, wait, assert }) => {
  const { context, page } = await open(browser, { mobile: true })
  try {
    await home(page)
    const word = page.locator('.m-hero__wordmark')
    await word.waitFor()
    await wait(page, 8500)
    await page.evaluate(() => {
      const word = document.querySelector('.m-hero__wordmark')
      const weights = () => [...word.querySelectorAll('[data-letter]')].map(el =>
        Number(el.style.fontVariationSettings.match(/"wght"\s+([\d.]+)/)?.[1] || 0))
      word.addEventListener('pointerdown', () => {
        const before = weights()
        window.__pulseSample = { before, frames: [] }
        const sample = () => {
          window.__pulseSample.frames.push(weights())
          if (window.__pulseSample.frames.length < 8) window.__nativeRaf(sample)
        }
        window.__nativeRaf(sample)
      }, { once: true, capture: true })
    })
    await word.tap()
    await page.waitForFunction(() => window.__pulseSample?.frames.length >= 8)
    const sample = await page.evaluate(() => window.__pulseSample)
    const first = sample.frames.find(frame => frame.some((v, i) => v !== sample.before[i]))
    assert.ok(first, 'o toque acorda a onda')
    const delta = Math.max(...first.map((v, i) => Math.abs(v - sample.before[i])))
    console.log('primeiro incremento da onda no toque', delta)
    assert.ok(delta <= 115, 'o tempo dormindo não pode acelerar o primeiro pulso: ' + delta)
    assert.ok(sample.frames.some(frame => frame.some((v, i) => v !== first[i])), 'a onda continua nos quadros seguintes')
  } finally { await context.close() }
}
