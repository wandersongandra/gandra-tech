module.exports = async ({ browser, open, home, drop, settled, center, wait, assert }) => {
  const { context, page } = await open(browser, { viewport: { width: 844, height: 390 } })
  try {
    await home(page)
    await drop(page)
    await settled(page)
    await center(page, '.m-footer')
    const before = await page.locator('.m-drop__letter').first().evaluate(el => el.style.transform)
    await page.setViewportSize({ width: 390, height: 844 })
    await wait(page, 1200)
    const result = await page.evaluate(() => {
      const footer = document.querySelector('.m-footer').getBoundingClientRect()
      const bar = document.querySelector('.m-footer__bar').getBoundingClientRect()
      return [...document.querySelectorAll('.m-drop__letter')].map(el => {
        const r = el.getBoundingClientRect()
        return { transform: el.style.transform, inside: r.left + r.width / 2 >= footer.left - 2 &&
          r.left + r.width / 2 <= footer.right + 2 && r.top + r.height / 2 <= bar.top + 2 &&
          r.top + r.height / 2 >= footer.top - 2 }
      })
    })
    assert.ok(result.length && result.every(r => r.inside), 'todas as letras continuam no rodapé após girar')
    assert.notEqual(result[0].transform, before, 'a nova geometria foi desenhada')
  } finally { await context.close() }
}
