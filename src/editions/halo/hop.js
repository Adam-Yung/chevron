import { followPanels } from './perches'

// Both positions are measured at the feet, in viewport coordinates. Size is the
// rendered width of the 320-unit drawing, including any zoom on the bubble.
function feet(anchor) {
  const { left, top, width } = anchor.getBoundingClientRect()
  return { x: left + width / 2, y: top, size: width }
}

const mix = (a, b, t) => a + (b - a) * t
const height = point => Math.max(0, point.y - .55 * point.size - 7)
const arc = (a, b) => (Math.sqrt(a) + Math.sqrt(b)) ** 2

// A parabola through endpoints of different heights. The second bound keeps
// even the top of the shrinking/growing frog below the upper viewport edge.
export function airborne(from, to, t) {
  const lift = Math.min(100, Math.max(from.size, to.size) * .38)
  const arch = Math.min(arc(lift + Math.abs(to.y - from.y), lift), arc(height(from), height(to)))
  return {
    x: mix(from.x, to.x, t),
    y: mix(from.y, to.y, t) - arch * t * (1 - t),
    size: mix(from.size, to.size, t)
  }
}

// When Escape interrupts a leap, carry the existing angle and extended legs
// into the new arc, then ease into the opposite lean.
function pose(body, previous, t, direction, press) {
  const air = Math.sin(Math.PI * t)
  const carry = previous ? (1 - t) ** 7 : 0
  const tilt = mix(direction * air * 10, previous?.tilt ?? 0, carry)
  const kick = mix(air, previous?.kick ?? 0, carry)
  const stretch = mix(Math.sin(2 * Math.PI * t) * .08 + .045 * air - press, previous?.stretch ?? 0, carry)
  body.style.transform = 'rotate(' + tilt + 'deg) scale(' + (1 - stretch) + ',' + (1 + stretch) + ')'
  body.style.setProperty('--kick', kick)
  return { tilt, kick, stretch }
}

// The perch moves with the resizing launcher, but the traveller moves through
// viewport space. Removing the compensating transform at touchdown is seamless.
function place(flight, point, target, localWidth) {
  const zoom = localWidth / target.size
  const x = (point.x - target.x) * zoom, y = (point.y - target.y) * zoom
  flight.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + point.size / target.size + ')'
}

function duration(shell) {
  if (shell.closest('[data-still]') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0
  return parseFloat(getComputedStyle(shell).getPropertyValue('--motion')) || 0
}

function settle(body, speed, depth) {
  return body.animate([
    { transform: 'none' },
    { transform: 'scale(' + (1 + depth * .72) + ',' + (1 - depth) + ')', offset: .25 },
    { transform: 'scale(' + (1 - depth * .24) + ',' + (1 + depth * .26) + ')', offset: .62 },
    { transform: 'none' }
  ], { duration: speed, easing: 'ease-out' })
}

export function guideFrog(mascot) {
  const shell = mascot.closest('[data-halo]')
  const root = shell.closest('.halo')
  const perch = mascot.querySelector('.pond-perch')
  const flight = mascot.querySelector('.pond-flight')
  const body = mascot.querySelector('.pond-frog')
  const rider = perch.parentElement
  let frame = 0, bounce, current

  function stop() {
    cancelAnimationFrame(frame)
    bounce?.cancel()
    current = null
    delete shell.dataset.hop
    delete rider.dataset.hop
    flight.style.transform = ''
    body.style.transform = ''
    body.style.removeProperty('--kick')
  }
  function land(target, home, speed) {
    stop()
    bounce = settle(body, speed * .96, .17)
    const detail = { x: target.x, y: target.y, home, scale: target.size / 288 }
    root.dispatchEvent(new CustomEvent('pond-land', { detail }))
  }
  function jump(from, home, speed) {
    const direction = feet(perch).x < from.x ? -1 : 1
    const lead = from.pose ? 0 : .29 * speed
    const travel = speed * (from.pose ? 1.9 : 2.02)
    const start = performance.now()
    rider.dataset.hop = shell.dataset.hop = home ? 'back' : 'out'
    function update(now) {
      const target = feet(perch)
      if (!target.size) return stop()
      const elapsed = Math.max(0, now - start)
      if (elapsed >= lead + travel) return land(target, home, speed)
      const t = Math.max(0, (elapsed - lead) / travel)
      current = airborne(from, target, t)
      const press = elapsed < lead ? .13 * Math.sin(Math.PI * elapsed / lead) : 0
      place(flight, current, target, parseFloat(getComputedStyle(perch).width))
      current.pose = pose(body, from.pose, t, direction, press)
      frame = requestAnimationFrame(update)
    }
    update(start)
  }
  function visit(dock, position) {
    const previous = perch.dataset.dock
    const from = current || feet(perch)
    stop()
    perch.dataset.dock = dock
    position()
    if (!previous || !from.size) return
    const speed = duration(shell)
    if (speed) jump(from, dock === 'pad', speed)
  }
  const panels = followPanels(mascot, rider, visit)
  const app = root.closest('.app') || root
  function nod() {
    if (current || bounce?.playState === 'running') return
    const speed = duration(shell)
    if (speed && perch.dataset.dock !== 'pad') bounce = settle(body, speed, .045)
  }
  function dispose() {
    panels.dispose()
    stop()
    app.removeEventListener('input', nod)
    root.removeEventListener('pond-still', stop)
  }
  app.addEventListener('input', nod)
  root.addEventListener('pond-still', stop)
  return { move: panels.move, dispose }
}
