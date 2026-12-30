module.exports = async ({ browser, open, home, assert }) => {
  const { context, page } = await open(browser)
  try {
    await context.addInitScript(() => {
      const proto = WebGLRenderingContext.prototype
      const draw = proto.drawArrays
      window.__inkPixels = []
      proto.drawArrays = function (...args) {
        const result = draw.apply(this, args)
        if (this.canvas.classList.contains('m-ink-fluid') && this.getParameter(this.FRAMEBUFFER_BINDING) === null &&
          this.isEnabled(this.BLEND) && window.__inkPixels.length < 5) {
          const pixels = new Uint8Array(this.drawingBufferWidth * this.drawingBufferHeight * 4)
          this.readPixels(0, 0, this.drawingBufferWidth, this.drawingBufferHeight, this.RGBA, this.UNSIGNED_BYTE, pixels)
          let ink = 0, invalid = 0
          for (let i = 0; i < pixels.length; i += 4) {
            if (pixels[i + 3] > 2) ink++
            if (Math.max(pixels[i], pixels[i + 1], pixels[i + 2]) > pixels[i + 3] + 2) invalid++
          }
          if (ink) window.__inkPixels.push({ ink, invalid })
        }
        return result
      }
    })
    await home(page)
    await page.locator('.m-hero__wordmark').hover()
    await page.waitForFunction(() => window.__inkPixels?.length >= 3, null, { timeout: 15000 })
    const samples = await page.evaluate(() => window.__inkPixels)
    console.log('pixels da tinta', samples)
    assert.ok(samples.every(s => s.ink > 0 && s.invalid === 0), 'a tinta respeita o alfa premultiplicado')
  } finally { await context.close() }
}
