export const EDITIONS = { horizon: 'Horizon', folio: 'Folio', signal: 'Signal', halo: 'Halo', classic: 'Sleeve Patch' }

export const DEFAULT_EDITION = import.meta.env.MODE === 'halo' ? 'halo' : 'horizon'

export function requestedEdition(search, saved) {
  const requested = new URLSearchParams(search).get('edition')
  if (Object.hasOwn(EDITIONS, requested)) return requested
  return Object.hasOwn(EDITIONS, saved) ? saved : DEFAULT_EDITION
}
