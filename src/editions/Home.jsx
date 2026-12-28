import { lazy, Suspense, useContext, useLayoutEffect } from 'react'
import { TbChevronDown, TbSettings, TbKeyboard, TbLayoutGrid, TbStack2 } from 'react-icons/tb'
import { SettingsContext } from '../settings/SettingsProvider'
import { useDispatch } from '../state/UiStore'
import { ui } from '../state/ui'
import { dismissBootShell } from '../app/bootShell'
import { OpenSiteContext } from './Pins'
import { EDITIONS } from './edition'
import Command from './Command'
import './home.css'
import Halo from './halo/Halo'
import Horizon from './horizon/Horizon'
import SiteBrowser from './SiteBrowser'
import Signal from './signal/Signal'
import Folio from './folio/Folio'

const layouts = { halo: Halo, horizon: Horizon, signal: Signal, folio: Folio }
const Weather = lazy(() => import('../features/weather/Weather'))

function Brand() {
  return <div className="home-brand">
    <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round">
      <circle cx="16" cy="16" r="14" />
      <path d="M7 14a9.5 9.5 0 0 1 8-7" strokeWidth="3.25" />
      <path d="M20 8h.05" strokeWidth="2.65" />
      <path d="M25 18a9.5 9.5 0 0 1-8 7" opacity=".7" />
    </svg>
    <span>Bubble</span>
  </div>
}

function Controls({ edition }) {
  const dispatch = useDispatch()
  const open = name => () => dispatch(ui.overlayOpened(name))
  return <div className="home-controls">
    <button className="edition-switch" aria-label="Switch start page" aria-haspopup="dialog" onClick={open('editions')} title="Switch start page">
      <TbStack2 /><span>{EDITIONS[edition]}</span><TbChevronDown />
    </button>
    <button className="shortcuts" aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)" onClick={open('cheatsheet')}><TbKeyboard /></button>
    <button className="preferences" aria-label="Open settings" title="Settings" onClick={open('settings')}><TbSettings /></button>
  </div>
}

function SitesButton({ view }) {
  const dispatch = useDispatch()
  const active = view === 'idle'
  return <button className="sites-btn" aria-label="Open sites menu" title="All sites (Shift)" disabled={!active}
    onClick={() => dispatch(ui.macrosToggled(false))}><TbLayoutGrid /><span>All sites</span><kbd>Shift</kbd></button>
}

export default function Home({ edition, view, onOpen }) {
  const settings = useContext(SettingsContext)
  const showWeather = settings.weather?.apiKey && settings.weather?.lat
  const weather = showWeather ? <Suspense fallback={null}><Weather compact /></Suspense> : null
  const Layout = layouts[edition] ?? Horizon
  const integrated = Layout === Halo
  const browser = <SiteBrowser view={view} onOpen={onOpen} />
  useLayoutEffect(() => { dismissBootShell() }, [])
  return (
    <OpenSiteContext.Provider value={onOpen}>
      <div className="home-shell" inert={view === 'macros' && !integrated ? '' : undefined}>
        <Layout view={view} controls={<Controls edition={edition} />} brand={<Brand />} weather={weather}
          sites={<SitesButton view={view} />} search={<Command />} browser={integrated ? browser : null} />
      </div>
      {!integrated && browser}
    </OpenSiteContext.Provider>
  )
}
