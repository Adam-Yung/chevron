import { TbPlayerPause, TbPlayerPlay, TbRotateClockwise, TbX } from 'react-icons/tb'
import usePreference from '../usePreference'

const SESSION = 25 * 60 * 1000
const pad = value => String(value).padStart(2, '0')

function readFocus(record) {
  if (Number.isFinite(record?.end) && record.end > 0 && record.end <= Date.now() + SESSION) return { end: record.end }
  if (Number.isFinite(record?.left) && record.left > 0 && record.left <= SESSION) return { left: record.left }
  return null
}

function remaining(focus, timestamp) {
  return focus.end ? Math.max(0, Math.min(SESSION, focus.end - timestamp)) : focus.left
}

function clock(left) {
  const seconds = Math.ceil(left / 1000)
  return pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60)
}

const getAction = (playing, paused) => playing ? 'Pause' : paused ? 'Resume' : 'Start'

function FocusControls({ active, paused, complete, toggle, close }) {
  const playing = active && !complete && !paused
  const action = getAction(playing, paused)
  const label = active ? `${action} focus timer` : 'Start 25 minute focus timer'
  return <div className="s-focus">
    <button aria-label={label} title={label} onClick={toggle} data-active={active}>
      {playing ? <TbPlayerPause /> : complete ? <TbRotateClockwise /> : <TbPlayerPlay />}
      <span>{playing ? 'Focusing' : paused ? 'Paused' : complete ? 'Complete' : 'Focus'}</span>
      {!active && <span className="s-duration">25:00</span>}
    </button>
    {active && <button onClick={close} aria-label="End focus timer" title="End focus timer"><TbX /></button>}
    <span className="s-announcement" role="status">{complete && 'Focus session complete'}</span>
  </div>
}

// A wall-clock deadline instead of a decrementing counter survives suspended
// tabs and navigation. After completion, show 00:00 for a minute.
export default function useFocusTimer(now) {
  const [record, save] = usePreference('chevron.signal.focus', readFocus)
  const focus = record?.end < now.getTime() - 60000 ? null : record
  const left = focus && remaining(focus, now.getTime())
  const toggle = () => {
    const stamp = Date.now()
    if (focus?.end > stamp) save({ left: remaining(focus, stamp) })
    else save({ end: stamp + (focus?.left || SESSION) })
  }
  return {
    countdown: focus && clock(left),
    remaining: left === null ? 1 : left / SESSION,
    controls: <FocusControls active={!!focus} paused={!!focus?.left} complete={left === 0}
      toggle={toggle} close={() => save(null)} />
  }
}
