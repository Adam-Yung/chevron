import { memo, useLayoutEffect, useRef, useState } from 'react'
import { TbArrowLeft, TbCheck, TbX } from 'react-icons/tb'
import { useDispatch } from '../../state/UiStore'
import { ui } from '../../state/ui'
import usePreference from '../usePreference'
import { paintGlass } from './glass'
import fuji from '../horizon/fuji.webp'
import lofoten from '../horizon/lofoten.webp'
import alps from '../horizon/alps.webp'

const scenes = [
  { src: lofoten, title: 'Northern lights', tint: '15 32 53', crop: '18%' },
  { src: fuji, title: 'Fuji at dusk', tint: '23 28 62', crop: '25%' },
  { src: alps, title: 'Alpine summer', tint: '23 40 53', crop: '74%' }
]
const validate = index => Number.isInteger(index) && scenes[index] ? index : 0

export function useScene() {
  return usePreference('chevron.halo.scene', validate)
}

// The old image stays behind the new one until it is ready. Only the latest request can paint the lens.
export const Landscape = memo(function Landscape({ scene, lens }) {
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
    {scenes.map(({ src, crop }, i) => (scene === i || loaded.includes(i)) &&
      <img key={i} alt="" draggable="false" src={src} style={{ '--crop': crop }} ref={el => { pictures.current[i] = el }}
        data-painted={i === painted || undefined} onLoad={() => ready(i)} />)}
  </div>
})

export function tintOf(scene) {
  return scenes[scene].tint
}

export function Gallery({ scene, choose, back }) {
  const dispatch = useDispatch()
  const selected = useRef(null)
  useLayoutEffect(() => { selected.current?.focus({ preventScroll: true }) }, [])
  return <section className="halo-gallery" aria-label="Landscapes" data-scrollable>
    <header>
      <button type="button" aria-label="Back to search" onClick={back}><TbArrowLeft /></button>
      <h2>Landscapes</h2>
      <button type="button" aria-label="Close landscapes" onClick={() => dispatch(ui.haloClosed())}><TbX /></button>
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
