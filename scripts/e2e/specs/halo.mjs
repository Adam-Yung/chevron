// Rapid input must not wait for a morph. Run against the built, offline-capable app.
import { assert, assertEqual } from '../lib/app.mjs'

const path = '?edition=halo'
const focused = page => page.evaluate(() => document.activeElement.id)
const waitFor = (page, mode) => page.waitForSelector(`.halo [data-halo="${mode}"]`, { timeout: 3000 })
const openGallery = async page => {
  await page.click('.halo-orb')
  await page.click('.halo-scenes-btn')
  await waitFor(page, 'scenes')
}
const selectedScene = page => page.locator('.halo-scene').evaluateAll(buttons =>
  buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true'))

export default {
  async 'only the orb is visible at rest and the shape fits short and tall screens'(app) {
    const { page } = app
    await app.goto(path)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const shell = page.locator('.halo [data-halo]')
    for (const [width, height] of [[1440, 900], [390, 844], [844, 390], [320, 568]]) {
      await page.setViewportSize({ width, height })
      await waitFor(page, 'orb')
      await page.waitForFunction(() => document.querySelector('.halo-landscape img[data-painted]')?.naturalWidth > 0)
      const size = await shell.boundingBox()
      assert(Math.abs(size.width - size.height) < 1, 'resting control is round')
      assertEqual(await page.locator('.halo-body').evaluate(el => getComputedStyle(el).opacity), '0', 'labels concealed')
      await page.click('.halo-orb')
      await waitFor(page, 'bar')
      await app.settle(80)
      const bar = await shell.boundingBox()
      assert(bar.width > size.width && bar.width <= width, 'fits expanded search')
      await page.click('.halo-scenes-btn')
      await waitFor(page, 'scenes')
      await app.settle(80)
      const box = await shell.boundingBox()
      assert(box.y >= 0 && box.y + box.height <= height, 'landscape browser in viewport')
      await page.keyboard.press('Escape')
    }
  },

  async 'dragging leaves search closed and Escape releases a captured pointer'(app) {
    const { page } = app
    await app.goto('?edition=bubble')
    await waitFor(page, 'orb')
    assertEqual(await page.title(), 'Bubble', 'new tab title')
    assert(await page.locator('.halo-water').isVisible(), 'water layer present')
    const shell = page.locator('.halo [data-halo]')
    const begin = async () => {
      await page.mouse.move(640, 400)
      await page.mouse.down()
      await page.mouse.move(370, 300, { steps: 4 })
      assertEqual(await shell.getAttribute('data-drag'), 'true', 'bubble follows pointer')
      assert((await shell.boundingBox()).x < 380, 'moved away from the centre')
    }
    await begin()
    await page.keyboard.press('Escape')
    assertEqual(await shell.getAttribute('data-drag'), null, 'released without waiting for pointerup')
    await page.mouse.up()
    await page.waitForFunction(() => !document.querySelector('[data-halo]').style.translate)
    await begin()
    await page.mouse.up()
    await waitFor(page, 'orb')
    await page.keyboard.type('water')
    assertEqual(await app.query(), 'water', 'typing interrupts the return')
    await page.keyboard.press('Escape')
    await waitFor(page, 'orb')
  },

  async 'rapid typing, Escape and Shift keep one surface and every keystroke'(app) {
    const { page } = app
    await app.goto(path)
    const original = await waitFor(page, 'orb')
    await page.keyboard.type('A')
    assertEqual(await app.query(), 'A', 'first letter while collapsed')
    await page.keyboard.press('Escape')
    await page.keyboard.press('Shift')
    await waitFor(page, 'sites')
    await page.keyboard.press('Escape')
    await page.keyboard.type('5kg in lb')
    await waitFor(page, 'search')
    await page.waitForSelector('.halo [data-type=unit]', { timeout: 2000 })
    assertEqual(await app.query(), '5kg in lb', 'typing after interrupted close')
    await page.keyboard.press('Escape')
    await waitFor(page, 'orb')
    assert(await original.evaluate(node => node.isConnected && node.dataset.halo === 'orb'), 'original surface restored')
    assertEqual(await app.query(), '', 'query cleared')
  },

  async 'the engine chooser and AI panel return to search without dropping the query'(app) {
    const { page } = app
    await app.goto(path)
    await page.click('.halo-orb')
    await waitFor(page, 'bar')
    assertEqual(await focused(page), 'chevron-query', 'bar focuses the field')
    await page.keyboard.type('coffee')
    await page.click('.engine-btn')
    await waitFor(page, 'engines')
    await page.keyboard.press('Escape')
    await waitFor(page, 'search')
    await page.locator('.command-actions button').filter({ hasText: 'Ask AI' }).click()
    await waitFor(page, 'ai')
    await page.keyboard.press('Escape')
    await waitFor(page, 'search')
    assertEqual(await app.query(), 'coffee', 'query preserved')
    await page.keyboard.press('Escape')
    await waitFor(page, 'orb')
  },

  async 'a backdrop choice closes the gallery and persists on a fresh start page'(app) {
    const { page } = app
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await app.goto(path)
    await openGallery(page)
    const current = await selectedScene(page)
    const scenes = page.locator('.halo-scene')
    assert(current >= 0 && await scenes.count() >= 3, 'several scenes and a marked selection')
    const next = current === 0 ? 1 : 0
    await scenes.nth(next).click()
    await waitFor(page, 'orb')
    await app.goto()
    await waitFor(page, 'orb')
    await openGallery(page)
    assertEqual(await selectedScene(page), next, 'remembered backdrop')
    await page.keyboard.press('Escape')
    await waitFor(page, 'orb')
    const looping = await page.evaluate(() => document.getAnimations().some(a => a.effect.getTiming().iterations === Infinity))
    assert(!looping, 'reduced motion stops continuous animation')
  },

  async 'touch starts without the keyboard and a tap exposes search and pinned sites'(app) {
    const context = await app.context.browser().newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true })
    try {
      await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => route.abort())
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', e => errors.push(e.message))
      await page.goto(app.baseUrl + path)
      await waitFor(page, 'orb')
      assert(await focused(page) !== 'chevron-query', 'no keyboard on load')
      await page.tap('.halo-orb')
      await waitFor(page, 'bar')
      assertEqual(await focused(page), 'chevron-query', 'tap focuses the field')
      await page.setViewportSize({ width: 360, height: 380 })
      await page.tap('.sites-btn')
      await waitFor(page, 'sites')
      await page.locator('[data-menu-filter]').fill('telegram')
      await page.waitForSelector('.halo [data-macro=Telegram]', { timeout: 2000 })
      assertEqual(errors.join(), '', 'touch page errors')
    } finally {
      await context.close()
    }
  },

  async 'the fourth preview opens Bubble, and the bar can switch back'(app) {
    const { page } = app
    await app.goto('?edition=horizon')
    await page.click('.edition-switch')
    await page.locator('.switcher-list button').filter({ hasText: 'Bubble' }).click()
    await waitFor(page, 'orb')
    await page.keyboard.press('Enter')
    await waitFor(page, 'bar')
    await page.click('.edition-switch')
    await page.locator('.switcher-list button').filter({ hasText: 'Signal' }).click()
    await page.waitForSelector('.signal .command-bar', { timeout: 2000 })
  }
}
