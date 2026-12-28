import { edgePoint, expand } from './contour'

// The broad, tinted stroke is the trough on the far side of the white waterline.
const ink = ['#ba6c9a', '#499f96', '#775296']
const life = { tap: 1.24, drag: .92, land: 1.08, return: 1.5, type: 1.02, open: 1.8, close: 1.62, panel: 1.47, idle: 2.7 }
const follows = new Set(['type', 'open', 'close', 'panel', 'idle'])

function trace(ctx, shape, offset) {
  const { x, y, w, h, rx, ry } = expand(shape, offset)
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, { x: rx, y: ry })
  return 2 * (w + h - 2 * (rx + ry)) + Math.PI * (rx + ry)
}

function stroke(ctx, paint, width, alpha) {
  ctx.lineWidth = width
  ctx.strokeStyle = paint
  ctx.globalAlpha = alpha
  ctx.stroke()
}

// A few separated brush strokes hugging the live outline. The unequal lengths and
// small oscillation make the water lap at the sides without circling like a spinner.
function waterline(ctx, shape, scale, time) {
  const swell = Math.sin(time * 1.73)
  const length = trace(ctx, shape, (16 + 2 * swell) * scale)
  ctx.lineDashOffset = length * (.067 + .008 * Math.sin(time * 1.37))
  ctx.setLineDash([.052, .023, .013, .238, .042, .17, .008, .014, .064, .196, .033, .147].map(n => n * length))
  stroke(ctx, '#fffefa', scale * (5.4 + .3 * swell), .86)
  ctx.setLineDash([])
  ctx.lineDashOffset = 0
}

function gleam(ctx, shape, ring, offset) {
  if (!ring.point) return '#fffefa'
  // A first keystroke can lift the whole panel. Keep its wave attached to the input side.
  const target = ring.point.top ? { x: ring.point.x, y: shape.y } : ring.point
  const { x, y } = edgePoint(shape, target)
  const range = 45 + offset * 2.7
  const gradient = ctx.createRadialGradient(x, y, offset, x, y, range)
  gradient.addColorStop(0, '#fffefa')
  gradient.addColorStop(.5, '#fffefab0')
  gradient.addColorStop(1, '#fffefa00')
  return gradient
}

function drawWave(ctx, shape, ring, scale, tint) {
  const t = ring.age / life[ring.kind]
  const energy = ring.power * (1 - t) ** 1.6 * Math.min(1, t * 13)
  const travel = ring.kind === 'type' ? 68 : life[ring.kind] * 112
  const gap = scale * (5 + travel * t * (1.5 - .5 * t))
  const length = trace(ctx, shape, gap)
  const paint = gleam(ctx, shape, ring, gap)
  if (!ring.point) {
    stroke(ctx, tint, scale * 8, energy * .21)
    stroke(ctx, '#fffefa', scale * 3.3, energy * .54)
    ctx.setLineDash([.095, .125, .023, .196, .129, .195, .054, .183].map(n => n * length))
    ctx.lineDashOffset = length * (.06 + .026 * t)
  }
  stroke(ctx, paint, scale * 4.6, energy)
  ctx.setLineDash([])
  ctx.lineDashOffset = 0
  if (gap > 18 * scale) {
    trace(ctx, shape, gap - scale * 13)
    stroke(ctx, paint, scale * 2.3, energy * .64)
  }
}

export function createRipples() {
  let rings = []
  function emit(kind, shape, power, point) {
    // The live perimeter follows changing modes. Drag and open-water wakes
    // stay at their point of release.
    if (follows.has(kind) && kind !== 'type') {
      rings = rings.filter(r => !follows.has(r.kind) || r.kind === 'type')
    }
    if (rings.length >= 10) rings.shift()
    rings.push({ kind, shape, power, point, age: 0 })
  }
  // A landing is a real collision. Keep the wake on the rim at contact,
  // even when the frog immediately hops back or the bubble is dragged away.
  function source(ring, current) {
    if (ring.kind === 'land') return ring.shape
    return follows.has(ring.kind) || ring.point ? current : ring.shape
  }
  function draw(ctx, dt, span, scene, time, current) {
    const scale = Math.max(.68, Math.min(1.26, span / 770))
    ctx.save()
    ctx.lineCap = 'round'
    for (let i = rings.length - 1; i >= 0; i--) {
      const ring = rings[i]
      ring.age += dt
      if (ring.age >= life[ring.kind]) rings.splice(i, 1)
      else drawWave(ctx, source(ring, current), ring, scale, ink[scene])
    }
    waterline(ctx, current, scale, time)
    ctx.restore()
  }
  return { emit, draw, clear: () => { rings = [] } }
}
