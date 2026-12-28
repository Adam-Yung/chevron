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

// Measure each pupil inside its own eye so a blink, breath or smaller perch
// cannot pass as a change in gaze. Directions are up-left, neutral, down-right.
const facing = direction => {
  const eyes = [...document.querySelectorAll('.pond-eye')]
  return eyes.length === 2 && eyes.every(eye => {
    const white = eye.querySelector(':scope > ellipse').getBoundingClientRect()
    const pupil = eye.querySelector('.pond-pupil').getBoundingClientRect()
    const x = (pupil.x + pupil.width / 2 - white.x) / white.width - .5
    const y = (pupil.y + pupil.height / 2 - white.y) / white.height - .5
    return direction ? x * direction > .04 && y * direction > .04 : Math.hypot(x, y) < .025
  })
}

export default {
  async 'only the orb is visible at rest and the shape fits short and tall screens'(app) {
    const { page } = app
    await app.goto(path)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const shell = page.locator('.halo [data-halo]')
    for (const [width, height] of [[1440, 900], [390, 844], [844, 390], [320, 568]]) {
      await page.setViewportSize({ width, height })
      await waitFor(page, 'orb')
      await page.waitForFunction(() => !!document.querySelector('.pond-mascot svg') && document.querySelector('.halo-water')?.width === innerWidth)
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
      assert((await page.locator('[data-dock=scenes] .pond-friend').boundingBox()).y > 0, 'frog sits above backdrops')
      assert(box.y >= 0 && box.y + box.height <= height, 'landscape browser in viewport')
      await page.keyboard.press('Escape')
    }
  },

  async 'water follows the rendered shell, and taps and typing strike their local edges'(app) {
    const { page } = app
    await page.addInitScript(() => {
      // The last path in each water frame is the continuous waterline.
      const roundRect = CanvasRenderingContext2D.prototype.roundRect
      CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radius) {
        if (this.canvas.classList.contains('halo-water')) {
          window.waterline = { x, y, w, h, r: radius.x }
        }
        return roundRect.apply(this, arguments)
      }
    })
    await app.goto('?edition=bubble')
    await page.evaluate(() => {
      document.querySelector('.halo').addEventListener('pond-impact', e => {
        if (e.detail.kind !== 'land') window.impact = e.detail
      })
    })
    const checkLine = async mode => {
      await waitFor(page, mode)
      await page.waitForFunction(() => {
        const shell = document.querySelector('[data-halo]')
        const { left, top } = document.querySelector('.halo').getBoundingClientRect()
        const { x, y, width, height } = shell.getBoundingClientRect()
        const corner = Math.min(parseFloat(getComputedStyle(shell).borderTopLeftRadius), height / 2)
        const line = window.waterline
        if (!line || shell.getAnimations().length) return false
        const gap = (line.w - width) / 2
        const distances = [x - left - line.x, y - top - line.y, (line.h - height) / 2, line.r - corner]
        return gap > 0 && distances.every(n => Math.abs(n - gap) < 1)
      }, null, { timeout: 4000 })
    }
    await checkLine('orb')
    await page.mouse.click(120, 460)
    const tap = await page.evaluate(() => window.impact)
    assertEqual(tap.kind, 'tap', 'pond responds at the point of contact')
    assert(Math.abs(tap.x * 1280 - 120) < 1 && Math.abs(tap.y * 800 - 460) < 1, 'off-centre tap')
    await page.keyboard.press('Enter')
    await checkLine('bar')
    await page.keyboard.type('2')
    await checkLine('search')
    const typing = await page.evaluate(() => window.impact)
    assertEqual(typing.kind, 'type', 'keystroke makes a wave')
    assert(typing.x < .45, 'the first letter lands on the input side')
    await page.keyboard.press('Escape')
    await page.keyboard.press('Shift')
    await checkLine('sites')
  },

  async 'both pupils follow the pointer on the pad and search rim, then rest on leave or reduced motion'(app) {
    const { page } = app
    await app.goto('?edition=bubble')
    const look = async (x, y, direction) => {
      await page.mouse.move(x, y)
      await page.waitForFunction(facing, direction, { timeout: 3000 })
    }
    await look(300, 60, -1)
    await look(990, 710, 1)
    await look(-1, -1, 0)
    await page.keyboard.type('2')
    await page.waitForSelector('[data-halo=search]:not([data-hop])')
    await look(670, 65, -1)
    await look(910, 310, 1)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(facing, 0, { timeout: 3000 })
    await page.mouse.move(330, 30)
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    assert(await page.evaluate(facing, 0), 'reduced motion keeps the pupils centered')
  },

  async 'the magnifying glass turns in the hand, centers over the eye and lowers on leave'(app) {
    const { page } = app
    await app.goto('?edition=bubble')
    await page.evaluate(() => {
      window.armMotion = []
      document.querySelector('.pond-shoulder').addEventListener('transitionrun', e => {
        if (e.target === e.currentTarget) window.armMotion.push(e.propertyName)
      })
    })
    await page.mouse.move(640, 400)
    await page.waitForFunction(() => {
      const lens = document.querySelector('.pond-loupe > circle').getBoundingClientRect()
      const eye = document.querySelector('.pond-eye:last-child > ellipse').getBoundingClientRect()
      const dx = lens.x + lens.width / 2 - eye.x - eye.width / 2
      const dy = lens.y + lens.height / 2 - eye.y - eye.height / 2
      return lens.width > 25 && Math.hypot(dx, dy) < 1
    }, null, { timeout: 4000 })
    await page.mouse.move(100, 120)
    await page.waitForFunction(() => document.querySelector('.pond-loupe > circle').getBoundingClientRect().width < 1)
    assert((await page.evaluate(() => window.armMotion.length)) >= 2, 'both directions interpolate the arm')
  },

  async 'typing lands the frog on the search rim once and Escape splashes down inside the bubble'(app) {
    const { page } = app
    await app.goto('?edition=bubble')
    await page.evaluate(() => {
      const shell = document.querySelector('[data-halo]')
      const frog = document.querySelector('.pond-mascot .pond-frog')
      window.landings = []
      document.querySelector('.halo').addEventListener('pond-land', ({ detail }) => {
        // Measure at impact, before the squash and rebound finish.
        const splash = document.querySelector('.pond-splash')
        window.landings.push({
          ...detail, shell: shell.getBoundingClientRect().toJSON(),
          frog: frog.getBoundingClientRect().toJSON(), splash: splash?.getBoundingClientRect().toJSON()
        })
      })
    })
    const settled = count => page.waitForFunction(n =>
      window.landings.length >= n && !document.querySelector('[data-hop]'), count, { timeout: 5000 })
    await page.keyboard.type('2+2')
    await settled(1)
    assertEqual(await app.query(), '2+2', 'the hop never blocks typing')
    await page.keyboard.press('Escape')
    await settled(2)
    const landings = await page.evaluate(() => window.landings)
    assertEqual(landings.map(p => p.home).join(), 'false,true', 'one splash per landing')
    for (const { x, y, frog, splash } of landings) {
      assert(x > frog.left && x < frog.right, 'splash centred under the frog')
      assert(Math.abs(y - frog.bottom) < frog.height * .2, 'splash at the feet')
      assert(splash && Math.abs(splash.left + splash.width / 2 - x) < 2, 'water effect aligned with impact')
      assert(y > splash.top && y < splash.bottom, 'splash covers the contact point')
    }
    const [rim, pad] = landings
    assert(Math.abs(rim.y - rim.shell.top) < 8, 'first landing touches the raised search bar')
    assert(rim.x > rim.shell.left + rim.shell.width / 2 && rim.x < rim.shell.right, 'perch on the right side of the bar')
    assert(pad.y > pad.shell.top + pad.shell.height / 2 && pad.y < pad.shell.bottom, 'return lands on the pad')
    assertEqual(await app.query(), '', 'Escape clears search')
  },

  async 'Escape during takeoff cancels the unfinished search landing'(app) {
    const { page } = app
    await app.goto('?edition=bubble')
    await page.evaluate(() => {
      const shell = document.querySelector('[data-halo]')
      window.landings = []
      document.querySelector('.halo').addEventListener('pond-land', e => window.landings.push(e.detail.home))
      // Interrupt the first frame in the browser, regardless of the speed of the test runner.
      const observe = new MutationObserver(() => {
        if (!shell.hasAttribute('data-hop')) return
        observe.disconnect()
        requestAnimationFrame(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })))
      })
      observe.observe(shell, { attributes: true, attributeFilter: ['data-hop'] })
    })
    await page.keyboard.type('a')
    await page.waitForSelector('[data-halo=orb]:not([data-hop])', { timeout: 5000 })
    assertEqual(await app.query(), '', 'the first key can be interrupted')
    assertEqual(await page.evaluate(() => window.landings.join()), 'true', 'only the final destination splashes')
  },

  async 'both bees plant their feet on two blossoms, fold their wings and take off again'(app) {
    const { page } = app
    await app.goto('?edition=bubble')
    await page.waitForSelector('.pond-north .pond-bee')
    const visits = [
      ['north', 4, 300.4, 91.5], ['north', 11.3, 117, 127],
      ['south', 5, 92.4, 250.3], ['south', 14, 178.6, 152.7]
    ]
    for (const [side, t, x, y] of visits) {
      const bee = page.locator('.pond-' + side + ' .pond-bee')
      const [land, rest, leave] = await bee.evaluate((el, start) => {
        const motion = el.getAnimations({ subtree: true })
        motion.forEach(a => a.pause())
        return [start, start + 1.3, start + 3.5].map(seconds => {
          motion.forEach(a => { a.currentTime = seconds * 1000 })
          const body = el.querySelector('.bee-hover')
          const bed = el.ownerSVGElement.getScreenCTM().inverse()
          const feet = new DOMPoint(0, 17).matrixTransform(bed.multiply(body.getScreenCTM()))
          return { x: feet.x, y: feet.y, wing: getComputedStyle(el.querySelector('.bee-near')).transform }
        })
      }, t)
      assert(Math.hypot(land.x - x, land.y - y) < 2, 'feet meet the flower centre')
      assert(Math.hypot(rest.x - land.x, rest.y - land.y) < .1, 'the bee stays on the flower')
      assertEqual(rest.wing, land.wing, 'wings folded during the visit')
      assert(Math.hypot(leave.x - land.x, leave.y - land.y) > 8, 'the bee flies away')
    }
  },

  async 'bees visit both flower beds, lift on tap and settle with reduced motion'(app) {
    const { page } = app
    await app.goto('?edition=bubble')
    const bees = page.locator('.pond-bee')
    await page.waitForSelector('.pond-south .pond-bee')
    assertEqual(await bees.count(), 2, 'one visitor per flower bed')
    const flying = () => bees.evaluateAll(nodes => nodes.every(node =>
      node.getAnimations().some(a => a.playState === 'running' && a.animationName.startsWith('visit-'))))
    assert(await flying(), 'both flight paths are active')
    const near = page.locator('.pond-north .bee-lift')
    const tap = async () => {
      const box = await near.boundingBox()
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    }
    await tap()
    const pollen = () => page.locator('.bee-pollen').evaluateAll(els => els.flatMap(el => el.getAnimations()).length)
    assertEqual(await pollen(), 1, 'only the nearest bee sheds pollen')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() => !document.querySelector('.pond-bee').getAnimations({ subtree: true }).length)
    await tap()
    assertEqual(await pollen(), 0, 'still mode keeps the bees at rest')
    assert(!await flying(), 'flight is stopped')
    await waitFor(page, 'orb')
  },

  async 'a tap wakes the second frog and reduced motion settles the entire pond'(app) {
    const { page } = app
    await app.goto('?edition=bubble')
    const frog = await page.locator('.pond-napping').boundingBox()
    const tap = () => page.mouse.click(frog.x + frog.width / 2, frog.y + frog.height / 2)
    await tap()
    await page.waitForSelector('.pond-sleeper[data-awake] .pond-heart', { timeout: 1500 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForSelector('.pond-sleeper[data-awake]', { state: 'detached' })
    await tap()
    assertEqual(await page.locator('.pond-sleeper[data-awake]').count(), 0, 'no animation on new taps')
    assertEqual(await page.locator('.pond-leaf').evaluateAll(els => els.flatMap(el => el.getAnimations()).length), 0, 'no delayed leaf motion')
    await page.evaluate(() => {
      window.hops = 0
      document.querySelector('.halo').addEventListener('pond-land', () => window.hops++)
      new MutationObserver(() => window.hops++).observe(document.querySelector('[data-halo]'),
        { attributes: true, attributeFilter: ['data-hop'] })
    })
    await page.keyboard.type('2')
    await waitFor(page, 'search')
    await page.keyboard.press('Escape')
    await waitFor(page, 'orb')
    assertEqual(await page.evaluate(() => window.hops), 0, 'reduced motion skips both the flight and the splash')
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

  async 'one frog hops across Shift pages, settings and macro tabs and follows the cursor above the dialog'(app) {
    const { page } = app
    await app.goto(path)
    const original = await page.locator('.pond-friend').elementHandle()
    await page.evaluate(() => {
      window.contacts = []
      document.querySelector('.halo').addEventListener('pond-land', ({ detail }) => {
        const dialog = document.querySelector('[role=dialog]')
        const panel = dialog || document.querySelector('[data-halo]')
        const splash = document.querySelector('.pond-splash')
        window.contacts.push({
          dock: document.querySelector('.pond-perch').dataset.dock,
          onRim: Math.abs(detail.y - panel.getBoundingClientRect().top) < 1,
          splash: !!splash && (!dialog || splash.parentElement.matches('.app'))
        })
      })
    })
    const perch = async dock => {
      await page.waitForFunction(d => document.querySelector('.pond-perch')?.dataset.dock === d &&
        !document.querySelector('[data-hop]') && window.contacts.at(-1)?.dock === d, dock, { timeout: 6000 })
      const contact = await page.evaluate(() => window.contacts.at(-1))
      assert(contact.onRim && contact.splash, 'splash at the feet on the visible rim')
      const box = await original.boundingBox()
      assert(box && box.y > 0 && box.height > 25, 'original frog remains in view')
      return box.x
    }
    await page.keyboard.press('Shift')
    await page.waitForSelector('.catalog .splide__arrow--next')
    const first = await perch('sites')
    await page.click('.catalog .splide__arrow--next')
    assert(await perch('sites') > first + 100, 'page change moves the frog to the other side')
    await page.keyboard.press('Escape')
    await page.keyboard.press('Enter')
    await page.click('.preferences')
    const general = await perch('dialog')
    await page.mouse.move(1100, 730)
    await page.waitForFunction(facing, 1)
    await page.click('#settings-tab-macros')
    const macros = await perch('dialog')
    assert(macros > general, 'settings tab moves the frog')
    await page.click('#macro-tab-engines')
    assert(await perch('dialog') > macros, 'the nested editor has its own stops')
    await page.keyboard.press('Escape')
    await page.waitForSelector('.pond-mascot .pond-friend')
    assert(await original.evaluate(node => node.isConnected), 'same frog returns through the backdrop')
  },

  async 'shortcuts and layout chooser keep the frog in view on small screens with motion off'(app) {
    const { page } = app
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await app.goto(path)
    for (const tool of ['.shortcuts', '.edition-switch']) {
      await page.keyboard.press('Enter')
      await page.click(tool)
      await page.waitForSelector('.pond-perch[data-dock=dialog] .pond-friend')
      for (const [width, height] of [[390, 844], [568, 320]]) {
        await page.setViewportSize({ width, height })
        await page.waitForFunction(() => {
          const frog = document.querySelector('.pond-friend').getBoundingClientRect()
          const panel = document.querySelector('[role=dialog]').getBoundingClientRect()
          const feet = document.querySelector('.pond-perch').getBoundingClientRect()
          return frog.top > 0 && frog.bottom < panel.top + 10 && Math.abs(feet.top - panel.top) < 1
        })
        assertEqual(await page.locator('[data-hop], .pond-splash').count(), 0, 'no flight or splash')
      }
      await page.keyboard.press('Escape')
      await waitFor(page, 'orb')
    }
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
    await page.waitForSelector('[data-dock=engines] .pond-friend')
    await page.keyboard.press('Escape')
    await waitFor(page, 'search')
    await page.locator('.command-actions button').filter({ hasText: 'Ask AI' }).click()
    await waitFor(page, 'ai')
    await page.waitForSelector('[data-dock=ai] .pond-friend')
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
