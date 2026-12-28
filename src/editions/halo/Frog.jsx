import { memo, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Foreleg from './Lens'
import { guideFrog } from './hop'
import './frog.css'

// Both drawings share the same coordinates, with the feet at (160, 225).
function Raft() {
  return <g className="pond-raft" strokeWidth="2.8">
    <path fill="#8da766" d="M49 210Q45 227 67 241L82 247 98 234Q89 243 90 250C123 266 202 262 224 252L223 236 234 248C254 241 273 226 271 209Z"/>
    <path fill="#a8ce81" d="M49 216C48 205 59 193 77 187Q86 185 104 197L94 184Q117 172 169 176Q205 176 216 182L206 196Q221 186 231 188C276 200 289 224 234 241Q230 230 219 225L223 245C186 257 122 256 91 243Q91 236 100 227Q86 231 82 239Q54 230 49 216Z"/>
    <g stroke="none">
      <ellipse className="pond-raft-shadow" cx="159" cy="217" rx="69" ry="18" fill="#7e7966" opacity=".63"/>
      <path fill="#daee97" d="M145 242C137 235 170 240 187 235S207 241 196 242Q155 247 145 242Z"/>
      <ellipse cx="69" cy="217" rx="9" ry="4.8" fill="#d9ec96"/>
      <ellipse cx="240" cy="222" rx="6.5" ry="3.7" fill="#d9ec96"/>
    </g>
    <Daisy x={75} y={194} tilt={10} />
    <Daisy x={245} y={193} tilt={-14} />
  </g>
}

export function Daisy({ x, y, tilt = 0 }) {
  return <g transform={`translate(${x} ${y}) rotate(${tilt})`} strokeWidth="2.5">
    <ellipse cx="-1" cy="15" rx="9" ry="4" fill="#775572" stroke="none" opacity=".37" />
    <path fill="#fffef1" d="M-5-8C-6-18 7-17 6-8C14-14 19-2 10 1C20 6 11 16 5 9C7 19-7 18-6 9C-14 15-18 4-11 1C-19-5-12-14-5-8Z"/>
    <path fill="#ffd483" strokeWidth="2" d="M-4 2Q-5-4 0-4C6-4 7 4 1 4Q-2 4-2 3"/>
  </g>
}

function Eyes() {
  return <g className="pond-eyes">
    {[117, 203].map(x => <g key={x} className="pond-eye">
      <ellipse cx={x} cy="100" rx="17.7" ry="18.6" fill="#fffdeb" strokeWidth="2.7"/>
      <g className="pond-pupil" stroke="none">
        <ellipse cx={x} cy="100" rx="10.55" ry="11.7" fill="url(#frog-pupil)"/>
        <circle cx={x-3.5} cy="95.4" r="3.45" fill="white"/>
        <circle cx={x+4} cy="102.5" r="1.55" fill="#ffffee"/>
      </g>
    </g>)}
  </g>
}

function Face() {
  return <g>
    <path fill="url(#frog-lime)" d="M79 125C79 115 85 110 87 101C88 82 99 71 116 71C129 71 138 77 144 86Q160 83 176 86C182 77 191 71 204 71C221 71 232 82 233 101C235 110 241 115 241 125C241 153 205 165 160 165C115 165 79 153 79 125Z"/>
    <path fill="#aed977" stroke="none" d="M87 137C117 167 207 163 235 136C217 172 102 172 87 137Z"/>
    <path stroke="#f4ffba" strokeWidth="4" d="M96 92Q99 82 110 79M191 82l4-2"/>
    <g stroke="none" fill="#ffa395">
      <ellipse cx="106" cy="128" rx="13.3" ry="7.4"/>
      <ellipse cx="214" cy="128" rx="13.3" ry="7.4"/>
    </g>
    <path stroke="#ffdbb4" strokeWidth="2.4" d="M102 126l-2 4m9-4l-2 4m104-4l-2 4m9-4l-2 4"/>
    <Eyes />
    <path className="pond-squint" strokeWidth="5" d="M103 105Q116 87 130 105M190 105Q204 87 217 105" fill="none"/>
    <path className="pond-smile" d="M134 129C140 139 154 139 160 131C166 139 180 139 186 129" fill="none"/>
    <path className="pond-laugh" d="M141 130Q160 135 179 130C173 151 147 151 141 130Z" fill="#fa8e90"/>
  </g>
}

function Haunch({ mirror = false }) {
  return <g transform={mirror ? 'translate(320 0) scale(-1 1)' : undefined}>
    <g className="pond-haunch" strokeWidth="3.2">
      <path fill="#afd776" d="M131 188C116 158 90 169 94 192Q96 206 109 213L135 213Z"/>
      <path fill="#c1e581" d="M131 221C110 223 100 219 96 216C91 211 95 208 100 209Q96 201 106 202L116 206Q100 190 111 184"/>
      <path d="M116 206l6 4" strokeWidth="2.7"/>
    </g>
  </g>
}

function Friend() {
  return <g className="pond-friend">
    <Haunch />
    <Haunch mirror />
    <path fill="#c5e887" d="M124 143C91 188 105 220 160 220C215 220 229 188 196 143Z"/>
    <path fill="#fffbdc" stroke="none" d="M119 196C119 155 201 155 201 196C193 224 127 224 119 196Z"/>
    <path fill="#98bf69" opacity=".48" stroke="none" d="M114 167Q158 183 206 167L202 151H119Z"/>
    <Face />
    <g transform="translate(320 0) scale(-1 1)"><Foreleg /></g>
    <Foreleg lens />
  </g>
}

function Star({ x, y, size }) {
  return <path transform={`translate(${x} ${y}) scale(${size})`} fill="#ffdb75" stroke="#e7a64c" strokeWidth="1.25"
    d="M0-12Q2-2 10 0Q2 1 0 12Q-2 2-10 0Q-2-2 0-12Z"/>
}

function LaunchPad() {
  return <svg className="pond-base" viewBox="0 0 320 320">
    <g className="pond-stars">
      <Star x={76} y={98} size={.76}/>
      <Star x={232} y={75} size={.8}/>
      <Star x={248} y={91} size={.45}/>
    </g>
    <Raft />
  </svg>
}

const Frog = memo(function Frog({ mode }) {
  // Keep one drawing alive as its host crosses the dialog backdrop.
  const [rider] = useState(() => document.createElement('div'))
  const mascot = useRef(null)
  const guide = useRef(null)
  useLayoutEffect(() => {
    rider.className = 'pond-rider'
    rider.setAttribute('aria-hidden', 'true')
    mascot.current.append(rider)
    guide.current = guideFrog(mascot.current)
    return () => {
      guide.current.dispose()
      rider.remove()
    }
  }, [rider])
  useLayoutEffect(() => guide.current.move(mode), [mode])
  return <div ref={mascot} className="pond-mascot" aria-hidden="true">
    <LaunchPad />
    {createPortal(<div className="pond-perch">
      <div className="pond-flight">
        <svg viewBox="0 0 320 320">
          <defs>
            <linearGradient id="frog-pupil" x2="0" y2="1">
              <stop stopColor="#462a44"/>
              <stop offset=".67" stopColor="#59324b"/>
              <stop offset="1" stopColor="#9e6175"/>
            </linearGradient>
            <linearGradient id="frog-lime" x2="0" y2="1">
              <stop stopColor="#d0ef8d"/>
              <stop offset="1" stopColor="#bce384"/>
            </linearGradient>
          </defs>
          <g className="pond-frog"><Friend /></g>
        </svg>
      </div>
    </div>, rider)}
  </div>
})
export default Frog
