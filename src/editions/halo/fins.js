const { sin, cos, abs } = Math
const coral = { body: '#ff9d69', fin: '#ff8163', spot: '#fff6da', cheek: '#fa6974' }
const honey = { body: '#ffda70', fin: '#ffa04c', spot: '#ff9561', cheek: '#ff8380' }

function oval(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI)
  ctx.fill()
}

export function drawBubble(ctx, pose, age, radius) {
  const x = 16 * pose.turn + 3.5 * sin(age * 5)
  const y = -2 + 16 * pose.tilt * pose.turn ** 2 - age * 37
  const r = radius * (.66 + age * .64)
  ctx.save()
  ctx.translate(pose.x, pose.y)
  ctx.scale(pose.size, pose.size)
  ctx.globalAlpha *= sin(age * Math.PI)
  oval(ctx, x, y, r, r, '#fffdf680')
  ctx.lineWidth = 1.1
  ctx.strokeStyle = '#fffefa'
  ctx.stroke()
  oval(ctx, x - .36 * r, y - .4 * r, .65, .65, '#fff')
  ctx.restore()
}

function fins(ctx, turn, beat, color) {
  ctx.fillStyle = color.fin
  // Both side fins paddle into view when the fish turns toward us.
  if (abs(turn) < .68) {
    const reach = (.68 - abs(turn)) * (9 + 2 * sin(beat))
    for (const side of [-1, 1]) {
      oval(ctx, 12 * side, 3, reach, 3.7, color.fin)
      ctx.stroke()
    }
  }
  ctx.save()
  ctx.scale(turn, 1)
  ctx.beginPath()
  ctx.moveTo(-8, -7)
  ctx.bezierCurveTo(-13, -18, -2, -20, 5, -9)
  ctx.fill()
  ctx.stroke()
  ctx.translate(-12, 0)
  ctx.rotate(.32 * sin(beat))
  ctx.scale(.9 + .13 * cos(beat), 1)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(-7, -12, -21, -15, -14, -1)
  ctx.bezierCurveTo(-19, 12, -10, 13, 0, 0)
  ctx.fill()
  ctx.stroke()
  ctx.lineWidth = 1.65
  ctx.strokeStyle = '#ffe7ac'
  ctx.beginPath()
  ctx.moveTo(-11, -5)
  ctx.lineTo(-7, -2)
  ctx.moveTo(-11, 4)
  ctx.lineTo(-8, 2)
  ctx.stroke()
  ctx.restore()
}

function markings(ctx, turn, beat, color) {
  ctx.save()
  ctx.scale(turn, 1)
  if (color === coral) {
    ctx.fillStyle = color.spot
    ctx.beginPath()
    ctx.moveTo(-9, -9)
    ctx.quadraticCurveTo(-4, -12, 0, -11)
    ctx.quadraticCurveTo(-6, -5, -3, 7)
    ctx.lineTo(-10, 6)
    ctx.quadraticCurveTo(-12, 0, -9, -9)
    ctx.fill()
  } else {
    oval(ctx, -6, -5, 3.7, 3.7, color.spot)
    oval(ctx, -10, -.3, 1.6, 1.6, color.spot)
  }
  ctx.restore()
  ctx.save()
  ctx.translate(-5 * turn, 2)
  ctx.scale(turn, 1)
  ctx.rotate(.26 * sin(beat + 1))
  ctx.lineWidth = 1.35
  ctx.fillStyle = color.fin
  ctx.beginPath()
  ctx.moveTo(0, .5)
  ctx.bezierCurveTo(-12, -6, -11, 9, -.5, 4)
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

function face(ctx, turn, color) {
  const mouth = turn * 11.8
  for (const side of [-1, 1]) {
    const visible = Math.min(1, 2 - 3.75 * side * turn)
    if (visible <= 0) continue
    const x = mouth + 5.8 * side
    oval(ctx, x, -1.6, 2.35 * visible, 2.75, '#552f48')
    oval(ctx, x - .45, -2.65, .88 * visible, .88, '#fff')
    oval(ctx, x - turn, 2.35, 2.65 * visible, 1.42, color.cheek)
  }
  ctx.beginPath()
  ctx.moveTo(mouth - 2, .6)
  ctx.quadraticCurveTo(mouth, 3.7, mouth + 2, .6)
  ctx.lineWidth = 1.45
  ctx.stroke()
}

export function drawFish(ctx, pose, time, small) {
  const { x, y, turn, tilt, size } = pose
  const color = small ? honey : coral
  const beat = small ? time * 5.1 + 2.6 : time * 4.5
  const width = 13.3 + abs(turn) * 3.5
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  oval(ctx, -3 * turn, 11, width, 5.3, '#70538526')
  ctx.rotate(turn * (tilt + .055 * cos(beat)))
  ctx.lineWidth = 1.9
  fins(ctx, turn, beat, color)
  oval(ctx, 0, 0, width, 12, color.body)
  ctx.save()
  ctx.clip()
  oval(ctx, 3 * turn, 12, 17, 7.3, '#fff5ce')
  markings(ctx, turn, beat, color)
  oval(ctx, 4 * turn, -8.1, 3, 1.28, '#fff8d2')
  ctx.restore()
  ctx.beginPath()
  ctx.ellipse(0, 0, width, 12, 0, 0, 2 * Math.PI)
  ctx.stroke()
  face(ctx, turn, color)
  ctx.restore()
}
