module.exports = async ({ browser, open, home, drop, origin, assert }) => {
  async function sample(page, selector) {
    await page.evaluate(selector => {
      window.__samples = []
      const take = () => {
        const els = [...document.querySelectorAll(selector)]
        if (els.length && els.every(el => el.style.transform)) {
          window.__samples.push(els.map(el => el.style.transform).join('|'))
        }
        if (window.__samples.length < 40) window.__nativeRaf(take)
      }
      window.__nativeRaf(take)
    }, selector)
    await page.waitForFunction(() => window.__samples.length >= 40, null, { timeout: 12000 })
    const samples = await page.evaluate(() => window.__samples)
    return samples.slice(1).filter((v, i) => v === samples[i]).length / (samples.length - 1)
  }
  let footerFrozen, notFoundFrozen
  const first = await open(browser, { jitter: true })
  try {
    await home(first.page)
    // Start sampling as the button is clicked, before the first physics frame.
    const sampling = sample(first.page, '.m-drop__letter')
    await drop(first.page)
    footerFrozen = await sampling
    console.log('quadros iguais na queda do rodapé', footerFrozen)
  } finally { await first.context.close() }
  const second = await open(browser, { jitter: true })
  try {
    await second.page.goto(origin + '/404', { waitUntil: 'commit' })
    notFoundFrozen = await sample(second.page, '.nf-play__letter')
    console.log('quadros iguais na queda 404', notFoundFrozen)
  } finally { await second.context.close() }
  assert.ok(footerFrozen <= 0.08 && notFoundFrozen <= 0.08,
    'quadros congelados no rodapé e na 404: ' + footerFrozen + ', ' + notFoundFrozen)
}
