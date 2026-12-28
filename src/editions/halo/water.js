import { createRipples } from './ripples'
import { createShoal } from './koi'
import { createDrift } from './drift'
import { CANCEL_DRAG } from '../../input/gestureEvents'

const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v))
const quarter = Math.PI / 2

function makeSurface(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const drift = createDrift()
  const shoal = createShoal()
  const waves = createRipples()
  let width, height
  function resize(w, h) {
    width = w
    height = h
    const scale = Math.min(window.devicePixelRatio || 1, 1.65, Math.sqrt(2500000 / (w * h)))
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    waves.clear()
  }
  function frame(scene, time, dt, activity) {
    ctx.clearRect(0, 0, width, height)
    if (scene === 0) shoal(ctx, width, height, time, activity)
    drift(ctx, width, height, time, scene, activity)
    waves.draw(ctx, dt, Math.min(width, height))
  }
  return { waves, frame, resize }
}

// Solve the damped return directly so the spring settles consistently even across long frames.
export function stepSpring(position, velocity, dt) {
  const decay = Math.exp(-6.4 * dt)
  const wave = Math.sin(8.25 * dt), phase = Math.cos(8.25 * dt)
  const b = (velocity + 6.4 * position) / 8.25
  const value = decay * (position * phase + b * wave)
  const next = 8.25 * decay * (b * phase - position * wave) - 6.4 * value
  return Math.abs(value) < .04 && Math.abs(next) < .25 ? [0, 0] : [value, next]
}

function float(shell) {
  const b = { x: 0, y: 0, vx: 0, vy: 0, r: 0, drag: null, moved: false }
  function render(squish) {
    shell.style.translate = b.x || b.y ? b.x + 'px ' + b.y + 'px' : ''
    shell.style.scale = squish ? (1 + squish) + ' ' + (1 - squish) : ''
  }
  function reset() {
    Object.assign(b, { x: 0, y: 0, vx: 0, vy: 0, drag: null })
    delete shell.dataset.drag
    render(0)
  }
  function frame(dt, w, h) {
    if (b.drag) return
    if (b.x === 0 && b.y === 0 && b.vx === 0 && b.vy === 0) return
    ;[b.x, b.vx] = stepSpring(b.x, b.vx, dt)
    ;[b.y, b.vy] = stepSpring(b.y, b.vy, dt)
    b.x = clamp(b.x, w / 2 - b.r)
    b.y = clamp(b.y, h / 2 - b.r)
    render(clamp((Math.abs(b.vx) - Math.abs(b.vy)) * .000065, .066))
  }
  function move(e, w, h, still) {
    const dx = e.clientX - b.drag.startX, dy = e.clientY - b.drag.startY
    if (!b.moved && dx * dx + dy * dy < 36) return
    b.moved = true
    shell.dataset.drag = 'true'
    const x = clamp(b.drag.originX + dx, w / 2 - b.r)
    const y = clamp(b.drag.originY + dy, h / 2 - b.r)
    const elapsed = Math.max(.012, (e.timeStamp - b.drag.at) / 1000)
    b.vx = clamp((x - b.x) / elapsed, 720)
    b.vy = clamp((y - b.y) / elapsed, 720)
    b.drag.at = e.timeStamp
    b.x = x
    b.y = y
    render(still ? 0 : clamp((Math.abs(b.vx) - Math.abs(b.vy)) * .00005, .045))
  }
  return Object.assign(b, { render, move, frame, reset })
}

function gestures(root, b, view, splash) {
  let last = -100, waterPointer
  function start(e) {
    if (e.button !== 0 || e.isPrimary === false) return
    b.moved = false
    if (e.target === root) {
      waterPointer = e.pointerId
      splash(e.clientX, e.clientY, .74, 0)
    }
    if (!e.target.closest('.halo-orb') || view.mode !== 'orb') return
    b.drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, originX: b.x, originY: b.y, at: e.timeStamp }
    e.target.setPointerCapture?.(e.pointerId)
  }
  function move(e) {
    const { w, h, still } = view
    if (b.drag && b.drag.id === e.pointerId) b.move(e, w, h, still)
    if (still) return
    const x = e.clientX - w / 2 - b.x, y = e.clientY - h / 2 - b.y
    view.gazeX = clamp(x / (b.r * 1.7), 1)
    view.gazeY = clamp(y / (b.r * 1.7), 1)
    if (e.timeStamp - last < 95) return
    if (waterPointer === e.pointerId && e.buttons === 1) {
      last = e.timeStamp
      splash(e.clientX, e.clientY, .37, 2, 1.05)
      return
    }
    if (!b.moved || !b.drag) return
    splash(w / 2 + b.x, h / 2 + b.y, .54, b.r * .94, 1.35)
    last = e.timeStamp
  }
  function end(e) {
    if (waterPointer === e.pointerId) waterPointer = null
    if (!b.drag || b.drag.id !== e.pointerId) return
    if (e.timeStamp - b.drag.at > 100) b.vx = b.vy = 0
    b.drag = null
    if (view.still) b.reset()
    else if (b.moved) splash(view.w / 2 + b.x, view.h / 2 + b.y, .88, b.r)
    root.querySelector('[data-halo]').removeAttribute('data-drag')
  }
  function click(e) {
    if (b.moved && e.detail > 0 && e.target.closest('.halo-orb')) {
      e.stopPropagation()
      e.preventDefault()
    }
    b.moved = false
  }
  const leave = () => { view.gazeX = view.gazeY = 0 }
  function cancel() {
    waterPointer = null
    if (!b.drag) return
    const button = root.querySelector('.halo-orb')
    const pointerId = b.drag.id
    b.moved = true
    end({ pointerId, timeStamp: Infinity })
    if (button.hasPointerCapture(pointerId)) button.releasePointerCapture(pointerId)
  }
  window.addEventListener(CANCEL_DRAG, cancel)
  window.addEventListener('blur', cancel)
  const events = { pointermove: move, pointerdown: start, pointerup: end, pointercancel: end, lostpointercapture: end, click, pointerleave: leave }
  for (const [key, fn] of Object.entries(events)) root.addEventListener(key, fn, true)
  return () => {
    window.removeEventListener(CANCEL_DRAG, cancel)
    window.removeEventListener('blur', cancel)
    for (const [key, fn] of Object.entries(events)) root.removeEventListener(key, fn, true)
  }
}

function observeMotion(root, refresh) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const app = root.closest('.app')
  const update = () => refresh(reduced.matches || !!app?.hasAttribute('data-still'))
  const observer = new MutationObserver(update)
  if (app) observer.observe(app, { attributes: true, attributeFilter: ['data-still'] })
  reduced.addEventListener('change', update)
  document.addEventListener('visibilitychange', update)
  update()
  return () => {
    observer.disconnect()
    reduced.removeEventListener('change', update)
    document.removeEventListener('visibilitychange', update)
  }
}

export function startWater(canvas, scene, mode) {
  if (!window.CanvasRenderingContext2D) return
  const surface = makeSurface(canvas)
  if (!surface) return
  const root = canvas.closest('.halo')
  const shell = root.querySelector('[data-halo]')
  const light = shell.querySelector('.halo-orb i')
  const b = float(shell)
  const view = { mode, w: 0, h: 0, still: false, gazeX: 0, gazeY: 0 }
  const activity = { x: .5, y: .5, impact: 0, open: 0, still: false }
  let id = 0, previous = 0, time = 0, next = 0, lastKey = -1, lx = 0, ly = 0
  surface.waves.change(scene)
  function splash(x, y, power, radius, duration = 2.5) {
    if (view.still) return
    Object.assign(activity, { x: x / view.w, y: y / view.h, impact: 1 })
    surface.waves.emit(x, y, radius, power, duration)
    next = time + 4
  }
  function resize() {
    if (view.w === root.clientWidth && view.h === root.clientHeight) return
    view.w = Math.max(1, root.clientWidth)
    view.h = Math.max(1, root.clientHeight)
    b.r = Math.min(view.w / 2, view.h / 2, Math.max(118, Math.min(220, Math.min(view.w, view.h) * .224)) / 2)
    surface.resize(view.w, view.h)
    next = time
    if (view.still) surface.frame(scene, 0, 0, activity)
  }
  function state(newScene, newMode) {
    if (newScene !== scene) {
      scene = newScene
      surface.waves.change(scene)
      if (view.still) surface.frame(scene, 0, 0, activity)
    }
    if (view.mode === newMode) return
    view.mode = newMode
    b.reset()
    const closed = newMode === 'orb'
    splash(view.w / 2, view.h / 2, closed ? .77 : 1, b.r, closed ? 2.8 : 2.1)
  }
  function typing() {
    if (time - lastKey < .105) return
    lastKey = time
    const side = Math.sin(time * 7) > 0 ? 1 : -1
    splash(view.w / 2 + side * Math.min(view.w * .37, 278), view.h * .32, .49, 7, 1.85)
  }
  function shine(dt) {
    const rate = 1 - Math.exp(-5 * dt)
    lx += (view.gazeX - lx) * rate
    ly += (view.gazeY - ly) * rate
    const x = lx * 7 + 2.4 * Math.sin(time * .53)
    const y = ly * 6 + 1.5 * Math.cos(time * .77)
    light.style.transform = 'translate(' + x.toFixed(2) + '%, ' + y.toFixed(2) + '%)'
  }
  function driftHome(elapsed) {
    const near = (b.x * b.x + b.y * b.y) < b.r * b.r
    b.frame(elapsed, view.w, view.h)
    if (!near && !b.drag && (b.x * b.x + b.y * b.y) < b.r * b.r) {
      splash(view.w / 2, view.h / 2, .73, b.r, 2.1)
    }
  }
  function tick(now) {
    id = requestAnimationFrame(tick)
    if (now - previous < 30 && activity.impact === 0 && !b.drag && !b.x && !b.y) return
    const elapsed = Math.max(0, (now - previous) / 1000)
    const dt = Math.min(.1, elapsed)
    previous = now
    time += dt
    activity.impact = Math.max(0, activity.impact - dt * .48)
    activity.open += ((view.mode === 'orb' ? 0 : 1) - activity.open) * (1 - Math.exp(-4 * dt))
    driftHome(elapsed)
    if (view.mode === 'orb') shine(dt)
    if (time > next && view.mode === 'orb' && !b.drag) {
      surface.waves.emit(view.w / 2, view.h / 2, b.r * 1.05, .38, 4)
      next = time + 5.3 + .8 * Math.sin(time * quarter)
    }
    surface.frame(scene, time, dt, activity)
  }
  function refresh(still) {
    cancelAnimationFrame(id)
    view.still = activity.still = still
    if (document.hidden) return
    if (still) {
      b.reset()
      surface.waves.clear()
      light.style.transform = ''
      surface.frame(scene, 0, 0, activity)
    } else {
      previous = performance.now()
      id = requestAnimationFrame(tick)
    }
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(root)
  const stopMotion = observeMotion(root, refresh)
  const stopGestures = gestures(root, b, view, splash)
  root.addEventListener('input', typing)
  function dispose() {
    stopMotion()
    stopGestures()
    root.removeEventListener('input', typing)
    observer.disconnect()
    cancelAnimationFrame(id)
  }
  return { state, dispose }
}
