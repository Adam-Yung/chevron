import { describe, expect, it } from 'vitest'
import { stepSpring } from './water'

describe('Bubble return motion', () => {
  it('comes back to the same position at different frame rates', () => {
    const after = fps => {
      let state = [-152, 720]
      for (let i = 0; i < fps / 2; i++) state = stepSpring(...state, 1 / fps)
      return state
    }
    const [position, velocity] = after(30)
    for (const fps of [60, 90, 120]) {
      const [x, v] = after(fps)
      expect(x).toBeCloseTo(position, 8)
      expect(v).toBeCloseTo(velocity, 8)
    }
  })

  it('starts continuously and settles without residual movement after a long pause', () => {
    expect(stepSpring(230, -400, 0)).toEqual([230, -400])
    expect(stepSpring(230, -400, 12)).toEqual([0, 0])
    expect(stepSpring(0, 0, .02)).toEqual([0, 0])
  })
})
