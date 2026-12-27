import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { TbLayoutGrid, TbSearch, TbX } from 'react-icons/tb'
import { useUi, useDispatch } from '../state/UiStore'
import { ui } from '../state/ui'
import { usePinnedMacros } from '../search/useConfig'
import { getQueryField } from '../features/search/queryFieldId'
import { isTouch } from '../lib/isMobile'
import './catalog.css'

const Menu = lazy(() => import('../features/macros/MacrosMenu'))

function Filter() {
  const input = useRef(null)
  const filter = useUi(s => s.macroFilter)
  const dispatch = useDispatch()
  return (
    <div className="catalog-filter">
      <TbSearch />
      <input ref={input} value={filter} type="text" data-menu-filter placeholder="Filter by site, shortcut or category"
        spellCheck={false} autoCapitalize="off" aria-label="Filter sites" onChange={e => dispatch(ui.filterChanged(e.target.value))} />
      {filter && <button aria-label="Clear filter" onMouseDown={e => e.preventDefault()} onClick={() => {
        dispatch(ui.filterChanged(''))
        input.current?.focus({ preventScroll: true })
      }}><TbX /></button>}
    </div>
  )
}

function useCatalogFocus(open) {
  const ref = useRef(null)
  const last = useRef(false)
  useLayoutEffect(() => {
    if (open) ref.current.focus({ preventScroll: true })
    if (!open && last.current && !isTouch) getQueryField()?.focus({ preventScroll: true })
    last.current = open
  }, [open])
  return ref
}

export default function SiteBrowser({ view, onOpen }) {
  const open = view === 'macros'
  const dispatch = useDispatch()
  const pinned = usePinnedMacros()
  const epoch = useUi(s => s.epoch)
  const [mounted, setMounted] = useState(open)
  const ref = useCatalogFocus(open)
  useLayoutEffect(() => { if (open) setMounted(true) }, [open])
  if (!mounted && !open) return null
  return <div className="catalog" inert={open ? undefined : ''} data-open={open || undefined}>
    <section className="catalog-window" data-macros-top ref={ref} tabIndex={-1} aria-label="Pinned sites">
      <header>
        <TbLayoutGrid /><h2>All sites</h2><span>{pinned.length}</span>
        <button aria-label="Close sites menu" onClick={() => dispatch(ui.macrosClosed())}><TbX /></button>
      </header>
      {!!pinned.length && <Filter />}
      {pinned.length ? <Suspense fallback={null}>
        <Menu active={open} onOpen={onOpen} key={epoch} catalog />
      </Suspense> : <p>Pin a site in Settings under Macros to show it here.</p>}
    </section>
  </div>
}
