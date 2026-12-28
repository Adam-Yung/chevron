import { describe, expect, it, vi } from 'vitest'
import { createGaze, sightline } from './gaze'

describe('Frog eyes', () => {
  it('looks straight ahead at the midpoint, and follows movement nearby', () => {
    expect(sightline({ x: 160, y: 100 })).toEqual({ x: 0, y: 0 })
    const near = sightline({ x: 200, y: 60 })
    expect(near.x).toBeGreaterThan(0)
    expect(near.y).toBeLessThan(0)
    expect(sightline({ x: 220, y: 40 }).x).toBeGreaterThan(near.x)
  })

  it('keeps the pupils inside the whites even at the far corners', () => {
    for (const x of [-5000, 160, 5000]) {
      for (const y of [-3000, 100, 3000]) {
        const pupil = sightline({ x, y })
        expect(Math.hypot(pupil.x / 6.2, pupil.y / 5.8)).toBeLessThan(1)
      }
    }
  })

  it('leaves a touch-only or inactive pointer at rest without reading SVG geometry', () => {
    const eyes = { getScreenCTM: vi.fn() }
    const gaze = createGaze(eyes)
    gaze.follow({ pointerType: 'touch', clientX: 80, clientY: 10 })
    gaze.update(true)
    gaze.follow({ pointerType: 'mouse', clientX: 43, clientY: 12 })
    gaze.follow({ pointerType: 'mouse', clientX: 164, clientY: 200 })
    expect(eyes.getScreenCTM).not.toHaveBeenCalled()
    gaze.update()
    expect(eyes.getScreenCTM).toHaveBeenCalledOnce()
  })
})
