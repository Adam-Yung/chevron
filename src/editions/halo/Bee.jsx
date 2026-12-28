import './bee.css'

// The route belongs to the surrounding pad illustration. The bee can hover,
// bank, and look around independently of its position along that route.
export function Bee() {
  return <g className="pond-bee" strokeWidth="2.1">
    <ellipse className="bee-shadow" cy="32" rx="14" ry="4.3" stroke="none" fill="var(--shade)" />
    <g className="bee-pollen" fill="#fffca2" strokeWidth="1.45">
      <path d="M-29-12q0 6 5 7-5 1-5 7-1-6-6-7 5-1 6-7ZM25-19q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6Z" />
      <circle cx="22" cy="13" r="2.8" />
      <circle cx="-20" cy="18" r="2.1" />
    </g>
    <g className="bee-ride">
      <g className="bee-lift"><WingsAndBody /></g>
    </g>
  </g>
}

function WingsAndBody() {
  return <g className="bee-hover">
    <g className="bee-wing bee-far">
      <path d="M-3-10C-28-25-9-42 1-24Q5-18 2-9Z" fill="#def2ff" />
    </g>
    <g className="bee-wing bee-near">
      <path d="M-1-11C1-35 27-33 18-19Q14-13 3-10Z" fill="#f9fffe" />
      <path d="M7-21Q9-24 13-24" stroke="#b9e6f0" strokeWidth="2.8" />
    </g>
    <path d="M-9 10Q-13 20-6 16L-3 12M4 13Q5 21 10 15L9 11" fill="#804650" />
    <g className="bee-bands">
      <path d="M17 3L24 6L17 9Z" fill="#6e4051" />
    </g>
    <path fill="#ffdb66" d="M-19 0C-19-11-10-15 0-15C12-15 20-8 20 1C20 10 12 15 2 15C-12 15-19 10-19 0Z"/>
    <path fill="#ffb450" stroke="none" d="M-17 3Q-2 18 18 3C15 17-13 18-17 3"/>
    <g className="bee-bands" fill="#75424f" stroke="none">
      <path d="M1-15Q9-2 2 15Q6 15 9 14Q16 1 8-14Z"/>
      <path d="M12-12Q20-2 13 12Q26 1 12-12"/>
    </g>
    <g className="bee-face">
      <path d="M-4-12Q-5-21-12-20M4-13Q5-21 11-20" fill="none" />
      <path d="M-12-20h.1M11-20h.1" strokeWidth="4.6" />
      <path className="bee-bright" d="M-6-1v1.5M6-1v1.5" strokeWidth="3.6"/>
      <path className="bee-content" d="M-8.5-1q2.5 3 5 0m7 0q2.5 3 5 0" />
      <path d="M-2.4 2.4Q0 6 2.4 2.4" strokeWidth="1.7"/>
      <path d="M-8 4h1.8M6.2 4H8" stroke="#ff9284" strokeWidth="3.2"/>
      <path d="M-6-8l2-1" stroke="#fff9c5" strokeWidth="2.7" />
    </g>
  </g>
}
