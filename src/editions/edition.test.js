import { describe, it, expect } from 'vitest'
import { requestedEdition } from './edition'

describe('start page links', () => {
  it('opens a specific page and falls back to the saved choice for unknown values', () => {
    expect(requestedEdition('?edition=folio', 'signal')).toBe('folio')
    expect(requestedEdition('?edition=constructor', 'signal')).toBe('signal')
    expect(requestedEdition('?edition=halo', 'signal')).toBe('halo')
    expect(requestedEdition('', 'halo')).toBe('halo')
    expect(requestedEdition('', 'classic')).toBe('classic')
    expect(requestedEdition('', 'invalid')).toBe('horizon')
  })
})
