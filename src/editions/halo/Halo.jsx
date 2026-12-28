import { useLayoutEffect, useRef } from 'react'
import { TbPhoto, TbX } from 'react-icons/tb'
import { useDispatch, useUi } from '../../state/UiStore'
import { ui } from '../../state/ui'
import { getQueryField } from '../../features/search/queryFieldId'
import { isTouch } from '../../lib/isMobile'
import { Gallery, Landscape, tintOf, useScene } from './Landscape'
import Frog from './Frog'
import './halo.css'
import './surfaces.css'

function modeOf(state) {
  if (state.overlay === 'engines') return 'engines'
  if (state.view === 'macros') return 'sites'
  if (state.aiPrompt) return 'ai'
  if (state.view === 'search') return 'search'
  return state.haloPanel || 'orb'
}

// Only the shell changes size. The text is laid out at the final width throughout the transition.
function useShape(mode) {
  const body = useRef(null)
  useLayoutEffect(() => {
    const content = body.current
    const shell = content.closest('[data-halo]')
    const measure = () => shell.style.setProperty('--height', content.offsetHeight + 'px')
    measure()
    if (!window.ResizeObserver) return
    const observer = new ResizeObserver(measure)
    observer.observe(content)
    return () => observer.disconnect()
  }, [])
  useLayoutEffect(() => {
    if (mode !== 'orb' && mode !== 'bar') return
    const input = getQueryField()
    if (isTouch && mode === 'orb') input?.blur()
    else if (!document.activeElement?.closest('[data-keep-focus]')) input?.focus({ preventScroll: true })
  }, [mode])
  return body
}

function Orb({ active, open }) {
  return <button type="button" className="halo-orb" aria-label="Open search and controls" aria-keyshortcuts="Enter"
    aria-description="Drag across the water, or click to search" data-scrollable
    inert={active ? undefined : ''} onClick={open}>
    <i aria-hidden="true" />
    <svg className="pond-sheen" aria-hidden="true" viewBox="0 0 320 320" fill="none" strokeLinecap="round">
      <path stroke="#fff" strokeWidth="11" d="M47 86Q60 63 86 48"/>
      <path stroke="#fff" strokeWidth="8" d="M102 39l7-3M284 207q-5 15-16 28"/>
      <path stroke="#fffdf4" strokeWidth="4" d="M248 57Q263 68 271 82M90 275q28 17 60 18"/>
    </svg>
  </button>
}

function Tools({ controls, sites, weather }) {
  const dispatch = useDispatch()
  return <div className="halo-tools">
    {weather}
    {sites}
    <button type="button" className="halo-scenes-btn" title="Change the water" aria-label="Choose backdrop"
      onClick={() => dispatch(ui.haloOpened('scenes'))}><TbPhoto /></button>
    {controls}
    <button type="button" aria-label="Collapse to bubble" title="Close (Esc)" onClick={() => dispatch(ui.haloClosed())}><TbX /></button>
  </div>
}

function useActions(mode) {
  const dispatch = useDispatch()
  function open() {
    dispatch(ui.haloOpened())
    getQueryField()?.focus({ preventScroll: true })
  }
  function backdrop(e) {
    if (e.target !== e.currentTarget || mode === 'engines' || e.button !== 0) return
    e.preventDefault()
    if (mode === 'sites') dispatch(ui.macrosClosed())
    else if (mode !== 'orb') dispatch(ui.escaped())
  }
  function focus(e) {
    if (isTouch && mode === 'orb' && e.target === getQueryField()) dispatch(ui.haloOpened())
  }
  return { open, backdrop, focus }
}

export default function Halo({ controls, sites, weather, search, browser }) {
  const mode = useUi(modeOf)
  const [scene, choose] = useScene()
  const body = useShape(mode)
  const { open, backdrop, focus } = useActions(mode)
  return <main className="halo" data-pond={scene} style={{ '--tint': tintOf(scene) }} onPointerDown={backdrop}>
    <section data-halo={mode} aria-label="Launcher">
      <Frog mode={mode} />
      <div className="pond-clip">
        <Orb active={mode === 'orb'} open={open} />
        <div className="halo-body" ref={body}>
          <div className="halo-input" inert={mode === 'sites' ? '' : undefined} onFocusCapture={focus}>
            {search}
            {mode === 'bar' && <Tools controls={controls} sites={sites} weather={weather} />}
          </div>
          {mode === 'scenes' && <Gallery scene={scene} choose={choose} back={open} />}
          {browser}
        </div>
      </div>
    </section>
    {/* Measure the frog's launch point before the water resets a floating shell. */}
    <Landscape scene={scene} mode={mode} />
  </main>
}
