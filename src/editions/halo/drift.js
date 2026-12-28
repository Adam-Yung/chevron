import { createTadpoles } from './tadpoles'

// Fixed seeds keep a still frame composed. The points advance independently
// of the controls and a nearby wave displaces them along its direction of travel.
const frac = n => n - Math.floor(n)
const seed = n => frac(Math.sin(n * 473.1) * 4017.38)
const items = Array.from({ length: 64 }, (_, i) => ({
  x: seed(i + 1), y: seed(i + 174), size: seed(i + 310), phase: seed(i + 690) * 6.28
}))

function pass(item, t, width, height, activity) {
  const { phase, size } = item
  const x = width * (frac(item.x + .0025 * t * (size + .2)) * 1.12 - .06) + 13 * Math.cos(phase + t * .23)
  const y = height * (frac(item.y + .0015 * t) * 1.12 - .06) + 17 * Math.sin(phase + t * .19)
  const dx = x - activity.x * width
  const dy = y - activity.y * height
  const distance = Math.sqrt(dx * dx + dy * dy) + 1
  const crest = distance / Math.min(width, height) - (1 - activity.impact) * .6
  const wave = activity.impact * Math.exp(-85 * crest * crest)
  const step = 25 * wave / distance
  return { x: x + dx * step, y: y + dy * step, wave }
}

function paint(ctx, i, scene, phase) {
  if (scene === 2 && i > 36) {
    ctx.fillStyle = '#ffffc2'
    ctx.beginPath()
    ctx.arc(0, 0, .36, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha *= .18
    ctx.beginPath()
    ctx.arc(0, 0, 1.2, 0, Math.PI * 2)
    ctx.fill()
    return
  }
  ctx.beginPath()
  if (i % 5 === 2) {
    ctx.rotate(phase)
    ctx.fillStyle = scene === 0 ? '#fffef6' : '#ffebbd'
    ctx.moveTo(-1, 0)
    ctx.bezierCurveTo(-.2, -.8, 1.3, -1, .9, -.15)
    ctx.bezierCurveTo(1.5, .27, .7, 1.17, -1, 0)
  } else if (i % 5 === 1) {
    ctx.scale(.82, 1.08)
    ctx.fillStyle = scene === 2 ? '#fff5af' : '#fffdf6'
    ctx.moveTo(0, -1.35)
    ctx.quadraticCurveTo(.12, -.14, 1, 0)
    ctx.quadraticCurveTo(.12, .14, 0, 1.35)
    ctx.quadraticCurveTo(-.12, .14, -1, 0)
    ctx.quadraticCurveTo(-.12, -.14, 0, -1.35)
  } else {
    ctx.fillStyle = i % 3 === 0 ? ['#e699b9', '#5aafa6', '#7462ac'][scene] : '#fffef4'
    ctx.ellipse(0, 0, 1.34, .36, Math.sin(phase) * .17, 0, Math.PI * 2)
  }
  ctx.fill()
}

export function createDrift() {
  const tadpoles = createTadpoles()
  return (ctx, w, h, t, scene, activity) => {
    tadpoles(ctx, w, h, t, scene, activity)
    const scale = Math.max(.66, Math.min(1.4, Math.min(w, h) / 855))
    const count = scene === 2 ? 64 : 37
    for (let i = 0; i < count; i++) {
      const item = items[i]
      const { x, y, wave } = pass(item, t, w, h, activity)
      const pulse = .5 + .5 * Math.cos(item.phase + t * (item.size + .45))
      const size = (5 + 6 * item.size + wave * 7) * scale
      ctx.save()
      ctx.globalAlpha = Math.min(1, (.41 + .46 * pulse + .6 * wave) * (i % 5 === 1 ? 1 : .71))
      ctx.translate(x, y)
      ctx.scale(size, size)
      paint(ctx, i, scene, item.phase + .14 * t + wave)
      ctx.restore()
    }
  }
}
