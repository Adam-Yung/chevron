import { describe, expect, it } from 'vitest'
import { airborne } from './hop'

const pad = { x: 720, y: 508.5, size: 288 }
const rim = { x: 840.6, y: 254, size: 158 }

describe('Frog flight', () => {
  it('touches both destinations exactly and clears the higher one before descending', () => {
    expect(airborne(pad, rim, 0)).toEqual(pad)
    expect(airborne(pad, rim, 1)).toEqual(rim)
    const top = airborne(pad, rim, .65)
    expect(top.y).toBeLessThan(rim.y - 70)
    expect(top.x).toBeGreaterThan(pad.x)
    expect(top.x).toBeLessThan(rim.x)
    expect(airborne(rim, pad, .35).y).toBeCloseTo(top.y)
  })

  it('limits the jump when the keyboard leaves little space above search', () => {
    const home = { x: 180, y: 213, size: 188 }
    const bar = { x: 240, y: 48, size: 74 }
    for (let i = 0; i <= 60; i++) {
      const { y, size } = airborne(home, bar, i / 60)
      expect(y - size * .55).toBeGreaterThan(6.99)
    }
  })

  it('can reverse at the in-flight position without jumping back to a resting pose', () => {
    const midway = airborne(pad, rim, .43)
    expect(airborne(midway, pad, 0)).toEqual(midway)
    expect(airborne(midway, pad, 1)).toEqual(pad)
  })
})
