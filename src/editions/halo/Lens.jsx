import './lens.css'

// Both forelegs plant their toes on the same baseline. The wrist of the
// right foreleg carries the glass as the shoulder turns and the elbow bends.
export default function Foreleg({ lens }) {
  return <g className={lens ? 'pond-shoulder' : 'pond-left-arm'} strokeWidth="3">
    <g transform="translate(192 166) rotate(-43.45)">
      <g className="pond-sleeve">
        <path stroke="none" fill="#c5e887" d="M-1-10Q13-13 27-10V10Q14 10 1 10Z"/>
        <path fill="none" d="M-1-10Q13-13 26-10M1 10Q14 10 26 10"/>
      </g>
      <g className="pond-fingers">
        <g className="pond-toes">
          <path fill="#c5e887" d="M-1-10C-1-16 11-15 9-6C15-6 15 6 9 6C11 15-1 16-1 10"/>
          <path d="M9-6l-2 1M9 6L7 5" strokeWidth="2.2"/>
        </g>
        {lens && <g transform="rotate(43.45) translate(-211 -148)"><Glass /></g>}
      </g>
    </g>
  </g>
}

function Glass() {
  return <>
    <g className="pond-wrist">
      <g className="pond-loupe">
        <defs>
          <linearGradient id="pond-glass" x1=".1" x2=".85" y1="0" y2="1">
            <stop stopColor="#89e8ff" stopOpacity=".67" />
            <stop offset=".47" stopColor="#e7ffff" stopOpacity=".09" />
            <stop offset="1" stopColor="#62dce6" stopOpacity=".58" />
          </linearGradient>
          <clipPath id="pond-glass-edge"><circle cx="203" cy="100" r="18" /></clipPath>
        </defs>
        <path strokeWidth="13" d="M212 155L207 122"/>
        <path stroke="#f28376" strokeWidth="7" d="M212 155L207 122"/>
        <path stroke="#ffe798" strokeWidth="5" d="M208 128l1 6"/>
        <circle cx="203" cy="100" r="25" fill="none" strokeWidth="8.5"/>
        <circle cx="203" cy="100" r="25" stroke="#ffd17e" strokeWidth="3.4" />
        <path d="M179 94Q182 80 196 76" stroke="#fff4c2" strokeWidth="3.4"/>
        <circle cx="203" cy="100" r="21" stroke="none" fill="url(#pond-glass)" />
        <g clipPath="url(#pond-glass-edge)" stroke="white">
          <path className="pond-glint" d="M216 74L190 126" opacity=".66" strokeWidth="7" />
        </g>
        <path stroke="white" d="M188 100Q189 90 198 86M217 104l-1 2"/>
      </g>
    </g>
    <path className="pond-grip" fill="#cbeb88" d="M205 155C196 150 202 140 208 140Q215 137 219 142Q226 153 214 156Q209 158 205 155Z"/>
  </>
}
