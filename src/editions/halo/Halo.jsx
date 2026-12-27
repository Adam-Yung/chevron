import { useLayoutEffect, useRef } from 'react'
import { TbPhoto, TbX } from 'react-icons/tb'
import { useDispatch, useUi } from '../../state/UiStore'
import { ui } from '../../state/ui'
import { getQueryField } from '../../features/search/queryFieldId'
import { isTouch } from '../../lib/isMobile'
import { Gallery, Landscape, tintOf, useScene } from './Landscape'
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
    const shell = content.parentElement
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

function Orb({ active, open, lens, brand }) {
  const glint = useRef(null)
  const move = event => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - .5
    const y = (event.clientY - bounds.top) / bounds.height - .5
    glint.current.style.transform = `translate(${x * 26}%, ${y * 25}%)`
  }
  return <button type="button" className="halo-orb" aria-label="Open search and controls" aria-keyshortcuts="Enter"
    inert={active ? undefined : ''} onClick={open} onPointerMove={move}
    onPointerLeave={() => { glint.current.style.transform = '' }}>
    <canvas ref={lens} aria-hidden="true" />
    <i aria-hidden="true" ref={glint} />
    {brand}
  </button>
}

function Tools({ controls, sites, weather }) {
  const dispatch = useDispatch()
  return <div className="halo-tools">
    {weather}
    {sites}
    <button type="button" className="halo-scenes-btn" title="Landscapes" aria-label="Choose landscape"
      onClick={() => dispatch(ui.haloOpened('scenes'))}><TbPhoto /></button>
    {controls}
    <button type="button" aria-label="Collapse to orb" title="Close (Esc)" onClick={() => dispatch(ui.haloClosed())}><TbX /></button>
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

export default function Halo({ brand, controls, sites, weather, search, browser }) {
  const mode = useUi(modeOf)
  const [scene, choose] = useScene()
  const lens = useRef(null)
  const body = useShape(mode)
  const { open, backdrop, focus } = useActions(mode)
  return <main className="halo" style={{ '--tint': tintOf(scene) }} onPointerDown={backdrop}>
    <Landscape scene={scene} lens={lens} />
    <section data-halo={mode} aria-label="Launcher">
      <Orb brand={brand} lens={lens} active={mode === 'orb'} open={open} />
      <div className="halo-body" ref={body}>
        <div className="halo-input" inert={mode === 'sites' ? '' : undefined} onFocusCapture={focus}>
          {search}
          {mode === 'bar' && <Tools controls={controls} sites={sites} weather={weather} />}
        </div>
        {mode === 'scenes' && <Gallery scene={scene} choose={choose} back={open} />}
        {browser}
      </div>
    </section>
  </main>
}
