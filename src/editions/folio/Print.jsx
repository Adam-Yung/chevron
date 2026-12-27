import { memo } from 'react'
import ranges from './ranges.webp'
import './print.css'

function Swallows() {
  return <svg className="folio-swallows" viewBox="0 0 160 90" fill="currentColor">
    {[ [32,44,1,-5], [84,23,.72,11], [60,64,.5,7], [112,36,.56,-4], [10,70,.38,-10] ].map(([x,y,size,angle], i) => (
      <g transform={`translate(${x} ${y}) scale(${size}) rotate(${angle})`} key={i}>
        <path style={{ '--wing': i }} d="M-18 -8Q-7 -7 -1 -1C5 -8 12 -7 19 -6Q7 -5 1 2L-.6 3Q-6 -3 -18 -8Z" />
      </g>
    ))}
  </svg>
}

function Skiff() {
  return <svg className="folio-skiff" viewBox="0 0 62 83" fill="#223933">
    <path d="M3 56Q32 60 60 54L52 62H14Z" />
    <path d="M32 58L30 3L29 58Z" />
    <path fill="#fff8e7" d="M32 8L54 50L33 52ZM28 4L27 52L9 51Q21 40 28 4Z" />
    <path fill="#d34a28" d="M30 3L15 6L30 8Z" />
    <path opacity=".65" d="M5 65L57 64L17 67ZM24 72L48 69H12ZM48 75L18 74L25 76ZM28 80L38 79L39 81Z" />
  </svg>
}

function Print() {
  return <div className="folio-print" aria-hidden="true">
    <div className="folio-sun" />
    <svg className="folio-cloud" viewBox="0 0 380 40" fill="var(--secondary)">
      <path d="M4 19L119 16Q144 12 178 16L298 19ZM70 25L142 22L244 24ZM0 31L120 28L149 30ZM152 10L229 7L301 9Z" />
    </svg>
    <img src={ranges} alt="" width="1500" height="750" draggable="false" />
    <Swallows />
    <Skiff />
  </div>
}

export default memo(Print)
