import { memo, useLayoutEffect, useRef } from 'react'
import { Daisy } from './Frog'
import { Bee } from './Bee'
import './pond.css'

function Lotus() {
  return <g strokeWidth="2.6" transform="translate(0 -14)">
    <ellipse cy="9" rx="51" ry="14" stroke="none" fill="#836579" opacity=".34" />
    <path fill="var(--petal)" d="M-2 5Q-41-2-36-45Q-11-38-6-21Q-14-44 1-60Q13-45 8-26Q24-45 38-43Q41-7 5 6Z"/>
    <path fill="var(--petal-light)" d="M0 9Q-19-22-55-22Q-42-1-25 3Q-41-1-58 5Q-23 23 0 9Q34 20 57 1Q40-2 24 2Q46-7 52-28Q17-25 0 9Z"/>
    <path fill="var(--petal-light)" d="M0 8Q-30 5-31-30Q-15-26-7-16Q-11-31 0-42Q10-30 8-14Q19-28 30-29Q32-1 0 8Z"/>
    <ellipse cx=".5" cy="-6" rx="14" ry="9" fill="#ffce63" />
    <path fill="var(--petal)" d="M0 12Q-25 11-22-8Q-7-7 0 2Q9-9 22-9Q21 9 0 12Z"/>
    <path fill="none" stroke="#fffdf0" strokeWidth="3.2" d="M-29-34l3 8M-43-15l7 3M-13 0l7 5"/>
  </g>
}

function Snoozer() {
  return <g className="pond-sleeper" strokeWidth="3" transform="translate(2 -15)">
    <ellipse cx="0" cy="16" rx="61" ry="16" fill="#846077" opacity=".32" stroke="none"/>
    <g className="pond-napping">
      <path fill="#c7e78a" d="M-32 15Q-59 14-55-10L-51-23C-51-42-26-49-17-34Q-6-36 4-34C18-49 39-39 40-23Q69-9 49 12Q34 21-32 15Z"/>
      <path fill="#fff8c8" stroke="none" d="M-30 12Q-7-4 27 13Q7 17-30 12"/>
      <path fill="#b7d783" d="M42-6C60-10 65 14 44 15C35 16 35 12 42 5"/>
      <path className="pond-shut" fill="none" d="M-41-19q6 7 13 0M10-20q6 7 13 0"/>
      <g className="pond-awake" stroke="none" fill="var(--artline)">
        <ellipse cx="-35" cy="-18" rx="4" ry="4.5"/>
        <ellipse cx="16" cy="-19" rx="4" ry="4.5"/>
        <path d="M-36-19.5h.1M15-20.5h.1" stroke="#ffffeb" strokeWidth="2.5"/>
      </g>
      <path d="M-15-8q6 4 11-1"/>
      <path stroke="#f89f92" strokeWidth="6" d="M-41-9l6 1M18-9l6-1"/>
      <path fill="#cce98d" d="M-37 4c-18 2-16 17-1 13l6-3M11 4c17 0 17 16 5 13L4 13"/>
    </g>
    <path className="pond-heart" fill="#fc90ac" d="M8-47C-32-72-5-87 7-71C16-91 48-72 8-47Z"/>
    <path className="pond-z" d="M61-18l9-3-5 12 10-4M73-41l13-4-8 17 14-4" strokeWidth="3.6" fill="none" />
  </g>
}

function Pad({ x, y, size, visit, angle = 0, flip = false, color = 'var(--pad)', children }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse cy="16" rx="112" ry="49" fill="var(--shade)" stroke="none"/>
    <g className="pond-leaf" data-visit={visit} data-scale={visit && size}>
      <g transform={`rotate(${angle}) scale(${flip ? -1 : 1} 1)`}>
        <g strokeWidth="2.65">
          <path fill="var(--underside)" d="M-103-1Q-107 34-56 45L-48 24L-40 49C-8 58 56 55 85 35Q106 20 103 0Z"/>
          <path fill={color} d="M-103 0C-105-18-79-33-52-36Q-42-37-34-28L-39-39C-4-48 33-45 56-35L38-18Q62-35 72-30C130-6 105 36 38 43Q-3 48-40 41Q-49 32-43 20Q-55 24-56 38Q-99 27-103 0Z"/>
          <g fill="var(--fleck)" stroke="none">
            <path d="M-27 27C-29 21-9 25 7 22S39 17 34 26Q31 31-3 31Q-26 32-27 27Z"/>
            <ellipse cx="-76" cy="6" rx="10" ry="5" />
            <ellipse cx="70" cy="-4" rx="6.4" ry="4" />
          </g>
          <path fill="none" stroke="var(--leaf-shadow)" strokeWidth="3" d="M-57-25l21 9M43 12l19 6"/>
        </g>
      </g>
      {children}
    </g>
    <path fill="none" stroke="var(--foam)" strokeWidth="6" d="M-118 18q1 14 21 26M109 36q10-9 10-16M-80 53l5 2"/>
  </g>
}

function Dew({ x, y }) {
  return <g transform={`translate(${x} ${y})`}>
    <ellipse cy="3" rx="10" ry="7" fill="#76507751" stroke="none"/>
    <ellipse cy="-1" rx="9" ry="7.5" fill="#daffc8" strokeWidth="2"/>
    <path d="M-4-3l2-2M12 5h1" stroke="#fff" strokeWidth="3.5"/>
  </g>
}

function Dragonfly() {
  return <g className="pond-dragonfly" strokeWidth="3">
    <g transform="rotate(26 60 53)">
      <g className="pond-wings" fill="#eefffb">
        <path d="M60 44C23-17-29 40 57 46C6 45 28 85 59 50M60 44C97-17 149 40 63 46C114 45 92 85 61 50"/>
      </g>
      <path d="M55 45Q53 82 60 86Q67 82 65 45Z" fill="#8adbd0"/>
      <path d="M56 60h8M56 69h8" strokeWidth="2"/>
      <ellipse cx="60" cy="38" rx="13" ry="11.5" fill="#97e5de"/>
      <path d="M55 36v1m10-1v1" strokeWidth="4.5"/>
    </g>
  </g>
}

function Moon() {
  return <g className="pond-moon">
    <circle cx="56" cy="52" r="49" stroke="none" fill="#ffe9b733"/>
    <path d="M49 12C-5 28 22 109 77 84Q91 77 93 62C60 80 31 42 49 12Z" strokeWidth="3" fill="#ffedaf"/>
    <path d="M30 49q4 5 9 0m5 13q3 4 7 1" strokeWidth="3" />
    <path d="M29 59l4 1" stroke="#feb494" strokeWidth="5"/>
    <path d="M72 17q2 14 12 15Q74 33 72 47Q70 33 60 32Q70 31 72 17" fill="#fff1be" strokeWidth="2"/>
    <path d="M14 89h24m15 8h31m10-5h6" strokeWidth="4" stroke="#ffefbd"/>
  </g>
}

function Lilies() {
  return <>
    <svg className="pond-art pond-north" viewBox="0 0 420 296">
      <Pad x={173} y={6} size={1.09} angle={5} flip color="var(--pad-deep)"><Dew x={30} y={0}/></Pad>
      <Pad x={-2} y={72} size={1.16} angle={-7}/>
      <Pad visit="second" x={117} y={149} size={1.1} angle={4} color="var(--pad-light)">
        <Lotus /><Dew x={51} y={9}/>
      </Pad>
      <Pad visit="first" x={308} y={100} size={.54} angle={-6} flip>
        <g transform="scale(1.75)"><Daisy x={-8} y={-9} tilt={-12}/></g>
      </Pad>
      <Pad x={7} y={222} size={.62} angle={8} flip color="var(--pad-deep)"/>
      <Bee />
    </svg>
    <svg className="pond-art pond-south" viewBox="0 0 420 296">
      <Pad x={422} y={104} size={.96} angle={8} color="var(--pad-deep)" />
      <Pad x={350} y={268} size={1.24} angle={4} flip />
      <Pad visit="second" x={251} y={159} size={1.05} angle={-3} flip color="var(--pad-light)">
        <Snoozer /><Daisy x={-69} y={-6} tilt={6}/>
      </Pad>
      <Pad visit="first" x={106} y={265} size={.75} angle={6} color="var(--pad-deep)">
        <g transform="scale(1.4)"><Daisy x={-13} y={-14} tilt={-10}/><Daisy x={15} y={-5} tilt={14}/></g>
      </Pad>
      <Bee />
    </svg>
    <svg className="pond-art pond-sky" viewBox="0 0 120 106">
      <Dragonfly /><Moon />
    </svg>
    <svg className="pond-art pond-east" viewBox="0 0 302 180">
      <Pad x={196} y={75} size={.85} angle={-6} flip><Dew x={35} y={-5}/></Pad>
      <Pad x={64} y={128} size={.45} angle={8} color="var(--pad-light)" />
    </svg>
    <svg className="pond-art pond-west" viewBox="0 0 230 160">
      <Pad x={56} y={91} size={1.02} angle={12} flip><Dew x={8} y={-3}/></Pad>
      <Pad x={174} y={35} size={.32} angle={-7} color="var(--pad-light)"/>
    </svg>
  </>
}

function wakeFrog(sleeper, x, y) {
  const box = sleeper.getBoundingClientRect()
  if (x < box.left - 8 || x > box.right + 8 || y < box.top - 8 || y > box.bottom + 8) return
  sleeper.setAttribute('data-awake', '')
}

function surpriseBee(bee, x, y) {
  const lift = bee.querySelector('.bee-lift')
  const box = lift.getBoundingClientRect()
  const distance = Math.hypot(x - box.x - box.width / 2, y - box.y - box.height / 2)
  if (distance > Math.max(26, box.width) || lift.getAnimations().length) return
  lift.animate([
    { transform: 'none' },
    { transform: 'translateY(-14px) rotate(-16deg)', offset: .26 },
    { transform: 'translateY(3px) rotate(7deg)', offset: .68 },
    { transform: 'none' }
  ], { duration: 770, easing: 'ease-in-out' })
  bee.querySelector('.bee-pollen').animate([
    { transform: 'scale(.5)', opacity: 0 },
    { transform: 'scale(1)', opacity: 1, offset: .32 },
    { transform: 'translateY(8px) scale(1.46)', opacity: 0 }
  ], { duration: 730, easing: 'ease-out' })
}

function rockLeaves(leaves, x, y, power, span) {
  // Read positions together before starting any new transforms.
  const positions = leaves.filter(leaf => !leaf.getAnimations().length)
    .map(leaf => ({ leaf, box: leaf.getBoundingClientRect() }))
  for (const { leaf, box } of positions) {
    const dx = box.x + box.width / 2 - x
    const dy = box.y + box.height / 2 - y
    const d = Math.hypot(dx, dy) / span
    if (d > .85) continue
    const lift = Math.min(10, (1 - d) * 13 * power)
    const timing = { duration: 920, easing: 'ease-in-out', delay: d * 980 }
    const tilt = leaf.dataset.visit ? 0 : Math.sign(dx) * lift * .5
    leaf.animate([
      { transform: 'none' },
      { transform: `translateY(${-lift}px) rotate(${tilt}deg)`, offset: .32 },
      { transform: `translateY(${lift * .28}px) rotate(${-tilt / 2}deg)`, offset: .68 },
      { transform: 'none' }
    ], timing)
    if (leaf.dataset.visit) rideWave(leaf, lift, timing)
  }
}

// The bee flies in the bed's coordinate system, above the scaled pads.
// Pass the same wave to the perch, including if the bee lands mid-wave.
function rideWave(leaf, lift, timing) {
  const key = '--' + leaf.dataset.visit + '-lift'
  const height = lift * Number(leaf.dataset.scale)
  leaf.ownerSVGElement.querySelector('.pond-bee').animate([
    { [key]: '0px' },
    { [key]: -height + 'px', offset: .32 },
    { [key]: height * .28 + 'px', offset: .68 },
    { [key]: '0px' }
  ], timing)
}

// Pressure waves lift the nearest leaves first. Decorative movement has no UI state.
export const Pond = memo(function Pond() {
  const garden = useRef(null)
  useLayoutEffect(() => {
    const root = garden.current.closest('.halo')
    const leaves = [...garden.current.querySelectorAll('.pond-leaf')]
    const bees = [...garden.current.querySelectorAll('.pond-bee')]
    const moving = [...leaves, ...garden.current.querySelectorAll('.bee-pollen, .bee-lift')]
    const sleeper = garden.current.querySelector('.pond-sleeper')
    const sleep = () => sleeper.removeAttribute('data-awake')
    const rock = ({ detail }) => {
      const rect = root.getBoundingClientRect()
      const x = rect.left + detail.x * rect.width, y = rect.top + detail.y * rect.height
      if (detail.kind === 'tap' || detail.kind === 'drag') wakeFrog(sleeper, x, y)
      if (detail.kind === 'tap') bees.forEach(bee => surpriseBee(bee, x, y))
      rockLeaves(leaves, x, y, detail.power, Math.min(rect.width, rect.height))
    }
    const rest = () => {
      sleep()
      for (const bee of bees) bee.getAnimations().filter(a => !a.animationName).forEach(a => a.cancel())
      for (const element of moving) element.getAnimations().forEach(a => a.cancel())
    }
    const heart = sleeper.querySelector('.pond-heart')
    heart.addEventListener('animationend', sleep)
    root.addEventListener('pond-impact', rock)
    root.addEventListener('pond-still', rest)
    return () => {
      heart.removeEventListener('animationend', sleep)
      root.removeEventListener('pond-impact', rock)
      root.removeEventListener('pond-still', rest)
    }
  }, [])
  return <div ref={garden} className="pond-pads"><Lilies /></div>
})
