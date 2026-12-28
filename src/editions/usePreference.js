import { useEffect, useState } from 'react'
import LocalStorageObject from '../storage/localStorageObject'

function read(name, validate) {
  try { return validate(LocalStorageObject.read(name)) }
  catch { return validate(null) }
}

// Preferences use separate keys so changing one in another tab never
// overwrites the other. Blocked storage still leaves working controls.
export default function usePreference(name, validate) {
  const [value, setValue] = useState(() => read(name, validate))
  useEffect(() => {
    const sync = event => {
      if (!event.key || event.key === name) setValue(read(name, validate))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [name, validate])
  return [value, next => {
    setValue(next)
    try { LocalStorageObject.write(name, next) } catch { /* memory only */ }
  }]
}
