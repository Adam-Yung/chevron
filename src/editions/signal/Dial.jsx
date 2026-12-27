import { memo, useContext, useMemo } from 'react'
import { SettingsContext } from '../../settings/SettingsProvider'
import formatDate from '../../lib/formatDate'

// Seven columns of eleven bits, each read from top to bottom. The colon takes two columns.
const glyphs = {
  '0': ['00111111100', '01111111110', '11000000011', '11000000011', '11000000011', '01111111110', '00111111100'],
  '1': ['00100000011', '01100000011', '11000000011', '11111111111', '11111111111', '00000000011', '00000000011'],
  '2': ['01100000111', '11100001111', '11000011111', '11000111011', '11001110011', '11111100011', '01111000011'],
  '3': ['01100000110', '11100000111', '11001100011', '11001100011', '11001100011', '11111111111', '01110011110'],
  '4': ['00000111000', '00011111000', '00111011000', '01110011000', '11111111111', '11111111111', '00000011000'],
  '5': ['11111100110', '11111100111', '11001100011', '11001100011', '11001100011', '11001111111', '11000111110'],
  '6': ['00111111110', '01111111111', '11101100011', '11001100011', '11001100011', '11101111111', '01100111110'],
  '7': ['11000000000', '11000000111', '11000011111', '11001111000', '11111100000', '11110000000', '11000000000'],
  '8': ['01110011110', '11111111111', '11001100011', '11001100011', '11001100011', '11111111111', '01110011110'],
  '9': ['01111000110', '11111100111', '11001100011', '11001100011', '11001100111', '11111111110', '01111111100'],
  ':': ['00110001100', '00110001100']
}

function pathFor(columns) {
  return columns.map((column, x) => [...column].map((bit, y) =>
    bit === '1' ? `M${x + 0.5} ${y + 0.5}v0` : ''
  ).join('')).join('')
}

const dots = Object.fromEntries(Object.entries(glyphs).map(([key, columns]) => [key, pathFor(columns)]))
const unlit = pathFor(Array(7).fill('11111111111'))

const Digits = memo(function Digits({ text }) {
  if (!/^\d{1,2}(:\d\d){1,2}$/.test(text)) return <span className="s-plain">{text}</span>
  const chars = [...(text[1] === ':' ? '0' + text : text)]
  const width = chars.reduce((x, ch) => x + glyphs[ch].length + 2, -2)
  let cursor = 0
  return <svg viewBox={`0 0 ${width} 11`} fill="none" strokeWidth=".79" strokeLinecap="round" aria-hidden="true">
    {chars.map((ch, i) => {
      const start = cursor
      cursor += glyphs[ch].length + 2
      return <g key={i} transform={`translate(${start} 0)`}>
        {ch !== ':' && <path stroke="#303133" d={unlit} />}
        <path className="s-lit" key={ch} stroke="currentColor" d={dots[ch]} />
      </g>
    })}
  </svg>
})

function dateFormatter(locale, short) {
  const length = short ? 'short' : 'long'
  const options = { weekday: length, day: 'numeric', month: length }
  try { return new Intl.DateTimeFormat(locale, options) }
  catch { return new Intl.DateTimeFormat('en', options) }
}

export default function Dial({ now, countdown, weather }) {
  const { general, menu } = useContext(SettingsContext)
  const format = menu.time.format || 'h:mm'
  const clock = formatDate(now, format)
  const twelve = /^h{1,2}:mm(:ss)?( [tT]{2})?$/.test(format)
  const value = countdown || (twelve ? clock.split(' ')[0] : clock)
  const period = twelve ? formatDate(now, 'TT') : ''
  const compact = Boolean(weather)
  const formatter = useMemo(() => dateFormatter(general.locale, compact), [general.locale, compact])
  const local = formatDate(now, twelve ? 'h:mm TT' : 'HH:mm')
  const date = formatter.format(now)

  return <div className="s-dial">
    <div className="s-digits" role="timer" aria-label={countdown || `${value} ${period}`.trim()}>
      <Digits text={value} />
      {twelve && !countdown && <span className="s-period" aria-hidden="true">
        <span data-lit={period === 'AM'}>AM</span><span data-lit={period === 'PM'}>PM</span>
      </span>}
    </div>
    <div className="s-dateline">
      <span title={date}>{countdown ? local : date}</span>
      {weather}
    </div>
  </div>
}
