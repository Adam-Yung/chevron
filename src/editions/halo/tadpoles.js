// One shared orbit keeps the little pair together, even when a splash startles them.
const { sin, cos, min, max, hypot } = Math
const colors = [
  ['#633c5b', '#915c7c', '#b37898'],
  ['#453f66', '#62618a', '#8b87ae'],
  ['#3a315e', '#544576', '#80679f']
]

function route(w, h) {
  const portrait = min(1, max(0, (1.25 - w / h) * 2))
  // Narrow split-screen windows have a nearly full-height bubble in the middle.
  const tight = min(1, max(0, (510 - max(w, h)) / 180))
  const fit = (value, small) => value + (small - value) * tight
  return {
    x: w * fit(.24 + .07 * portrait, .138), y: h * fit(.66 + .1 * portrait, .75),
    rx: min(h * .125, w * fit(.068 + .036 * portrait, .051)),
    ry: min(w * .115, h * fit(.083 - .033 * portrait, .079)),
    size: min(1.27, .39 + min(w, h) * .0007) * (1 - .14 * tight)
  }
}

function place(path, phase) {
  const { x, y, rx, ry } = path
  return {
    x: x + rx * cos(phase), y: y + ry * sin(phase),
    angle: Math.atan2(ry * cos(phase), -rx * sin(phase))
  }
}

function bubble(ctx, t) {
  const age = t % 1
  const opacity = ctx.globalAlpha
  ctx.globalAlpha *= sin(age * Math.PI)
  ctx.fillStyle = '#fffdf6'
  ctx.beginPath()
  ctx.arc(-27 - age * 31, -12 - age * 8, 1.1 + age * 1.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = opacity
}

// Propagate the beat along fixed-length segments. Both edges taper toward one tip.
function body(ctx, phase, startle) {
  const back = []
  let x = -7, y = 0
  ctx.beginPath()
  ctx.moveTo(x, 5.1)
  for (let i = 1; i <= 24; i++) {
    const s = i / 24
    const angle = -.48 * s + (.33 + (.78 + .24 * startle) * s) * sin(phase - 5.6 * s)
    const dx = cos(angle), dy = sin(angle)
    x -= 1.58 * dx
    y += 1.58 * dy
    const radius = 3.6 * (1 - s) + .71 * sin(s * Math.PI)
    ctx.lineTo(x + radius * dy, y + radius * dx)
    back.push(x - radius * dy, y - radius * dx)
  }
  for (let i = back.length - 4; i >= 0; i -= 2) ctx.lineTo(back[i], back[i + 1])
  ctx.bezierCurveTo(-5, -12, 10, -12.5, 10, 0)
  ctx.bezierCurveTo(10, 11.3, -3, 12.6, -7, 5.1)
  ctx.fill()
  ctx.stroke()
}

function oval(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI)
  ctx.fill()
}

function swim(ctx, pose, size, palette, beat, startle) {
  const [ink, base, blush] = palette
  ctx.save()
  ctx.translate(pose.x, pose.y)
  ctx.rotate(pose.angle - .054 * sin(beat))
  ctx.scale(size, size)
  bubble(ctx, beat * .085)
  bubble(ctx, beat * .085 + .52)
  ctx.fillStyle = base
  ctx.strokeStyle = ink
  ctx.lineJoin = 'round'
  ctx.lineWidth = 1.55
  body(ctx, beat, startle)
  oval(ctx, -2, -.4, 3.7, 4.1, blush)
  oval(ctx, -3.6, -1, 1.2, 1.6, '#fff3ebaf')
  for (const side of [-1, 1]) {
    oval(ctx, 3, side * 5, 2.25, 2, '#fff6e8')
    oval(ctx, 3.75, side * 5, 1.6, 1.56, '#382443')
    oval(ctx, .2, side * 6.2, 1.35, .86, '#ffb4ad')
  }
  ctx.lineWidth = .92
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(5.9, -1.35)
  ctx.quadraticCurveTo(7.6, 0, 5.9, 1.35)
  ctx.stroke()
  ctx.restore()
}

function wave(pose, w, h, activity) {
  const d = hypot(pose.x - w * activity.x, pose.y - h * activity.y) / min(w, h)
  const front = (1 - activity.impact) * .6
  return activity.impact * Math.exp(-65 * (d - front) ** 2)
}

export function createTadpoles() {
  let previous = 0, burst = 0, extra = 0
  return (ctx, w, h, seconds, scene, activity) => {
    if (w <= 0 || h <= 0) return
    const path = route(w, h)
    const dt = min(.1, max(0, seconds - previous))
    previous = seconds
    const t = activity.still ? 0 : seconds + extra
    const phase = -1.92 + .32 * t + .12 * sin(.9 * t)
    const leader = place(path, phase)
    const friend = place(path, phase - 1.18 + .09 * sin(.62 * t))
    const impact = max(wave(leader, w, h, activity), wave(friend, w, h, activity))
    burst = activity.still ? 0 : burst + (impact - burst) * (1 - Math.exp(-7 * dt))
    extra += dt * burst * 3.6
    ctx.save()
    ctx.globalAlpha *= .84 - .21 * activity.open
    swim(ctx, leader, path.size, colors[scene], 2.1 + 3.4 * t, burst)
    swim(ctx, friend, path.size * .84, colors[scene], 4.8 + 3.8 * t, burst)
    ctx.restore()
  }
}
