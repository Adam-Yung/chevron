// Seeded positions keep still mode composed and prevent random jumps on resize.
const frac = x => x - Math.floor(x)
const seed = i => frac(Math.sin(i * 473.1) * 4017.38)
const items = Array.from({ length: 130 }, (_, i) => ({
  x: seed(i + 1), y: seed(i + 174), size: seed(i + 310), phase: seed(i + 690) * 6.28
}))

function light(color) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 48
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createRadialGradient(24, 24, 0, 24, 24, 24)
  gradient.addColorStop(0, '#fff')
  gradient.addColorStop(.1, color)
  gradient.addColorStop(.2, color + '66')
  gradient.addColorStop(1, color + '00')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 48, 48)
  return canvas
}

function petal(ctx, x, y, size, phase) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(phase)
  ctx.scale(size, size * (.42 + .29 * Math.cos(phase * 1.7)))
  const g = ctx.createLinearGradient(-1, -1, 1, 1)
  g.addColorStop(0, '#fffaf8')
  g.addColorStop(.52, '#ffcbd9')
  g.addColorStop(1, '#db687c')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.moveTo(-1, .1)
  ctx.bezierCurveTo(-.32, -.77, .71, -1.05, 1, -.49)
  ctx.lineTo(.86, -.18)
  ctx.bezierCurveTo(1.6, .37, -.18, 1.17, -1, .1)
  ctx.fill()
  ctx.restore()
}

// A passing pressure front draws an arc of light through the plankton and rocks the petals.
function pass(item, t, width, height, activity) {
  const { phase, size } = item
  const x = width * (frac(item.x + .004 * t * (size + .2)) * 1.06 - .03) + 13 * Math.cos(phase + t * .23)
  const y = height * (frac(item.y + .002 * t) * 1.06 - .03) + 17 * Math.sin(phase + t * .19)
  const dx = x - activity.x * width
  const dy = y - activity.y * height
  const distance = Math.sqrt(dx * dx + dy * dy) + 1
  const crest = distance / Math.min(width, height) - (1 - activity.impact) * .6
  const wave = activity.impact * Math.exp(-85 * crest * crest)
  const step = 50 * wave / distance
  return { x: x + dx * step, y: y + dy * step, wave }
}

export function createDrift() {
  const sprites = ['#ffda83', '#ffbb88', '#26ceff'].map(light)
  return (ctx, w, h, t, scene, activity) => {
    ctx.save()
    const multiplier = Math.max(.75, Math.min(w, h) / 840)
    const count = scene === 2 ? 130 : 41
    for (let i = 0; i < count; i++) {
      const item = items[i]
      const { x, y, wave } = pass(item, t, w, h, activity)
      const pulse = .5 + .5 * Math.cos(item.phase + t * (item.size + .45))
      if (scene === 1 && i < 13) {
        ctx.globalAlpha = .48 + .44 * item.size
        petal(ctx, x, y, multiplier * (4 + 8 * item.size), item.phase + .1 * t + wave * 1.4)
      } else {
        ctx.globalAlpha = Math.min(1, .08 + .56 * pulse + wave * 1.2)
        const size = (6 + 19 * item.size ** 2 + wave * 28) * multiplier
        ctx.drawImage(sprites[scene], x - size / 2, y - size / 2, size, size)
      }
    }
    ctx.restore()
  }
}
