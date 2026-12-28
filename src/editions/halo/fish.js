import { drawBubble, drawFish } from './fins'

const { sin, cos, min, max, hypot } = Math

// Leave room for the tail between the resting bubble and the edge of
// the water. A square split view has the narrowest channel.
export function route(w, h) {
  const span = min(w, h)
  const size = min(1.36, .48 + span * .00068) * min(1, .5 + span / 960)
  const bubble = min(158, max(94, .16 * span))
  const margin = (36 * size + 3) / span
  return {
    w, h, size, bias: .42 * (w - h) / (w + h),
    // The two flower beds scale up between square and portrait layouts.
    // On tall phones open the channel back up as they move farther apart.
    vertical: 1 - .31 * max(0, min(w / h, 3 * (1 - w / h))),
    inside: bubble / span + margin,
    outside: min(.456, .5 - margin)
  }
}

function position(path, t, small) {
  // The gold fish catches up and falls back. Allow more time along the
  // longer sides so both travel at a similar pace on tall and wide screens.
  const lag = small ? .80 - .29 * cos(.243 * t) - .049 * sin(.617 * t) : 0
  const phase = 2.27 - .187 * t - .037 * sin(.83 * t) + lag
  const angle = phase + path.bias * sin(2 * phase)
  // Cut inside the flower beds, then fan out across open water. The fish
  // weave independently of their laps, so successive passes differ.
  const lane = .5 + .14 * cos(4 * angle) - .11 * sin(2 * angle)
    + .17 * sin(.667 * t + (small ? 1.91 : -.96)) + .08 * cos(7 * angle + .245 * t)
  const reach = path.inside + (path.outside - path.inside) * lane
  return {
    x: path.w * (.5 + reach * cos(angle)),
    y: path.h * (.5 + reach * sin(angle) * path.vertical)
  }
}

// Look along the local tangent in screen space. A brief head-on pose
// bridges left and right turns without flipping the whole body.
export function fishPose(path, t, small) {
  const { x, y } = position(path, t, small)
  const before = position(path, t - .08, small)
  const after = position(path, t + .08, small)
  const dx = after.x - before.x, dy = after.y - before.y
  return {
    x, y, turn: dx / hypot(dx, .25 * dy * path.w / path.h),
    tilt: .41 * dy / hypot(dx, dy),
    size: path.size * (small ? .82 : 1)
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
    extra += dt * burst * 2.1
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
