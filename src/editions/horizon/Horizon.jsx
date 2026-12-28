import { memo, useContext, useLayoutEffect, useState } from 'react'
import { TbChevronLeft, TbChevronRight, TbPhoto, TbMaximize, TbMinimize } from 'react-icons/tb'
import { SettingsContext } from '../../settings/SettingsProvider'
import { getQueryField } from '../../features/search/queryFieldId'
import { isTouch } from '../../lib/isMobile'
import useClock from '../../features/macros/useClock'
import formatDate from '../../lib/formatDate'
import usePreference from '../usePreference'
import { useUi, useDispatch } from '../../state/UiStore'
import { ui } from '../../state/ui'
import Pins from '../Pins'
import fuji from './fuji.webp'
import alps from './alps.webp'
import lofoten from './lofoten.webp'
import './horizon.css'

const scenes = [
  { src: fuji, name: 'Fuji at dusk', id: 'fuji' },
  { src: alps, name: 'Alpine summer', id: 'alps' },
  { src: lofoten, name: 'Northern lights', id: 'lofoten' }
]
const KEY = 'chevron.horizon.scene'

function sceneIndex(value) {
  return Number.isInteger(value) && scenes[value] ? value : 0
}

const Sky = memo(function Sky({ scene }) {
  // Crossfade only once the replacement has pixels. An unmounted request can never paint over a more recent choice.
  const [painted, setPainted] = useState(scene)
  const [loaded, setLoaded] = useState([scene])
  useLayoutEffect(() => {
    if (loaded.includes(scene)) setPainted(scene)
  }, [scene, loaded])
  const ready = index => {
    if (index === scene) setPainted(index)
    if (!loaded.includes(index)) setLoaded(items => [...items, index])
  }
  return <div className="h-sky" aria-hidden="true">
    {scenes.map((item, i) => (i === scene || loaded.includes(i)) &&
      <img key={item.id} src={item.src} alt="" className={item.id} draggable="false"
        data-visible={i === painted || undefined} onLoad={() => ready(i)} />)}
    {scene !== 1 && <div className="h-stars"><i /><i /><i /><i /><i /><i /><i /><b /><b /></div>}
  </div>
})

const date = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

function Clock({ weather }) {
  const now = useClock()
  const { time } = useContext(SettingsContext).menu
  const text = formatDate(now, time.format)
  const scale = Math.max(.5, Math.min(1.25, time.fontSize)) * Math.min(1, 6 / text.length)
  return <div className="h-clock">
    <time dateTime={now.toISOString()} style={{ '--scale': scale }}>
      {Array.from(text).map((char, i) => <span key={i + char} aria-hidden="true">{char}</span>)}
      <span className="h-reading">{text}</span>
    </time>
    <div className="h-date">{date.format(now)}{weather}</div>
  </div>
}

function SceneControls({ scene, change, quiet }) {
  return <div className="h-wallpaper" inert={quiet ? '' : undefined}>
    <button type="button" title="Next landscape" aria-label="Change landscape" onClick={() => change(1)}>
      <TbPhoto /><span key={scene} aria-live="polite">{scenes[scene].name}</span>
    </button>
    <div>
      <button type="button" aria-label="Previous landscape" onClick={() => change(-1)}><TbChevronLeft /></button>
      <button type="button" aria-label="Next landscape" onClick={() => change(1)}><TbChevronRight /></button>
    </div>
  </div>
}

export default function Horizon({ brand, controls, sites, weather, search, view }) {
  const [scene, setScene] = usePreference(KEY, sceneIndex)
  const quiet = useUi(s => s.clockOnly)
  const dispatch = useDispatch()
  const change = delta => {
    const next = (scene + delta + scenes.length) % scenes.length
    setScene(next)
  }
  useLayoutEffect(() => {
    if (!quiet && !isTouch && !document.activeElement?.closest('[data-keep-focus]')) {
      getQueryField()?.focus({ preventScroll: true })
    }
  }, [quiet])
  return <div className="horizon" data-quiet={quiet || undefined} data-scene={scenes[scene].id}>
    <Sky scene={scene} />
    <header className="h-header" inert={quiet ? '' : undefined}>{brand}{controls}</header>
    <main className="h-center">
      <Clock weather={weather} />
      {search}
    </main>
    <div className="h-dock" inert={quiet || view !== 'idle' ? '' : undefined}>
      <Pins limit={8} />{sites}
    </div>
    <footer className="h-footer" inert={view === 'search' ? '' : undefined}>
      <SceneControls quiet={quiet} scene={scene} change={change} />
      <button className="h-quiet" type="button" disabled={view !== 'idle'} title={quiet ? 'Show controls' : 'Clock only'}
        aria-label={quiet ? 'Show controls' : 'Clock only'} aria-pressed={quiet} onClick={() => dispatch(ui.clockToggled())}>
        {quiet ? <TbMinimize /> : <TbMaximize />}
      </button>
    </footer>
  </div>
}
