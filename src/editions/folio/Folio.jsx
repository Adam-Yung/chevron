import { useContext } from 'react'
import { SettingsContext } from '../../settings/SettingsProvider'
import useClock from '../../features/macros/useClock'
import formatDate from '../../lib/formatDate'
import Pins from '../Pins'
import usePreference from '../usePreference'
import Print from './Print'
import './folio.css'
import './responsive.css'

const calendar = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
const shortCalendar = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

const inks = ['Vermilion', 'Indigo', 'Saffron']
const validInk = name => inks.includes(name) ? name : inks[0]

function InkPicker({ value, onChange }) {
  return <div role="group" aria-label="Print ink" className="folio-inks">
    {inks.map(name => <button key={name} className="folio-swatch" data-ink={name}
      aria-label={name} aria-pressed={value === name} title={name} onClick={() => onChange(name)} />)}
  </div>
}

function Dial({ now }) {
  const minute = now.getMinutes()
  const hour = now.getHours() * 30 + minute / 2
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round">
    <circle cx="12" cy="12" r="10.5" />
    <path d="M12 12V6.4" transform={`rotate(${hour} 12 12)`} />
    <path d="M12 12V4.5" transform={`rotate(${minute * 6} 12 12)`} />
    <path stroke="var(--accent)" strokeWidth="1.2" d="M12 14V2.9" transform={`rotate(${now.getSeconds() * 6} 12 12)`} />
  </svg>
}

function Greeting({ weather }) {
  const now = useClock()
  const { format, fontSize } = useContext(SettingsContext).menu.time
  const period = now.getHours() < 12 ? 'morning' : now.getHours() < 18 ? 'afternoon' : 'evening'
  const clock = formatDate(now, format === 'h:mm' ? 'h:mm TT' : format)
  const scale = Math.min(1.25, Math.max(.72, fontSize))
  return <div className="folio-intro">
    <time className="folio-day" dateTime={formatDate(now, 'yyyy-MM-dd')}>
      <span>{calendar.format(now)}</span>
      <span>{shortCalendar.format(now)}</span>
    </time>
    <h1>Good <i>{period}<span>.</span></i></h1>
    <div className="folio-glance">
      <time className="folio-time" dateTime={formatDate(now, 'HH:mm:ss')} title={clock}>
        <Dial now={now} /><span style={{ fontSize: scale + 'em' }}>{clock}</span>
      </time>
      {weather}
    </div>
  </div>
}

export default function Folio({ brand, controls, weather, search, sites }) {
  const [ink, setInk] = usePreference('chevron.folio.ink', validInk)
  return <div className="folio" data-ink={ink}>
    <header className="folio-header">
      {brand}
      <InkPicker value={ink} onChange={setInk} />
      {controls}
    </header>
    <main className="folio-body">
      <div className="folio-hero">
        <Print />
        <Greeting weather={weather} />
      </div>
      {search}
      <section className="folio-index">
        <div className="folio-index-header">
          <h2>Pinned sites</h2>
          {sites}
        </div>
        <Pins limit={12} />
      </section>
    </main>
  </div>
}
