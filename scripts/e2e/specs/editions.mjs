// The same commands should work on each start page, including when the layout changes mid-query.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { assert, assertEqual } from '../lib/app.mjs'

const pages = ['horizon', 'folio', 'signal']
const field = 'textarea[role=combobox]'
const current = page => page.locator('.app').getAttribute('data-edition')
const select = async (page, name) => {
  await page.click('[aria-label="Switch start page"]')
  await page.locator('.switcher-list button').filter({ hasText: name }).click()
  await page.waitForSelector(`.app[data-edition=${name.toLowerCase()}]`, { timeout: 2000 })
}

async function checkSearch(app, edition) {
  await app.goto('?edition=' + edition)
  const { page } = app
  await page.keyboard.type('5kg in lb')
  await page.waitForSelector('[data-type=unit]', { timeout: 2000 })
  await page.keyboard.press('Escape')
  await page.keyboard.press('Shift')
  await page.locator('[data-menu-filter]').fill('telegram')
  await page.waitForSelector('.catalog [data-focused][data-macro=Telegram]', { timeout: 2000 })
  await page.keyboard.press('Escape')
  assertEqual(await app.view(), 'macros', 'clearing a filter keeps the menu open')
  await page.keyboard.press('Escape')
  await app.waitView('idle')
  await page.keyboard.type('gh')
  assertEqual(await app.query(), 'gh', 'left menu cleanly')
}

async function checkViewport(page, width, height) {
  await page.setViewportSize({ width, height })
  const clipped = await page.evaluate(() => {
    const elements = document.querySelectorAll('.home-brand, .edition-switch, .preferences, .command-bar, .sites-btn, .pin')
    return [...elements].filter(el => {
      const r = el.getBoundingClientRect()
      return r.width && (r.top < -1 || r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)
    }).map(el => el.className)
  })
  assertEqual(clipped.join(), '', `clipped controls at ${width}x${height}`)
}

export default {
  async 'the single HTML file needs neither sidecars nor persistent storage'(app) {
    const page = await app.context.newPage()
    const requests = []
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.route('**/*', route => {
      requests.push(route.request().url().slice(0, 80))
      return route.abort()
    })
    // about:blank, with an opaque origin. The script must also work where storage access throws.
    await page.setContent(await readFile(join(app.dist, 'index.html'), 'utf8'))
    await page.waitForSelector(field, { timeout: 2500 })
    await page.click('.halo-orb')
    for (const name of ['Folio', 'Signal', 'Horizon']) await select(page, name)
    await page.waitForFunction(() => document.querySelector('.h-sky img')?.naturalWidth > 0, null, { timeout: 2000 })
    assertEqual(requests.length, 0, 'single-file resource requests')
    assertEqual(errors.join(), '', 'page errors')
    await page.close()
  },
  async 'switching pages retains the query and the chosen layout survives a reload'(app) {
    const { page } = app
    await page.click('.halo-orb')
    await select(page, 'Horizon')
    await page.keyboard.type('coffee')
    for (const name of ['Signal', 'Horizon', 'Folio']) {
      await select(page, name)
      assertEqual(await app.query(), 'coffee', 'query kept')
      assertEqual(await page.evaluate(() => document.activeElement.id), 'chevron-query', 'focus restored')
    }
    await page.reload()
    await page.waitForSelector(field)
    assertEqual(await current(page), 'folio', 'page persisted')
  },
  async 'all three support answers, touch filtering, Escape and immediate typing'(app) {
    for (const edition of pages) await checkSearch(app, edition)
  },
  async 'paging sites with buttons and keys keeps Enter on the visible page'(app) {
    const { page } = app
    await app.goto('?edition=horizon')
    await page.click('.sites-btn')
    const focused = name => page.waitForSelector(`.catalog [data-focused][data-macro=${name}]`, { timeout: 2000 })
    await page.click('.catalog .splide__arrow--next')
    await focused('Instagram')
    await page.keyboard.press('ArrowLeft')
    await focused('Translate')
    await page.keyboard.press('ArrowRight')
    await focused('Instagram')
    await page.click('.catalog .splide__arrow--prev')
    await focused('YouTube')
    await page.click('.catalog .splide__arrow--next')
    await page.keyboard.press('Enter')
    await page.waitForSelector('#outside', { timeout: 2500 })
    assert(app.navigations.at(-1).url.includes('instagram.com'), 'first site on the second page opened')
  },
  async 'selecting an engine updates the destination, dismissing keeps the current engine'(app) {
    const { page } = app
    await app.goto('?edition=horizon')
    await page.click('.engine-btn')
    await page.locator('.engine-list button').filter({ hasText: 'DuckDuckGo' }).click()
    await page.keyboard.type('coffee')
    assertEqual(await page.locator('.command-actions button').first().innerText(), 'Search with DuckDuckGo', 'destination')
    await page.click('.engine-btn')
    await page.keyboard.press('Escape')
    assertEqual(await app.query(), 'coffee', 'query kept')
    await page.keyboard.press('Enter')
    await page.waitForSelector('#outside')
    assert(app.navigations.at(-1).url.includes('duckduckgo.com'), 'engine used')
  },
  async 'on a short screen, copy feedback leaves the field visible and covered controls are inert'(app) {
    const { page } = app
    await app.goto('?edition=horizon')
    await page.setViewportSize({ width: 390, height: 357 })
    await page.keyboard.type('2+2')
    await page.locator('.command-actions button').filter({ hasText: 'Copy answer' }).click()
    const toast = await page.waitForSelector('.app > [role=status] span', { timeout: 2000 })
    const bar = await page.locator('.command-bar').boundingBox()
    assert((await toast.boundingBox()).y > bar.y + bar.height, 'notice below input')
    assert(await page.locator('.h-footer').evaluate(el => el.inert), 'landscape controls hidden while typing')
    await page.keyboard.press('Escape')
    await app.waitView('idle')
    assert(!(await page.locator('.h-footer').evaluate(el => el.inert)), 'landscape controls available again')
  },
  async 'Horizon remembers scenes and leaves clock mode on the first typed key'(app) {
    const { page } = app
    await app.goto('?edition=horizon')
    await page.click('[aria-label="Next landscape"]')
    await page.reload()
    await page.waitForSelector('.horizon[data-scene=alps]', { timeout: 2000 })
    await page.click('[aria-label="Clock only"]')
    await page.keyboard.type('Go')
    assertEqual(await app.query(), 'Go', 'first key kept')
    await page.keyboard.press('Escape')
    await page.click('[aria-label="Clock only"]')
    await page.keyboard.press('Escape')
    assertEqual(await page.locator('.h-quiet').getAttribute('aria-pressed'), 'false', 'clock mode exited')
  },
  async 'Signal timer and waveform controls resume after a reload'(app) {
    const { page } = app
    await app.goto('?edition=signal')
    await page.click('[aria-label="Start 25 minute focus timer"]')
    await page.click('[aria-label="Pause focus timer"]')
    await page.click('[aria-label="Pause waveform"]')
    await page.reload()
    await page.click('[aria-label="Play waveform"]', { timeout: 3000 })
    await page.click('[aria-label="Resume focus timer"]', { timeout: 3000 })
    await page.click('[aria-label="End focus timer"]')
    await page.waitForSelector('[aria-label="Start 25 minute focus timer"]')
  },
  async 'Folio keeps a chosen ink after switching layouts'(app) {
    const { page } = app
    await app.goto('?edition=folio')
    await page.click('[aria-label=Indigo]')
    await select(page, 'Signal')
    await select(page, 'Folio')
    assertEqual(await page.locator('.folio').getAttribute('data-ink'), 'Indigo', 'ink persisted')
  },
  async 'desktop, tablet, landscape and mobile have no controls off screen in reduced motion'(app) {
    const { page } = app
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const edition of pages) {
      await app.goto('?edition=' + edition)
      await page.evaluate(() => document.fonts.ready)
      for (const size of [[1440, 900], [1024, 768], [844, 390], [768, 1024], [390, 844], [320, 568]]) {
        await checkViewport(page, ...size)
      }
      await app.settle(100)
      assertEqual(await page.evaluate(() => document.getAnimations().filter(a => a.effect.getTiming().iterations === Infinity).length), 0, 'continuous motion')
    }
  }
}
