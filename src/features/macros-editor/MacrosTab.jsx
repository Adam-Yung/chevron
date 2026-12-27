import { memo, useState } from 'react'
import { FiSearch } from 'react-icons/fi'
import classes from './MacrosEditor.module.css'
import { makeSolid } from './colorHelpers'
import MacroRow from './MacroRow'
import { patchAt, removeAt, swapAt } from './listOps'

function emptyMacro() {
  return {
    name: 'New macro',
    category: '',
    triggers: [],
    url: 'https://example.com',
    normalisedURL: 'example.com',
    bgColor: makeSolid('#888888'),
    textColor: '#ffffff',
    pinned: false
  }
}

// Which row stays open after a reorder or delete, so the row being edited does not collapse under the cursor.
function openAfterMove(open, from, to) {
  if (open === from) return to
  return open === to ? from : open
}

function openAfterRemove(open, removed) {
  if (open === removed) return null
  return open !== null && open > removed ? open - 1 : open
}

function removeMacro({ macros, onChange, setOpenIdx }, idx) {
  onChange(removeAt(macros, idx))
  setOpenIdx(open => openAfterRemove(open, idx))
}

function moveMacro({ macros, onChange, setOpenIdx }, idx, delta) {
  const target = idx + delta
  if (target < 0 || target >= macros.length) return
  onChange(swapAt(macros, idx, target))
  setOpenIdx(open => openAfterMove(open, idx, target))
}

function addMacro({ macros, onChange, setOpenIdx }) {
  onChange([...macros, emptyMacro()])
  setOpenIdx(macros.length)
}

function matches(macro, filter) {
  return [macro.name, macro.category, macro.url, macro.triggers].some(value => String(value ?? '').toLowerCase().includes(filter))
}

// IDs are original indices even when filtered. Keep an expanded form visible while its name or trigger is being edited.
function MacrosTab({ macros, onChange }) {
  const [openIdx, setOpenIdx] = useState(null)
  const [query, setQuery] = useState('')
  const filter = query.trim().toLowerCase()
  const indices = macros.map((_, i) => i).filter(i => i === openIdx || matches(macros[i], filter))
  const list = { macros, onChange, setOpenIdx }

  const moveToFront = i => {
    onChange([macros[i], ...removeAt(macros, i)])
    setOpenIdx(0)
    setQuery('')
  }

  return (
    <div>
      <div className={classes.tools}>
        <label className={classes.filter}>
          <FiSearch aria-hidden="true" />
          <input type="search" aria-label="Filter macros" placeholder="Filter macros" value={query}
            onChange={e => { setQuery(e.target.value); setOpenIdx(null) }} />
        </label>
        <button type="button" className={classes.addBtn} onClick={() => { setQuery(''); addMacro(list) }}>+ Add macro</button>
      </div>
      {!indices.length && <div className={classes.empty}>{macros.length ? 'No matching macros.' : 'No macros yet.'}</div>}
      {indices.map(i => (
        <MacroRow
          key={i}
          index={i}
          macro={macros[i]}
          isOpen={openIdx === i}
          isFirst={i === 0}
          isLast={i === macros.length - 1}
          filtered={Boolean(filter)}
          onToggle={() => setOpenIdx(open => (open === i ? null : i))}
          onSetField={(key, value) => onChange(patchAt(macros, i, { [key]: value }))}
          onRemove={() => removeMacro(list, i)}
          onMove={delta => moveMacro(list, i, delta)}
          onMoveToFront={() => moveToFront(i)}
        />
      ))}
    </div>
  )
}

export default memo(MacrosTab)
