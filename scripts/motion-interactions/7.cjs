module.exports = async ({ browser, open, home, assert }) => {
  const { context, page } = await open(browser, { mobile: true })
  try {
    await home(page)
    const measurements = await page.evaluate(() => {
      const links = [...document.querySelectorAll('.m-footer .m-link')]
      return links.map(el => {
        const range = document.createRange()
        range.selectNodeContents(el)
        const lines = [...range.getClientRects()].filter(r => r.width && r.height)
        const r = el.getBoundingClientRect()
        const after = getComputedStyle(el, '::after')
        const underline = r.bottom - parseFloat(after.bottom)
        const height = r.height
        const original = el.style.paddingBlock
        el.style.paddingBlock = '0px'
        const withoutPadding = el.getBoundingClientRect().height
        el.style.paddingBlock = original
        return { text: el.textContent.trim(), lines: lines.length, bottom: lines.at(-1)?.bottom,
          underline, height, withoutPadding }
      })
    })
    const long = measurements.find(m => m.text.includes('Automação de processos'))
    assert.ok(long && long.lines > 1, 'o link longo quebra no celular')
    assert.ok(long.bottom <= long.underline + 1, 'o sublinhado fica abaixo da última linha')
    assert.ok(measurements.filter(m => m.lines === 1).every(m => m.height === m.withoutPadding),
      'links de uma linha mantêm a altura')
  } finally { await context.close() }
}
