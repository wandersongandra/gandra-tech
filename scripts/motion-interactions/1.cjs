module.exports = async ({ browser, open, home, drop, settled, center, assert }) => {
  const { context, page } = await open(browser)
  try {
    await home(page)
    await drop(page)
    await settled(page)
    await center(page, '.m-footer')
    const point = await page.evaluate(() => {
      for (const el of document.querySelectorAll('.m-drop__letter')) {
        const r = el.getBoundingClientRect()
        for (const fx of [0.5, 0.25, 0.75]) {
          const x = r.left + r.width * fx, y = r.top + r.height / 2
          if (document.elementFromPoint(x, y) === el) return { x, y, index: [...el.parentElement.children].indexOf(el) }
        }
      }
      return null
    })
    assert.ok(point, 'letra acessível depois de parar')
    const letters = page.locator('.m-drop__letter')
    const before = await letters.nth(point.index).evaluate(el => el.style.transform)
    await page.mouse.move(point.x, point.y)
    await page.mouse.down()
    await page.mouse.move(point.x + 25, point.y - 65, { steps: 5 })
    await page.waitForTimeout(250)
    const after = await letters.nth(point.index).evaluate(el => el.style.transform)
    await page.mouse.up()
    assert.notEqual(after, before, 'arrasto acorda a física depois do repouso')
  } finally { await context.close() }
}
