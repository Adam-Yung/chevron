import { memo, useContext, useLayoutEffect, useRef } from 'react'
import { TbWaveSine, TbWaveSawTool, TbWaveSquare, TbPlayerPause, TbPlayerPlay } from 'react-icons/tb'
import { SettingsContext } from '../../settings/SettingsProvider'
import useMediaQuery from '../../app/useMediaQuery'
import useReducedMotion from '../../features/stage/useReducedMotion'
import { useUi } from '../../state/UiStore'
import usePreference from '../usePreference'
import { watchScope } from './waves'

const modes = [
  { label: 'Drift', Icon: TbWaveSine },
  { label: 'Orbit', Icon: TbWaveSawTool },
  { label: 'Pulse', Icon: TbWaveSquare }
]

function readScope(record) {
  return {
    mode: Number.isInteger(record?.mode) && modes[record.mode] ? record.mode : 0,
    paused: record?.paused === true
  }
}

const Traces = memo(function Traces({ mode, animated }) {
  const canvas = useRef(null)
  const target = useRef({ mode, x: 0, y: 0, hit: 0 })
  const query = useUi(s => s.query)
  useLayoutEffect(() => { target.current.mode = mode }, [mode])
  useLayoutEffect(() => { if (query && animated) target.current.hit = 0.8 }, [query, animated])
  const staticMode = animated ? null : mode
  useLayoutEffect(() => watchScope(canvas.current, target.current, animated), [animated, staticMode])
  const track = e => {
    const box = canvas.current.getBoundingClientRect()
    target.current.x = (e.clientX - box.left) / box.width - 0.5
    target.current.y = 0.5 - (e.clientY - box.top) / box.height
  }
  const release = () => { target.current.x = target.current.y = 0 }
  return <div className="s-plot" aria-hidden="true">
    <canvas ref={canvas} onPointerMove={track} onPointerLeave={release} onPointerCancel={release} />
  </div>
})

export function useScope() {
  const [{ mode, paused }, save] = usePreference('chevron.signal.scope', readScope)
  const { general } = useContext(SettingsContext)
  const compact = useMediaQuery('(max-width: 600px), (max-height: 499px)')
  const obscured = useUi(s => Boolean(s.overlay) || s.view === 'macros' || (compact && s.view === 'search'))
  const still = useReducedMotion() || !general.animationSpeed
  const { label, Icon } = modes[mode]
  const action = paused ? 'Play waveform' : 'Pause waveform'
  const cycle = () => save({ mode: (mode + 1) % modes.length, paused })
  return {
    graph: <Traces mode={mode} animated={!paused && !still && !obscured} />,
    controls: <div className="s-wave-controls">
      <button onClick={cycle} aria-label={`Change waveform, currently ${label}`} title="Change waveform">
        <Icon /><span>{label}</span>
      </button>
      {!still && <button aria-label={action} title={action} onClick={() => save({ mode, paused: !paused })}>
        {paused ? <TbPlayerPlay /> : <TbPlayerPause />}
      </button>}
    </div>
  }
}
