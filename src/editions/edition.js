export const EDITIONS = { horizon: 'Horizon', folio: 'Folio', signal: 'Signal', halo: 'Bubble', classic: 'Sleeve Patch' }

export const DEFAULT_EDITION = 'halo'

// Keep previously saved preferences and bookmarks valid while sharing the public name.
export const editionSlug = edition => edition === 'halo' ? 'bubble' : edition

export function requestedEdition(search, saved) {
  const requested = new URLSearchParams(search).get('edition')
  if (requested === 'bubble') return 'halo'
  if (Object.hasOwn(EDITIONS, requested)) return requested
  return Object.hasOwn(EDITIONS, saved) ? saved : DEFAULT_EDITION
}
