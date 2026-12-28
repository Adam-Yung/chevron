// One ribbon of parallel traces, viewed edge on. Its two horizontal axes are
// distance across the scope (x) and depth through the ribbon (z), both 0…1.
const STEPS = 132
const { sin, cos, PI } = Math
const TAU = 2 * PI

function drift(x, z, t) {
  const bend = x - 0.53 + 0.167 * (z - 0.5) + 0.036 * sin(t + z)
  const crest = cos(17 * bend + 0.72 * sin(0.83 * t + 5 * z))
  const twist = sin(9 * x - 4 * z + t)
  return (0.78 + 0.21 * twist) * crest + 0.24 * twist
}

function orbit(x, z, t) {
  const phase = TAU * z + t
  const tilt = 0.65 * sin(phase) * cos(13 * x - 0.3 * t)
  return tilt + 0.72 * sin(10 * x + 0.4 * t) * cos(phase)
}

function pulse(x, z, t) {
  const phase = x * 32 + z * 2.8 - 0.8 * t
  return Math.tanh(2.2 * sin(phase)) * (0.67 + 0.35 * cos(z * 4 + 2.6 * t + x * 18))
}

const shapes = [drift, orbit, pulse]
const inks = ['#e64515', '#f75319', '#ff6223', '#ff692a', '#ff7032', '#ff8044']

// A strong pointer or keyboard impulse can push a crest over the frame.
function softenPeak(y) {
  if (Math.abs(y) < 0.39) return y
  return Math.sign(y) * (0.39 + 0.09 * Math.tanh((Math.abs(y) - 0.39) / 0.09))
}

function plot(context, width, height, state) {
  const { time, weights, x, y, energy } = state
  const lines = Math.min(34, Math.max(20, Math.floor(width / 15)))
  const envelope = state.envelope
  const active = shapes.map((shape, i) => ({ shape, weight: weights[i] })).filter(item => item.weight)
  for (let i = 0; i <= STEPS; i++) {
    const position = i / STEPS
    const distance = position - 0.5 - 0.2 * x
    const spread = sin(PI * position) ** 2
    envelope[i] = spread * (0.64 + 0.36 / (1 + 9 * distance * distance)) * (0.41 + 0.08 * energy)
  }

  context.clearRect(0, 0, width, height)
  context.lineWidth = 1.1
  for (let n = 0; n < lines; n++) {
    const z = n / (lines - 1)
    context.beginPath()
    context.globalAlpha = 0.32 + 0.66 * z
    context.strokeStyle = inks[Math.floor(n * inks.length / lines)]
    for (let i = 0; i <= STEPS; i++) {
      const u = i / STEPS
      const warped = u - (0.2 * x + 0.05 * y * (z - 0.5)) * envelope[i]
      let point = 0
      for (const { shape, weight } of active) point += weight * shape(warped, z, time)
      const offset = softenPeak((point + y * 0.32) * envelope[i])
      context.lineTo(u * width, (0.5 - offset) * height)
    }
    context.stroke()
  }
}

function update(state, target, dt) {
  const follow = 1 - Math.exp(-10 * dt)
  state.time += dt * 0.78
  state.energy = Math.min(1, state.energy * Math.exp(-4 * dt) + target.hit)
  target.hit = 0
  state.x += follow * (target.x - state.x)
  state.y += follow * (target.y - state.y)
  for (let i = 0; i < shapes.length; i++) {
    const end = Number(target.mode === i)
    const diff = end - state.weights[i]
    state.weights[i] = Math.abs(diff) < 0.001 ? end : state.weights[i] + diff * follow
  }
}

// A stopped scope only paints on resize. Time advances in small visible
// increments so a background tab or suspended laptop never skips ahead.
export function watchScope(canvas, target, animated) {
  const context = canvas.getContext('2d')
  if (!context) return
  const state = target.state ||= {
    x: 0, y: 0, time: 0, energy: 0, envelope: new Float32Array(STEPS + 1),
    weights: shapes.map((_, i) => Number(i === target.mode))
  }
  if (!animated) state.weights = shapes.map((_, i) => Number(i === target.mode))
  let width, height, frame, previous
  const paint = now => {
    const dt = previous ? Math.min(0.05, Math.max(0, (now - previous) / 1000)) : 0
    previous = now
    update(state, target, dt)
    plot(context, width, height, state)
    frame = requestAnimationFrame(paint)
  }
  const refresh = () => {
    cancelAnimationFrame(frame)
    previous = null
    if (!width || !height || document.hidden) return
    if (animated) paint(performance.now())
    else plot(context, width, height, state)
  }
  const resize = () => {
    const ratio = Math.min(2, window.devicePixelRatio)
    const nextWidth = canvas.clientWidth
    const nextHeight = canvas.clientHeight
    if (nextWidth === width && nextHeight === height) return
    width = nextWidth
    height = nextHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.scale(ratio, ratio)
    refresh()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  document.addEventListener('visibilitychange', refresh)
  resize()
  return () => {
    observer.disconnect()
    document.removeEventListener('visibilitychange', refresh)
    cancelAnimationFrame(frame)
  }
}
