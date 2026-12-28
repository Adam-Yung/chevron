import { afterEach, describe, expect, it, vi } from 'vitest'
import { caretPoint, edgePoint, expand, readContour } from './contour'
import { createRipples } from './ripples'

const orb = { x: 60, y: 90, w: 150, h: 150, rx: 75, ry: 75 }
const pill = { x: 90, y: 116, w: 580, h: 68, rx: 34, ry: 34 }
const panel = { x: 120, y: 80, w: 520, h: 290, rx: 28, ry: 28 }

afterEach(() => vi.unstubAllGlobals())

describe('rendered waterline', () => {
  it('measures the animated box relative to its pond and applies the CSS corner overlap rule', () => {
    const shell = {
      offsetWidth: 250, offsetHeight: 90,
      getBoundingClientRect: () => ({ left: 57, top: 78, width: 300, height: 72 })
    }
    const pond = { left: 7, top: 8 }
    vi.stubGlobal('getComputedStyle', () => ({ borderTopLeftRadius: '100px' }))
    expect(readContour(shell, pond)).toEqual({ x: 50, y: 70, w: 300, h: 72, rx: 54, ry: 36 })
    vi.stubGlobal('getComputedStyle', () => ({ borderTopLeftRadius: 'calc(10% + 5px) 25%' }))
    expect(readContour(shell, pond)).toEqual({ x: 50, y: 70, w: 300, h: 72, rx: 36, ry: 18 })
  })

  it('expands without losing straight sections or drifting from a moving origin', () => {
    for (const shape of [orb, pill, panel]) {
      const { x, y, w, h, rx, ry } = expand(shape, 22)
      expect(w - rx * 2).toBe(shape.w - shape.rx * 2)
      expect(h - ry * 2).toBe(shape.h - shape.ry * 2)
      expect(x + w / 2).toBe(shape.x + shape.w / 2)
      expect(y + h / 2).toBe(shape.y + shape.h / 2)
    }
  })

  it('keeps a fractional circle round through a nonuniform squash', () => {
    const shell = {
      offsetWidth: 218, offsetHeight: 218,
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 222, height: 210 })
    }
    vi.stubGlobal('getComputedStyle', () => ({ width: '217.6px', height: '217.6px', borderTopLeftRadius: '108.8px' }))
    const { rx, ry } = readContour(shell, { left: 0, top: 0 })
    expect(rx).toBeCloseTo(111)
    expect(ry).toBeCloseTo(105)
  })

  it('projects controls onto the correct side or curved corner', () => {
    expect(edgePoint(panel, { x: 635, y: 121 })).toEqual({ x: 640, y: 121 })
    expect(edgePoint(panel, { x: 320, y: 359 })).toEqual({ x: 320, y: 370 })
    const p = edgePoint(pill, { x: 94, y: 120 })
    expect(Math.hypot(124 - p.x, 150 - p.y)).toBeCloseTo(34)
    expect(p.x).toBeLessThan(124)
    expect(p.y).toBeLessThan(150)
  })

  it('locates a scrolled insertion point instead of alternating hard-coded corners', () => {
    vi.stubGlobal('getComputedStyle', () => ({ font: '18px sans-serif', paddingLeft: '8px' }))
    const ctx = { measureText: text => ({ width: text.length * 12 }) }
    const field = {
      getBoundingClientRect: () => ({ left: 220, top: 110, right: 460, height: 56 }),
      value: 'blue sky', selectionEnd: 4, scrollLeft: 12
    }
    const point = caretPoint(ctx, field, { left: 20, top: 12 })
    expect(point).toEqual({ x: 244, y: 126 })
    expect(edgePoint(pill, point)).toEqual({ x: 244, y: 116 })
  })
})

function canvas() {
  return {
    beginPath: vi.fn(), roundRect: vi.fn(), setLineDash: vi.fn(), stroke: vi.fn(),
    save: vi.fn(), restore: vi.fn(), createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() }))
  }
}

describe('wave sources', () => {
  it('follows the live shell when it rises into results or changes height', () => {
    const ctx = canvas(), waves = createRipples()
    waves.emit('open', orb, 1)
    for (const shape of [pill, panel, { ...panel, h: 450 }]) {
      ctx.roundRect.mockClear()
      waves.draw(ctx, .08, 770, 0, 1, shape)
      for (const [x, y, w, h, corner] of ctx.roundRect.mock.calls) {
        expect(w - corner.x * 2).toBeCloseTo(shape.w - 2 * shape.rx)
        expect(x + w / 2).toBeCloseTo(shape.x + shape.w / 2)
        expect(y + h / 2).toBeCloseTo(shape.y + shape.h / 2)
      }
    }
  })

  it('keeps a released drag wake behind when the bubble springs home', () => {
    const ctx = canvas(), waves = createRipples()
    waves.emit('drag', orb, .5)
    waves.draw(ctx, .08, 770, 0, 1, { ...orb, x: 440 })
    const [x, y, w, h] = ctx.roundRect.mock.calls[0]
    expect([x + w / 2, y + h / 2]).toEqual([135, 165])
  })

  it('holds the landing wake at the contact rim when the frog immediately hops back', () => {
    const ctx = canvas(), waves = createRipples()
    waves.emit('land', panel, 1, { x: 271, y: 80 })
    waves.draw(ctx, .12, 770, 0, 1, orb)
    const [x, y, w, h] = ctx.roundRect.mock.calls[0]
    expect([x + w / 2, y + h / 2]).toEqual([380, 225])
    expect(ctx.createRadialGradient.mock.calls[0].slice(0, 2)).toEqual([271, 80])
  })

  it('keeps a tap in the pond at its own coordinates as the panel closes', () => {
    const ctx = canvas(), waves = createRipples()
    waves.emit('tap', { x: 860, y: 485, w: 0, h: 0, rx: 0, ry: 0 }, 1)
    for (const shape of [panel, pill, orb]) {
      ctx.roundRect.mockClear()
      waves.draw(ctx, .11, 770, 0, 1, shape)
      const [x, y, w, h] = ctx.roundRect.mock.calls[0]
      expect(x + w / 2).toBeCloseTo(860)
      expect(y + h / 2).toBeCloseTo(485)
      expect(w).toBe(h)
    }
  })

  it('puts a keystroke on the raised input side as the bubble morphs', () => {
    const ctx = canvas(), waves = createRipples()
    waves.emit('type', orb, .85, { x: 244, y: 322, top: true })
    waves.draw(ctx, .08, 770, 0, 1, panel)
    expect(ctx.createRadialGradient.mock.calls[0].slice(0, 2)).toEqual([244, 80])
  })
})
