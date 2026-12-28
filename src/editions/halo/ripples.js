// A wave packet contains a dark trough, a sunlit crest and two finer trailing waves.
// Rasterize it once. Travelling waves vary in radius and energy, never in pixel cost at rest.
const size = 720
const glow = [[131, 231, 218], [255, 192, 197], [53, 211, 255]]
const bell = x => Math.exp(-x * x)

function waveProfile(r, a) {
  const notch = Math.sin(3 * a + .7) + .4 * Math.sin(7 * a - 2) + .12 * Math.sin(13 * a)
  const d = (r - .88) * 114 + notch * .59
  const sun = .64 + .36 * Math.sin(2 * a + .29)
  const fine = .86 + .14 * Math.sin(a * 19 + Math.sin(a * 4) * 2)
  const light = sun * fine * (bell(d) + .32 * bell((d + 5.4) * .83) + .15 * bell((d + 9) * 1.34))
  const shadow = .49 * bell((d + 2) * .65) + .3 * bell((d - 1.75) * .58)
  return { light, shadow }
}

function crest(scene) {
  const bitmap = document.createElement('canvas')
  bitmap.width = bitmap.height = size
  const ctx = bitmap.getContext('2d')
  const pixels = ctx.createImageData(size, size)
  const values = pixels.data
  const tint = glow[scene]
  for (let i = 0; i < size * size; i++) {
    const x = i % size - size / 2, y = Math.floor(i / size) - size / 2
    const r = Math.sqrt(x * x + y * y) * 2 / size
    if (r > .97 || r < .74) continue
    const { light, shadow } = waveProfile(r, Math.atan2(y, x))
    const bright = light / (light + shadow + .00001)
    for (let k = 0; k < 3; k++) values[4 * i + k] = (tint[k] + 65 * light ** 2) * bright
    values[4 * i + 3] = (light + shadow) * 255
  }
  ctx.putImageData(pixels, 0, 0)
  return bitmap
}

const frames = []
export function createRipples() {
  const rings = []
  let scene
  function change(next) {
    scene = next
  }
  function emit(x, y, radius, power, duration) {
    if (rings.length >= 12) rings.shift()
    rings.push({ x, y, radius, power, duration, age: 0 })
  }
  function draw(ctx, dt, span) {
    if (!rings.length) return
    const sprite = frames[scene] ??= crest(scene)
    ctx.save()
    for (let i = rings.length - 1; i >= 0; i--) {
      const ring = rings[i]
      ring.age += dt
      const t = ring.age / ring.duration
      if (t >= 1) {
        rings.splice(i, 1)
        continue
      }
      const strength = ring.power * (1 - t) ** 2 * Math.min(1, t * 24)
      // Group velocity drops as the wake spreads and loses energy.
      const radius = ring.radius + span * (.12 + .5 * ring.power) * t * (1.46 - .46 * t)
      ctx.globalAlpha = Math.min(1, strength * (scene === 2 ? 1.52 : .93))
      ctx.drawImage(sprite, ring.x - radius, ring.y - radius, 2 * radius, 2 * radius)
    }
    ctx.restore()
  }
  return { change, emit, draw, clear: () => { rings.length = 0 } }
}
