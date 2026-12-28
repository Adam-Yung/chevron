import './lens.css'

// The drawing is in its raised pose. The hand always turns about the shoulder,
// and the lens swivels in the grip so that its handle never leaves the hand.
export default function Lens() {
  return <g className="pond-shoulder">
    <path fill="#c5e785" d="M188 159Q193 151 204 143Q218 133 219 150Q216 159 200 171"/>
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
  </g>
}
