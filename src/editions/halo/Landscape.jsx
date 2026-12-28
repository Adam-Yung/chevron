import { memo, useLayoutEffect, useRef } from 'react'
import { TbArrowLeft, TbCheck, TbX } from 'react-icons/tb'
import { useDispatch } from '../../state/UiStore'
import { ui } from '../../state/ui'
import usePreference from '../usePreference'
import { Pond } from './Pond'
import { startWater } from './water'
import pink from './petal-preview.webp'
import mint from './mint-preview.webp'
import dusk from './dusk-preview.webp'

const scenes = [
  { src: pink, title: 'Petal pond', tint: '255 206 220' },
  { src: mint, title: 'Mint spring', tint: '178 235 219' },
  { src: dusk, title: 'Firefly dusk', tint: '172 153 218' }
]
const validate = index => Number.isInteger(index) && scenes[index] ? index : 0

export function useScene() {
  return usePreference('bubble.pond.scene', validate)
}

function Water({ scene, mode }) {
  const canvas = useRef(null)
  const simulation = useRef(null)
  const initial = useRef({ scene, mode })
  useLayoutEffect(() => {
    simulation.current = startWater(canvas.current, initial.current.scene, initial.current.mode)
    return () => simulation.current?.dispose()
  }, [])
  useLayoutEffect(() => { simulation.current?.state(scene, mode) }, [scene, mode])
  return <canvas ref={canvas} className="halo-water" />
}

export const Landscape = memo(function Landscape({ scene, mode }) {
  return <div className="halo-landscape" aria-hidden="true">
    <Water mode={mode} scene={scene} />
    <Pond />
  </div>
})

export function tintOf(scene) {
  return scenes[scene].tint
}

export function Gallery({ scene, choose, back }) {
  const dispatch = useDispatch()
  const selected = useRef(null)
  useLayoutEffect(() => { selected.current?.focus({ preventScroll: true }) }, [])
  return <section className="halo-gallery" aria-label="Backdrops" data-scrollable>
    <header>
      <button type="button" aria-label="Back to search" onClick={back}><TbArrowLeft /></button>
      <h2>Backdrops</h2>
      <button type="button" aria-label="Close backdrops" onClick={() => dispatch(ui.haloClosed())}><TbX /></button>
    </header>
    <div>
      {scenes.map(({ title, src }, i) => (
        <button key={title} type="button" className="halo-scene" aria-pressed={i === scene}
          ref={i === scene ? selected : undefined} onClick={() => { choose(i); dispatch(ui.haloClosed()) }}>
          <img src={src} alt="" draggable="false" />
          <span>{title}{i === scene && <TbCheck />}</span>
        </button>
      ))}
    </div>
  </section>
}
