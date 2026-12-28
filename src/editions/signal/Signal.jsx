import useMediaQuery from '../../app/useMediaQuery'
import useClock from '../../features/macros/useClock'
import Pins from '../Pins'
import Dial from './Dial'
import { useScope } from './Scope'
import useFocusTimer from './useFocusTimer'
import './signal.css'

export default function Signal({ search, controls, brand, sites, weather, view }) {
  const short = useMediaQuery('(max-height: 380px), (max-width: 600px) and (max-height: 530px)')
  const now = useClock()
  const focus = useFocusTimer(now)
  const scope = useScope()

  return <div className="signal" data-scrollable={short || undefined}>
    <header className="s-bar">{brand}{controls}</header>
    <main className="s-console">
      <div className="s-readouts">
        <Dial now={now} countdown={focus.countdown} weather={weather} />
        {scope.graph}
      </div>
      {search}
      <section className="s-bank" inert={view === 'idle' ? undefined : ''}>
        <div className="s-legend">
          <h2>Pinned</h2>
          {sites}
        </div>
        <Pins limit={8} />
      </section>
    </main>
    <footer className="s-bar">
      {focus.controls}
      <span className="s-vent" aria-hidden="true" style={{ '--remaining': focus.remaining * 100 + '%' }} />
      {scope.controls}
    </footer>
  </div>
}
