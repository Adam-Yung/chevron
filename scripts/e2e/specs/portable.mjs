// The normal build opens Horizon. The optional Halo build is served as a single copied file in CI.
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { assertEqual } from '../lib/app.mjs'

export default {
  async 'halo file opens directly from disk and can switch layouts'(app) {
    const bundled = join(app.dist, 'Halo.html')
    const file = existsSync(bundled) ? pathToFileURL(bundled) : pathToFileURL(join(app.dist, 'index.html'))
    if (!existsSync(bundled)) file.searchParams.set('edition', 'halo')
    const page = await app.context.newPage()
    const errors = []
    const requests = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('request', req => { if (!req.isNavigationRequest()) requests.push(req.url().slice(0, 64)) })
    await page.goto(file.href)
    await page.waitForSelector('.halo [data-halo=orb]', { timeout: 4000 })
    await page.waitForFunction(() => document.querySelector('.halo-orb canvas')?.width === 320, null, { timeout: 3000 })
    await page.click('.halo-orb')
    await page.click('.edition-switch')
    await page.locator('.switcher-list button').filter({ hasText: 'Horizon' }).click()
    await page.waitForSelector('.horizon')
    await page.reload()
    await page.waitForSelector('.horizon', { timeout: 3000 })
    assertEqual(errors.join(), '', 'browser errors')
    assertEqual(requests.join(), '', 'external resources')
    await page.close()
  }
}
