import { memo, useLayoutEffect, useRef } from 'react'
import Lens from './Lens'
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
    <Daisy x={87} y={200} tilt={10} />
    <Daisy x={235} y={197} tilt={-14} />
  </g>
}

export function Daisy({ x, y, tilt = 0 }) {
  return <g transform={`translate(${x} ${y}) rotate(${tilt})`} strokeWidth="2.5">
    <ellipse cx="-1" cy="15" rx="9" ry="4" fill="#775572" stroke="none" opacity=".37" />
    <path fill="#fffef1" d="M-5-8C-6-18 7-17 6-8C14-14 19-2 10 1C20 6 11 16 5 9C7 19-7 18-6 9C-14 15-18 4-11 1C-19-5-12-14-5-8Z"/>
    <path fill="#ffd483" strokeWidth="2" d="M-4 2Q-5-4 0-4C6-4 7 4 1 4Q-2 4-2 3"/>
  </g>
}

function Face() {
  return <>
    <g stroke="none" fill="#fa9e91" opacity=".84">
      <ellipse cx="108" cy="119" rx="11" ry="6" />
      <ellipse cx="212" cy="119" rx="11" ry="6" />
    </g>
    <path stroke="#ffe3ba" strokeWidth="2" d="M105 117l-2 4m8-4l-2 4m100-4l-2 4m8-4l-2 4"/>
    <g className="pond-eyes">
      {[117, 203].map(x => <g key={x} className="pond-eye" stroke="none" fill="currentColor">
        <ellipse cx={x} cy="100" rx="5.9" ry="6.7"/>
        <circle cx={x-1.5} cy="97.7" r="1.7" fill="#fff"/>
      </g>)}
    </g>
    <path className="pond-squint" strokeWidth="4" d="M109 102Q116 91 125 101M195 101Q203 91 211 102" fill="none"/>
    <path className="pond-smile" d="M121 127Q160 146 199 127" fill="none"/>
    <path className="pond-laugh" d="M140 129Q160 135 180 129C174 152 147 154 140 129Z" fill="#fa8e90"/>
  </>
}

function Legs() {
  return <g fill="url(#frog-lime)" strokeWidth="3.1">
    <path className="pond-left-arm" d="M123 174C99 149 95 187 108 191Q114 192 123 174Z"/>
    <path className="pond-left-leg" d="M129 212C116 170 86 183 99 210S136 236 129 212Z"/>
    <path className="pond-right-leg" d="M193 207C200 174 230 181 219 213S187 235 193 207Z"/>
  </g>
}

function Friend() {
  return <g className="pond-friend">
    <path fill="url(#frog-lime)" d="M111 154C83 147 77 129 88 110C94 100 92 89 100 78C111 61 133 66 143 81Q160 78 177 81C188 62 215 63 223 83C228 96 226 100 233 114C241 134 230 148 209 154C235 198 207 226 159 226C108 226 89 192 111 154Z"/>
    <path fill="#fffedc" stroke="none" d="M118 210C117 174 132 158 158 159C195 158 205 183 202 210C182 228 142 228 118 210Z"/>
    <path fill="#a1c671" stroke="none" opacity=".72" d="M106 179C107 218 165 235 206 207C177 239 90 225 106 179"/>
    <path stroke="#edffb3" strokeWidth="4" d="M104 88Q107 79 116 77M191 79l3-1"/>
    <Face />
    <Legs />
    <Lens />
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
  const mascot = useRef(null)
  const guide = useRef(null)
  useLayoutEffect(() => {
    guide.current = guideFrog(mascot.current)
    return () => guide.current.dispose()
  }, [])
  useLayoutEffect(() => guide.current.move(mode), [mode])
  return <div ref={mascot} className="pond-mascot" aria-hidden="true">
    <LaunchPad />
    <div className="pond-perch">
      <div className="pond-flight">
        <svg viewBox="0 0 320 320">
          <defs>
            <linearGradient id="frog-lime" x2="0" y2="1">
              <stop stopColor="#d0ef8d"/>
              <stop offset="1" stopColor="#bce384"/>
            </linearGradient>
          </defs>
          <g className="pond-frog"><Friend /></g>
        </svg>
      </div>
    </div>
  </div>
})
export default Frog
