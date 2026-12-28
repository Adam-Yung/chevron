import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSplash } from './splash'

afterEach(() => vi.restoreAllMocks())

function mount() {
  const root = document.createElement('main')
  const ctx = {
    setTransform: vi.fn(), clearRect: vi.fn(), save: vi.fn(), restore: vi.fn(),
    beginPath: vi.fn(), arc: vi.fn(), ellipse: vi.fn(), moveTo: vi.fn(), stroke: vi.fn(),
    fill: vi.fn(), bezierCurveTo: vi.fn(), quadraticCurveTo: vi.fn(),
    translate: vi.fn(), rotate: vi.fn(), scale: vi.fn()
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx)
  return { root, ctx, splash: createSplash(root) }
}

describe('frog landing', () => {
  it('centres each burst on its own contact and scales its depth for the landing surface', () => {
    const { root, ctx, splash } = mount()
    for (const [x, y, scale, home] of [[432, 122, .34, false], [300, 488, 1, true]]) {
      splash.land({ x, y }, scale, home)
      expect(root.children).toHaveLength(1)
      const canvas = root.firstChild
      const [sx, , , sy, dx, dy] = ctx.setTransform.mock.lastCall
      const projectedX = dx * parseFloat(canvas.style.width) / canvas.width
      const projectedY = dy * parseFloat(canvas.style.height) / canvas.height
      expect(projectedX + parseFloat(canvas.style.left)).toBeCloseTo(x)
      expect(projectedY + parseFloat(canvas.style.top)).toBeCloseTo(y)
      expect(canvas.style.pointerEvents).toBe('none')
      expect(sx).toBeGreaterThan(0)
      expect(sy).toBeGreaterThan(0)
      ctx.ellipse.mockClear()
      splash.draw(.23)
      const [,, radius, depth] = ctx.ellipse.mock.calls[0]
      expect(radius).toBeGreaterThan(40)
      expect(depth > 10).toBe(home)
    }
  })

  it('finishes on the water clock, fades early on interruption and cancels immediately for stillness', () => {
    const { root, splash } = mount()
    const land = () => splash.land({ x: 401, y: 104 }, .51, false)
    land()
    splash.draw(.45)
    expect(root.children).toHaveLength(1)
    splash.draw(.45)
    expect(root.children).toHaveLength(0)
    land()
    splash.draw(.07)
    splash.release()
    splash.draw(.06)
    expect(root.children).toHaveLength(1)
    splash.draw(.08)
    expect(root.children).toHaveLength(0)
    land()
    splash.clear()
    splash.draw(.02)
    expect(root.children).toHaveLength(0)
  })
})
