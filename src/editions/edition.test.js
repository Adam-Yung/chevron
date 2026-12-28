import { describe, it, expect } from 'vitest'
import { EDITIONS, editionSlug, requestedEdition } from './edition'

describe('start page links', () => {
  it('opens Bubble with both the public link and a previously saved link', () => {
    expect(EDITIONS.halo).toBe('Bubble')
    expect(editionSlug('halo')).toBe('bubble')
    expect(editionSlug('signal')).toBe('signal')
    expect(requestedEdition('?edition=bubble', 'classic')).toBe('halo')
    expect(requestedEdition('?edition=halo', 'signal')).toBe('halo')
  })

  it('opens a specific page and falls back to the saved choice for unknown values', () => {
    expect(requestedEdition('?edition=folio', 'signal')).toBe('folio')
    expect(requestedEdition('?edition=constructor', 'signal')).toBe('signal')
    expect(requestedEdition('', 'halo')).toBe('halo')
    expect(requestedEdition('', 'classic')).toBe('classic')
    expect(requestedEdition('', 'invalid')).toBe('halo')
  })
})
