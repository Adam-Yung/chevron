// A small foreground layer lets the feet disturb water on the lily pad and
// search rim. The full pond continues to draw its wake behind the launcher.
const ink = '#744866'
const foam = '#fffef8'
const width = 360, height = 128, baseline = 94
const duration = .82
const tau = 2 * Math.PI

// Release, flight time, horizontal travel, peak height and bead radius.
// Each bead fans out from the corresponding foot rather than the body's centre.
const drops = [
  [.015, .46, -90, 58, 7.7], [.042, .32, -110, 26, 5.1], [.093, .49, -56, 69, 3.8],
  [.018, .43, 92, 49, 8.4], [.082, .51, 67, 72, 4.6], [.065, .29, 111, 21, 4.1]
]

function water(ctx, thickness) {
  ctx.fillStyle = '#a9e8ed'
  ctx.fill()
  stripe(ctx, ink, thickness)
}

function stripe(ctx, paint, thickness) {
  ctx.strokeStyle = paint
  ctx.lineWidth = thickness
  ctx.stroke()
}

function ripple(ctx, t, span, depth) {
  if (t < 0 || t >= 1) return
  const travel = t * (2 - t)
  const rx = 18 + span * travel
  const ry = 3 + depth * travel
  ctx.save()
  ctx.globalAlpha *= (1 - t * t) * Math.min(1, .35 + t * 7)
  ctx.beginPath()
  // Foreshorten the circles to match the angle of the illustrated pad.
  ctx.ellipse(0, 0, rx, ry, 0, -.94, 1.18)
  ctx.moveTo(rx * Math.cos(1.29), ry * Math.sin(1.29))
  ctx.ellipse(0, 0, rx, ry, 0, 1.29, 4.04)
  stripe(ctx, '#6396b47e', 6 - 2 * t)
  stripe(ctx, foam, 3.7 - 2.4 * t)
  ctx.restore()
}

function crest(ctx, age, side) {
  const t = age / .29
  if (t > 1) return
  ctx.save()
  ctx.globalAlpha *= Math.min(1, (1 - t) * 4)
  ctx.translate(side * (22 + 40 * t), 0)
  ctx.scale(side * (.55 + .58 * t), .1 + Math.sin(t ** .78 * Math.PI))
  ctx.beginPath()
  ctx.moveTo(-11, 5)
  ctx.bezierCurveTo(15, 1, 3, -23, 16, -20)
  ctx.bezierCurveTo(26, -18, 14, -8, 21, -10)
  ctx.bezierCurveTo(37, -37, 51, -21, 40, -14)
  ctx.bezierCurveTo(24, -5, 42, -2, 49, -7)
  ctx.bezierCurveTo(61, -15, 70, -3, 53, 1)
  ctx.quadraticCurveTo(30, 7, -11, 5)
  water(ctx, 2.2)
  ctx.beginPath()
  ctx.moveTo(10, -10)
  ctx.quadraticCurveTo(12, -18, 15, -16)
  ctx.moveTo(27, -13)
  ctx.quadraticCurveTo(32, -20, 38, -20)
  stripe(ctx, foam, 3.8)
  ctx.restore()
}

function bead(ctx, age, [delay, flight, dx, peak, r]) {
  const t = (age - delay) / flight
  if (t < 0 || t >= 1) return
  const x = Math.sign(dx) * 40 + dx * t
  const y = -4 * peak * t * (1 - t)
  const dy = 4 * peak * (2 * t - 1)
  ctx.save()
  ctx.translate(x, y)
  // Stretch along the tangent during launch, then round out at the apex.
  const stretch = 1 + .46 * (2 * t - 1) ** 2
  const size = r * Math.min(1, t * 8, (1 - t) * 7)
  ctx.rotate(Math.atan2(dx, -dy))
  ctx.scale(size / Math.sqrt(stretch), size * stretch)
  ctx.beginPath()
  ctx.arc(0, 0, 1, 0, tau)
  water(ctx, 2 / r)
  ctx.beginPath()
  ctx.arc(-.27, -.29, .32, 0, tau)
  ctx.fillStyle = foam
  ctx.fill()
  ctx.restore()
}

export function createSplash(root) {
  const canvas = document.createElement('canvas')
  canvas.className = 'pond-splash'
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:absolute;z-index:5;pointer-events:none'
  const ctx = canvas.getContext('2d')
  let age, end, depth
  function clear() {
    canvas.remove()
  }
  function land({ x, y }, scale, home, layer = root) {
    if (!ctx) return
    const size = Math.max(.48, Math.min(1.2, scale * (home ? 1 : 1.2)))
    const ratio = Math.min(2, window.devicePixelRatio || 1) * size
    canvas.width = Math.ceil(width * ratio)
    canvas.height = Math.ceil(height * ratio)
    Object.assign(canvas.style, {
      left: x - width / 2 * size + 'px', top: y - baseline * size + 'px',
      width: width * size + 'px', height: height * size + 'px'
    })
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, canvas.width / 2, baseline * canvas.height / height)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    age = 0
    end = duration
    depth = home ? 20 : 10
    canvas.style.zIndex = layer === root ? '5' : 'calc(var(--z-popover) + 2)'
    layer.append(canvas)
    draw(0)
  }
  function draw(dt) {
    if (!canvas.parentNode) return
    age += dt
    if (age >= end) return clear()
    ctx.clearRect(-width / 2, -baseline, width, height)
    ctx.globalAlpha = Math.min(1, (end - age) * 8)
    ripple(ctx, age / duration, 120, depth)
    ripple(ctx, (age - .13) / .62, 97, depth * .7)
    crest(ctx, age, -1)
    crest(ctx, age, 1)
    for (const drop of drops) bead(ctx, age, drop)
  }
  function release() {
    if (canvas.parentNode) end = Math.min(end, age + .125)
  }
  return { land, draw, clear, release }
}
