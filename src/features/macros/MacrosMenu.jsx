import { memo, useContext, useEffect, useMemo, useRef } from 'react'
import { Splide, SplideSlide } from '@splidejs/react-splide'
import { Grid } from '@splidejs/splide-extension-grid'
import { SettingsContext } from '../../settings/SettingsProvider'
import { useUiStore, useUi } from '../../state/UiStore'
import { ui } from '../../state/ui'
import { usePinnedMacros } from '../../search/useConfig'
import { GESTURE_MACRO_PAGE } from '../../input/gestureEvents'
import { createWheelAccumulator } from '../../input/wheelAccumulator'
import { isTouch } from '../../lib/isMobile'
import Card from './Card'
import { filterMacros } from './filterMacros'
import useGridShape from './useGridShape'
import classes from './MacrosMenu.module.css'
import '@splidejs/react-splide/css'

const WHEEL = { threshold: 160, decayMs: 380 }

// Horizontal trackpad scroll pages the grid one page per deliberate swipe; vertical scroll is left to the open/close toggle.
const pagingWheelHandler = (sliderRef, scroll) => e => {
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX) * 1.5) return
  e.preventDefault()
  const total = scroll.add(e.deltaX)
  if (Math.abs(total) < WHEEL.threshold) return
  sliderRef.current?.splide?.go(total > 0 ? '+' : '-')
  scroll.reset()
}

function useWheelPaging(containerRef, sliderRef, enabled) {
  useEffect(() => {
    const el = containerRef.current
    if (!el || !enabled) return undefined
    const scroll = createWheelAccumulator(WHEEL.decayMs)
    const onWheel = pagingWheelHandler(sliderRef, scroll)
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', onWheel)
      scroll.stop()
    }
  }, [containerRef, sliderRef, enabled])
}

const gesturePageHandler = sliderRef => e => {
  const dir = e.detail?.dir
  if (dir === '+' || dir === '-') sliderRef.current?.splide?.go(dir)
}

function useGesturePaging(sliderRef, active) {
  useEffect(() => {
    if (!active) return undefined
    const onPage = gesturePageHandler(sliderRef)
    window.addEventListener(GESTURE_MACRO_PAGE, onPage)
    return () => window.removeEventListener(GESTURE_MACRO_PAGE, onPage)
  }, [sliderRef, active])
}

function Empty({ filter }) {
  return (
    <div className={classes.empty} role='status'>
      <span className={classes['empty-text']}>no sites match</span>
      <span className={classes['empty-filter']}>{filter}</span>
    </div>
  )
}

function PageCounter({ options, cursor, count, perPage }) {
  if (!options.arrows || options.pagination) return null
  const current = Math.floor((cursor ?? 0) / perPage) + 1
  return <span className="catalog-page">{current} / {Math.ceil(count / perPage)}</span>
}

function gridOptions(settings, paged, catalog, cols, rows) {
  const menu = settings.menu
  return {
    speed: settings.general?.animationSpeed ?? 250,
    waitForTransition: false,
    pagination: paged && (menu.pagination || (catalog && !menu.arrows)),
    arrows: menu.arrows && paged,
    // On touch the app's own swipe handling pages the grid; two handlers on one gesture fight.
    drag: !isTouch && menu.drag && paged,
    perPage: 1,
    wheel: false,
    keyboard: false,
    grid: { cols, rows, gap: { col: menu.gap + 'px', row: menu.gap + 'px' } }
  }
}

/** The sites grid: pinned macros, narrowed by the typed filter, paged by Splide. */
function MacrosMenu({ active, onOpen, catalog = false }) {
  const store = useUiStore()
  const settings = useContext(SettingsContext)
  const menu = settings.menu
  const pinned = usePinnedMacros()
  const filter = useUi(s => s.macroFilter)
  const hints = useUi(s => s.hints) && !isTouch
  const cursor = useUi(s => s.menuCursor)
  const visible = useMemo(() => filterMacros(pinned, filter), [pinned, filter])
  const { cols, rows } = useGridShape(menu.columns, menu.rows)
  const perPage = cols * rows
  const paged = visible.length > perPage
  const sliderRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!active && catalog) sliderRef.current?.splide?.go(0)
    else if (cursor !== null) sliderRef.current?.splide?.go(Math.floor(cursor / perPage))
  }, [cursor, perPage, active, catalog])
  useWheelPaging(containerRef, sliderRef, active && (settings.appearance.gestures?.enableTrackpad ?? true))
  useGesturePaging(sliderRef, active)

  // A filter rebuilds the slider at page zero without a move event.
  const showPage = (slider, page = slider.index) => {
    if (catalog) containerRef.current?.dispatchEvent(new CustomEvent('sites-page', { bubbles: true, detail: page }))
  }
  // A pointer page change must also change the site Enter will launch.
  const onMove = (slider, page) => {
    showPage(slider, page)
    // Splide registers this handler on mount, so read the current cursor at event time.
    const state = store.getState()
    if (state.view !== 'macros' || Math.floor((state.menuCursor ?? 0) / perPage) === page) return
    store.dispatch(ui.menuPageChanged(page * perPage))
    if (catalog) containerRef.current?.closest('[data-macros-top]')?.focus({ preventScroll: true })
  }
  const options = gridOptions(settings, paged, catalog, cols, rows)
  const shownCursor = cursor ?? (filter ? 0 : null)

  return (
    // The container always renders, even around the empty state, so the wheel listener bound to it never ends up on a detached node.
    <div ref={containerRef} data-grid={catalog || undefined} className={classes.container} style={{ '--gap': menu.gap + 'px', '--grid-rows': rows, '--grid-cols': cols }}>
      {filter && !visible.length ? <Empty filter={filter} /> : <Splide ref={sliderRef} onMounted={showPage} onMove={onMove} tag='section' aria-label='Sites' extensions={{ Grid }} options={options} key={`${filter}:${cols}x${rows}`}>
        {visible.map((macro, i) => (
          <SplideSlide key={i}>
            <div className={classes['slide-inner']} style={{ '--i': i % perPage }}>
              <Card macro={macro} filter={filter} hint={hints} focused={i === shownCursor} onOpen={onOpen} />
            </div>
          </SplideSlide>
        ))}
      </Splide>}
      {catalog && <PageCounter options={options} cursor={cursor} count={visible.length} perPage={perPage} />}
    </div>
  )
}

export default memo(MacrosMenu)
