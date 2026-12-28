// Model units are thousandths of a body length. All the fins attach to the moving spine.
const { sin, cos, min, max, hypot, PI } = Math
const step = 25
const flanks = [[0, 14], [20, 39], [52, 55], [92, 69], [165, 78], [230, 91], [305, 96],
  [390, 91], [510, 73], [635, 47], [732, 26], [780, 21], [800, 5]]
const sides = [-1, 1]

function lane(phase, side) {
  return [side * (.107 * cos(phase) - .05 * sin(phase)),
    side * (.093 * cos(phase) + .078 * sin(phase))]
}

function orbit(w, h, phase, side, open) {
  const narrow = max(0, min(1, 1.4 - w / h))
  const [u, v] = lane(phase, side)
  return [(.5 + u - side * (.174 - .018 * narrow + .015 * open)) * w,
    (.5 + v + side * (.218 + .022 * narrow + .011 * open)) * h]
}

// Sample the tangent farther back along the route for each vertebra. Integrate
// unit vectors so a fast turn or tail beat cannot lengthen the body.
function spine(w, h, phase, side, length, beat, response) {
  const points = []
  let x = 0, y = 0, heading
  for (let along = 0; along <= 1000; along += step) {
    if (along === 0 || along >= 150) {
      const [tx, ty] = lane(phase - PI / 2, side)
      const dx = tx * w, dy = ty * h
      const wave = sin(beat - along * .007) * (.044 + (along / 1000) ** 2 * (.55 + response))
      heading = Math.atan2(dy, dx) + wave
      phase -= min(.048, length * .024 / hypot(dx, dy))
    }
    const a = cos(heading), b = sin(heading)
    points.push({ x, y, a, b })
    x += a * step
    y += b * step
  }
  return (along, across = 0) => {
    const j = points[Math.floor(along / step)]
    const delta = along % step
    return [j.x + j.a * delta - j.b * across, j.y + j.b * delta + j.a * across]
  }
}

function outline(map, grow = 0) {
  const shape = new Path2D()
  const anchors = sides.flatMap(side => (side === 1 ? flanks.slice().reverse() : flanks)
    .map(([x, r]) => map(x, side * (r + grow))))
  const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  shape.moveTo(...middle(anchors.at(-1), anchors[0]))
  anchors.forEach((a, i) => shape.quadraticCurveTo(...a, ...middle(a, anchors[(i + 1) % anchors.length])))
  shape.closePath()
  return shape
}

function gradient(ctx, start, end, colors) {
  const paint = ctx.createLinearGradient(...start, ...end)
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color))
  return paint
}

function fill(ctx, shape, color) {
  ctx.fillStyle = color
  ctx.fill(shape)
}

function oval(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * PI)
  ctx.fill()
}

function pattern(ctx, gold) {
  ctx.fillStyle = gold ? '#ffc45c' : '#fff9ec'
  ctx.fillRect(0, -110, 820, 220)
  const patches = gold
    ? [[182, -48, 78, 76], [315, 65, 135, 69], [460, -38, 123, 74], [685, 17, 114, 44]]
    : [[128, -8, 66, 63], [284, 62, 62, 70], [340, -21, 82, 81], [504, 28, 72, 57], [604, -48, 47, 52], [696, 12, 29, 24]]
  ctx.fillStyle = gold ? '#fffcec' : gradient(ctx, [0, -95], [0, 95], ['#ac2518', '#ff5116', '#ff340a', '#c3240a'])
  for (const [x, y, rx, ry] of patches) {
    ctx.beginPath()
    for (let i = 0; i < 60; i++) {
      const angle = i * PI / 30
      const r = 1 + .12 * sin(angle * 4 + x) + .084 * cos(angle * 7 - y) + .04 * sin(i * 2)
      ctx.lineTo(x + rx * cos(angle) * r, y + ry * sin(angle) * r)
    }
    ctx.fill()
  }
}

// Scales, gill plates and eyes only need painting once for each fish.
function texture(canvas, gold) {
  canvas.width = 820
  canvas.height = 220
  const ctx = canvas.getContext('2d')
  ctx.translate(0, 110)
  pattern(ctx, gold)
  for (let row = -9; row <= 9; row++) {
    for (let col = 46; col >= 12; col--) {
      const x = col * 17 + (row % 2) * 8.5
      const y = row * 11
      oval(ctx, x, y, 12, 10, '#79311b0e')
      oval(ctx, x - 1, y - 1, 11, 9, sin(x * y) > .79 ? '#fffdda48' : '#ffefd212')
    }
  }
  const hull = outline((x, y) => [x, y])
  ctx.strokeStyle = '#0437421f'
  for (let width = 82; width > 0; width -= 10) {
    ctx.lineWidth = width
    ctx.stroke(hull)
  }
  ctx.fillStyle = gradient(ctx, [0, -100], [0, 100], ['#032a5666', '#51270615', '#ffe6bb07', '#fffff62a', '#fffff110', '#05294447'])
  ctx.fillRect(0, -110, 820, 220)
  for (const side of sides) {
    ctx.save()
    ctx.scale(1, side)
    ctx.lineWidth = 4
    ctx.strokeStyle = '#5c45344d'
    ctx.beginPath()
    ctx.moveTo(196, 14)
    ctx.quadraticCurveTo(207, 48, 162, 81)
    ctx.stroke()
    oval(ctx, 95, 59, 20, 13, '#583e2780')
    oval(ctx, 96, 61, 13, 8, '#251f1d')
    oval(ctx, 91, 59, 5, 3, '#fff8cc')
    oval(ctx, 55, 28, 6, 4, '#582a173f')
    ctx.restore()
  }
  const gleam = ctx.createRadialGradient(86, 8, 0, 86, 8, 49)
  gleam.addColorStop(0, '#fffdda71')
  gleam.addColorStop(1, '#fffdda00')
  oval(ctx, 86, 8, 49, 49, gleam)
  ctx.fillStyle = gradient(ctx, [0, -13], [0, 23], ['#86472976', '#ffd7aa69', '#fbf6d576', '#fffdec21'])
  ctx.beginPath()
  ctx.moveTo(301, 1)
  ctx.bezierCurveTo(367, -10, 424, -4, 626, 4)
  ctx.bezierCurveTo(463, 4, 412, 29, 301, 1)
  ctx.fill()
  return canvas
}

function body(ctx, map, skin, depth) {
  const shape = outline(map)
  ctx.save()
  ctx.clip(shape)
  // Overlap the texture strips under a smooth silhouette to seal the outer edge on turns.
  for (let x = 775; x >= 150; x -= step) {
    const [u, v] = map(x)
    const [tx, ty] = map(x + step)
    const a = (tx - u) / step, b = (ty - v) / step
    ctx.save()
    ctx.transform(a, b, -b, a, u, v)
    ctx.drawImage(skin, x, 0, 44, 220, 0, -110, 44, 220)
    ctx.restore()
  }
  const [u, v] = map(1)
  ctx.save()
  ctx.transform(u, v, -v, u, 0, 0)
  ctx.drawImage(skin, 0, 0, 170, 220, 0, -110, 170, 220)
  ctx.restore()
  fill(ctx, shape, `rgba(4,60,61,${depth})`)
  ctx.restore()
}

function fin(ctx, start, tips, bulge, shade) {
  const control = ([x, y]) => [(start[0] + x) * .5 + bulge[0], (start[1] + y) * .5 + bulge[1]]
  const shape = new Path2D()
  shape.moveTo(...start)
  shape.quadraticCurveTo(...control(tips[0]), ...tips[0])
  for (const [x, y] of tips) shape.lineTo(x, y)
  shape.quadraticCurveTo(...control(tips.at(-1)), ...start)
  shape.closePath()
  fill(ctx, shape, gradient(ctx, start, tips[6], [shade, '#ddd7be6e', '#c5e0d62b']))
  ctx.strokeStyle = '#fffcda48'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  for (const tip of tips) {
    ctx.moveTo(...start)
    ctx.quadraticCurveTo(...control(tip), ...tip)
  }
  ctx.stroke()
}

function fins(ctx, map, beat, gold) {
  const shade = gold ? '#ffbc5ea1' : '#ffe9e0c2'
  const tail = []
  const start = map(714), tip = map(936), joint = map(825)
  const bulge = joint.map((axis, i) => 2 * axis - start[i] - tip[i])
  for (let i = -10; i <= 10; i++) {
    const t = i / 10
    const fork = 915 + 102 * t ** 2 - 55 * t ** 6
    tail.push(map(fork, t * 97))
  }
  fin(ctx, start, tail, bulge, shade)
  for (const side of sides) {
    const fold = sin(beat * .66 + side * .74) * 15
    const wing = [], pelvic = []
    for (let i = -7; i <= 7; i++) {
      const angle = i * .21
      wing.push(map(331 + 82 * sin(angle) + fold, (117 + 58 * cos(angle) - fold) * side))
      pelvic.push(map(608 + 31 * sin(angle), (61 + 29 * cos(angle)) * side))
    }
    fin(ctx, map(221, 50 * side), wing, [1, 14 * side], shade)
    fin(ctx, map(502, 42 * side), pelvic, [0, 5 * side], shade)
    ctx.lineWidth = 3.6
    ctx.strokeStyle = '#d1d5a27d'
    ctx.beginPath()
    ctx.moveTo(...map(23, 28 * side))
    ctx.quadraticCurveTo(...map(36, 66 * side), ...map(89, 80 * side))
    ctx.stroke()
  }
}

// A splash near a snout briefly accelerates the stroke. Integrating the extra
// travel preserves the fish's position when the disturbance dies away.
function swim(ctx, fish, w, h, time, activity, gold) {
  const side = gold ? -1 : 1
  const length = min(w * .262, h * .331, .06 * w + .192 * h) * (gold ? .87 : 1)
  const clock = (time + fish.burst) * (gold ? .169 : .154)
  const phase = (gold ? 3.55 : 4.08) + clock + .13 * sin(clock * 3)
  const [x, y] = orbit(w, h, phase, side, activity.open)
  const distance = hypot(x / w - activity.x, y / h - activity.y)
  const dt = min(.06, max(0, time - fish.time))
  const impulse = activity.impact * max(0, 1 - 1.5 * distance)
  fish.response += (impulse - fish.response) * (1 - Math.exp(-dt * 7))
  fish.burst += fish.response * dt * 1.8
  fish.time = time
  const response = fish.response * .33
  const beat = (time + fish.burst * .6) * (gold ? 2.37 : 2.04) + .6 * cos(phase * 3) + side
  const map = spine(w, h, phase, side, length, beat, response)
  const depth = .218 + .091 * sin(clock * 2.7) + .18 * activity.open + .16 * response
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(length / 1000, length / 1000)
  ctx.save()
  ctx.translate(-19, 34)
  for (let r = 4; r < 30; r += 14) fill(ctx, outline(map, r), '#00182019')
  ctx.restore()
  fins(ctx, map, beat, gold)
  body(ctx, map, fish.skin, depth)
  ctx.restore()
}

export function createShoal() {
  const fish = gold => ({ skin: texture(document.createElement('canvas'), gold), time: 0, response: 0, burst: 0 })
  let pair
  return function draw(ctx, width, height, time, activity) {
    if (!width || !height) return
    pair ??= [fish(false), fish(true)]
    const seconds = activity.still ? 0 : time
    swim(ctx, pair[0], width, height, seconds, activity, false)
    swim(ctx, pair[1], width, height, seconds, activity, true)
  }
}
