import { drawBubble, drawFish } from './fins'

const { sin, cos, min, max, hypot } = Math

// Keep the school below the bubble in portrait and to its left in landscape.
export function route(w, h) {
  const portrait = min(1, max(0, (1.22 - w / h) * 2.5))
  const tight = min(1, max(0, (560 - max(w, h)) / 190))
  const fit = (value, small) => value + (small - value) * tight
  return {
    x: w * fit(.235 + .054 * portrait, .164), y: h * fit(.65 + .108 * portrait, .72),
    rx: min(h * .157, w * fit(.078 + .042 * portrait, .074)),
    ry: min(w * .115, h * fit(.078 - .025 * portrait, .082)),
    size: min(1.36, .48 + min(w, h) * .00068) * (1 - .28 * tight)
  }
}

// A small head-on pose bridges left and right. Only the fins and markings
// turn edge-on, so the fish never flips upside down or flattens to a line.
export function fishPose(path, t, small) {
  const { x, y, rx, ry, size } = path
  const lag = small ? 1.19 - .088 * sin(.85 * t) : 0
  const phase = -1.24 + .34 * t + .095 * sin(1.13 * t) - lag
  const forward = -sin(phase)
  return {
    x: x + rx * cos(phase), y: y + ry * sin(phase),
    turn: forward / hypot(forward, .26),
    tilt: .31 * cos(phase), size: size * (small ? .82 : 1)
  }
}

// Bubbles rise where they were released, even when the fish turns away.
function breathe(ctx, path, t, small) {
  const now = t + (small ? .78 : 1.24)
  for (const delay of [0, .42, .65]) {
    const elapsed = now - delay - 3.8 * Math.floor((now - delay) / 3.8)
    if (elapsed < 1.65) drawBubble(ctx, fishPose(path, t - elapsed, small), elapsed / 1.65, 3.6 - 2.3 * delay)
  }
}

function wave(pose, w, h, activity) {
  const d = hypot(pose.x - w * activity.x, pose.y - h * activity.y) / min(w, h)
  const front = (1 - activity.impact) * .6
  return activity.impact * Math.exp(-65 * (d - front) ** 2)
}

export function createFish() {
  let previous = 0, burst = 0, extra = 0
  return (ctx, w, h, seconds, scene, activity) => {
    if (w <= 0 || h <= 0) return
    const dt = min(.1, max(0, seconds - previous))
    previous = seconds
    const t = activity.still ? 0 : seconds + extra
    const path = route(w, h)
    const leader = fishPose(path, t, false)
    const friend = fishPose(path, t, true)
    const impact = max(wave(leader, w, h, activity), wave(friend, w, h, activity))
    burst = activity.still ? 0 : burst + (impact - burst) * (1 - Math.exp(-7 * dt))
    extra += dt * burst * 3.6
    ctx.save()
    ctx.globalAlpha *= .96 - .24 * activity.open
    ctx.strokeStyle = scene === 2 ? '#593b60' : '#793f54'
    ctx.lineCap = ctx.lineJoin = 'round'
    breathe(ctx, path, t, false)
    breathe(ctx, path, t, true)
    drawFish(ctx, leader, t, false)
    drawFish(ctx, friend, t, true)
    ctx.restore()
  }
}
