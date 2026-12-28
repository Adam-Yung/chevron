import { memo, useLayoutEffect, useRef, useState } from 'react'
import { TbArrowLeft, TbCheck, TbX } from 'react-icons/tb'
import { useDispatch } from '../../state/UiStore'
import { ui } from '../../state/ui'
import usePreference from '../usePreference'
import { paintGlass } from './glass'
import { startWater } from './water'
import pond from './pond.webp'
import dusk from './dusk.webp'
import grotto from './grotto.webp'

const scenes = [
  { src: pond, title: 'Koi garden', tint: '6 40 44' },
  { src: dusk, title: 'Cherry dusk', tint: '44 27 53' },
  { src: grotto, title: 'Blue grotto', tint: '5 30 53' }
]
const validate = index => Number.isInteger(index) && scenes[index] ? index : 0

export function useScene() {
  return usePreference('bubble.water.scene', validate)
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

// The old image stays behind the new one until it is ready. Only the latest request can paint the lens.
export const Landscape = memo(function Landscape({ scene, mode, lens }) {
  const [painted, setPainted] = useState(scene)
  const [loaded, setLoaded] = useState([scene])
  const pictures = useRef([])
  useLayoutEffect(() => {
    const image = pictures.current[scene]
    if (!image?.naturalWidth) return
    setPainted(scene)
    paintGlass(lens.current, image)
  }, [scene, lens])
  function ready(i) {
    if (!loaded.includes(i)) setLoaded(old => [...old, i])
    if (i !== scene) return
    setPainted(i)
    paintGlass(lens.current, pictures.current[i])
  }
  return <div className="halo-landscape" aria-hidden="true">
    <div className="halo-photos">
      {scenes.map(({ src }, i) => (scene === i || loaded.includes(i)) &&
        <img key={i} alt="" draggable="false" src={src} ref={el => { pictures.current[i] = el }}
          data-painted={i === painted || undefined} onLoad={() => ready(i)} />)}
    </div>
    <Water mode={mode} scene={painted} />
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
