import { describe, expect, it, vi } from 'vitest'
import { createFish, fishPose, route } from './fish'
import { drawFish } from './fins'

vi.mock('./fins', () => ({ drawFish: vi.fn(), drawBubble: vi.fn() }))

function clearance(width, height) {
  const path = route(width, height)
  const radius = Math.min(158, Math.max(94, .16 * Math.min(width, height)))
  let gap = Infinity
  for (let t = 0; t < 40; t += .125) {
    const a = fishPose(path, t, false), b = fishPose(path, t, true)
    gap = Math.min(gap, Math.hypot(a.x - b.x, a.y - b.y) - 17 * (a.size + b.size))
    const check = (x, y, r) => {
      gap = Math.min(gap, Math.min(x, y, width - x, height - y) - r,
        Math.hypot(x - width / 2, y - height / 2) - radius - r)
    }
    for (const { x, y, size, turn, tilt } of [a, b]) {
      check(x, y, 17 * size)
      check(x - 24 * size * turn, y - 24 * size * tilt, 9 * size)
    }
  }
  return gap
}

describe('Fish in the pond', () => {
  it.each([[320, 320], [390, 844], [844, 390], [540, 460], [1366, 768], [2560, 1080]])(
    'keeps both fish inside the pond and clear of the resting bubble at %i × %i',
    (w, h) => expect(clearance(w, h)).toBeGreaterThan(0)
  )

  it('speeds up at a passing ripple and freezes both fish in their starting poses in still mode', () => {
    const paint = createFish()
    const path = route(1280, 800)
    const ctx = { save() {}, restore() {}, globalAlpha: 1 }
    const leader = fishPose(path, 0, false)
    const activity = { x: leader.x / 1280, y: leader.y / 800, impact: 1, open: 0 }
    const frame = t => paint(ctx, 1280, 800, t, 0, activity)
    frame(.03)
    frame(.06)
    expect(drawFish.mock.calls.at(-2)[2]).toBeGreaterThan(.06)
    activity.still = true
    frame(3)
    expect(drawFish.mock.calls.at(-2)[1]).toEqual(leader)
    expect(drawFish.mock.calls.at(-1)[1]).toEqual(fishPose(path, 0, true))
  })
})
