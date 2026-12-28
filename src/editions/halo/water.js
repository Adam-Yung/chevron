import { createRipples } from './ripples'
import { createSplash } from './splash'
import { readContour, edgePoint, caretPoint } from './contour'
import { createDrift } from './drift'
import { activeDialog } from './perches'
import { createGaze } from './gaze'
import { CANCEL_DRAG } from '../../input/gestureEvents'

const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v))
const quarter = Math.PI / 2

function makeSurface(canvas, root) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const drift = createDrift()
  const waves = createRipples()
  const splash = createSplash(root)
  let width, height
  function resize(w, h) {
    width = w
    height = h
    const scale = Math.min(window.devicePixelRatio || 1, 1.65, Math.sqrt(2500000 / (w * h)))
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    waves.clear()
    splash.clear()
  }
  function frame(scene, time, dt, activity, shape) {
    ctx.clearRect(0, 0, width, height)
    drift(ctx, width, height, time, scene, activity)
    waves.draw(ctx, dt, Math.min(width, height), scene, time, shape)
    splash.draw(dt)
  }
  return { ctx, waves, splash, frame, resize }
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

function gestures(root, b, view, wake, gaze) {
  const button = root.querySelector('.halo-orb')
  let last = -100, waterPointer
  function start(e) {
    if (e.button !== 0 || e.isPrimary === false) return
    b.moved = false
    const point = { x: e.clientX - view.left, y: e.clientY - view.top }
    if (!e.target.closest('[data-halo]')) {
      waterPointer = e.pointerId
      wake.drop(point, .95)
      return
    }
    wake.edge('tap', point)
    if (!button.contains(e.target) || view.mode !== 'orb') return
    b.r = Math.min(view.w / 2, view.h / 2, button.offsetWidth / 2)
    b.drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, originX: b.x, originY: b.y, at: e.timeStamp }
    button.setPointerCapture?.(e.pointerId)
  }
  function move(e) {
    const { w, h, still } = view
    if (b.drag && b.drag.id === e.pointerId) b.move(e, w, h, still)
    if (still) return
    if (view.mode === 'orb') {
      view.glintX = clamp((e.clientX - view.left - w / 2 - b.x) / (b.r * 1.7), 1)
      view.glintY = clamp((e.clientY - view.top - h / 2 - b.y) / (b.r * 1.7), 1)
    }
    if (e.timeStamp - last < 95) return
    if (waterPointer === e.pointerId && e.buttons === 1) {
      last = e.timeStamp
      wake.drop({ x: e.clientX - view.left, y: e.clientY - view.top }, .38)
      return
    }
    if (!b.moved || !b.drag) return
    wake.trail('drag', .58)
    last = e.timeStamp
  }
  function end(e) {
    if (waterPointer === e.pointerId) waterPointer = null
    if (!b.drag || b.drag.id !== e.pointerId) return
    if (e.timeStamp - b.drag.at > 100) b.vx = b.vy = 0
    b.drag = null
    if (view.still) b.reset()
    else if (b.moved) wake.trail('return', .94)
    root.querySelector('[data-halo]').removeAttribute('data-drag')
  }
  function click(e) {
    if (b.moved && e.detail > 0 && e.target.closest('.halo-orb')) {
      e.stopPropagation()
      e.preventDefault()
    }
    b.moved = false
  }
  const page = root.closest('.app') || root
  function track(e) {
    if (!view.still) gaze.follow(e)
  }
  function leave(e) {
    if (e.target !== root) return
    view.glintX = view.glintY = 0
  }
  function cancel(e) {
    if (e.type === 'blur') gaze.center()
    view.glintX = view.glintY = 0
    waterPointer = null
    if (!b.drag) return
    const pointerId = b.drag.id
    b.moved = true
    end({ pointerId, timeStamp: Infinity })
    if (button.hasPointerCapture(pointerId)) button.releasePointerCapture(pointerId)
  }
  page.addEventListener('pointermove', track, true)
  page.addEventListener('pointerleave', gaze.center)
  window.addEventListener(CANCEL_DRAG, cancel)
  window.addEventListener('blur', cancel)
  const events = { pointermove: move, pointerdown: start, pointerup: end, pointercancel: end, lostpointercapture: end, click, pointerleave: leave }
  for (const [key, fn] of Object.entries(events)) root.addEventListener(key, fn, true)
  return () => {
    page.removeEventListener('pointermove', track, true)
    page.removeEventListener('pointerleave', gaze.center)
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

function disturbances(root, view, surface, activity, contour) {
  let recent = null, lastKey = -Infinity, next = 0
  const waves = surface.waves
  function impact(kind, point, power) {
    const x = clamp(point.x / view.w, 1), y = clamp(point.y / view.h, 1)
    Object.assign(activity, { x: Math.max(0, x), y: Math.max(0, y), impact: 1 })
    const detail = { x: activity.x, y: activity.y, power, kind }
    root.dispatchEvent(new CustomEvent('pond-impact', { detail }))
    next = view.time + 4
  }
  function drop(point, power) {
    if (view.still) return
    recent = { time: view.time, outside: true }
    impact('tap', point, power)
    waves.emit('tap', { ...point, w: 0, h: 0, rx: 0, ry: 0 }, power)
  }
  function land({ detail }) {
    if (view.still || document.hidden) return
    const point = { x: detail.x - view.left, y: detail.y - view.top }
    impact('land', point, 1)
    const app = root.closest('.app')
    const dialog = activeDialog(app)
    waves.emit('land', dialog ? readContour(dialog, view) : contour(), 1, point)
    surface.splash.land(point, detail.scale, detail.home, dialog ? app : root)
  }
  function trail(kind, power) {
    if (view.still) return
    const shape = contour()
    impact(kind, { x: shape.x + shape.w / 2, y: shape.y + shape.h / 2 }, power)
    waves.emit(kind, shape, power)
  }
  function edge(kind, point) {
    if (view.still) return
    const shape = contour()
    const power = kind === 'type' ? .85 : 1
    recent = { time: view.time }
    impact(kind, edgePoint(shape, point), power)
    waves.emit(kind, shape, power, point)
  }
  function input(event) {
    const field = event.target
    if (view.still || view.time - lastKey < .095 || typeof field.value !== 'string') return
    lastKey = view.time
    const point = caretPoint(surface.ctx, field, view)
    point.top = field.tagName === 'TEXTAREA'
    edge('type', point)
  }
  function morph(kind) {
    if (view.still) return
    surface.splash.release()
    const shape = contour()
    const linked = recent && view.time - recent.time < .18
    // An outside tap already sends a ripple from the water. Inside actions draw
    // the local mark plus a widening outline that follows the whole new panel.
    if (linked && recent.outside) return
    if (!linked) impact(kind, { x: shape.x + shape.w / 2, y: shape.y + shape.h }, 1)
    waves.emit(kind, shape, 1)
  }
  function idle(shape) {
    if (view.time < next) return
    waves.emit('idle', shape, view.mode === 'orb' ? .57 : .33)
    next = view.time + 5.3 + .8 * Math.sin(view.time * quarter)
  }
  return { drop, land, trail, edge, input, morph, idle }
}

export function startWater(canvas, scene, mode) {
  if (!window.CanvasRenderingContext2D) return
  const root = canvas.closest('.halo')
  const surface = makeSurface(canvas, root)
  if (!surface) return
  const shell = root.querySelector('[data-halo]')
  const light = shell.querySelector('.halo-orb i')
  const gaze = createGaze((root.closest('.app') || root).querySelector('.pond-eyes'))
  const b = float(shell)
  const view = { mode, w: 0, h: 0, left: 0, top: 0, time: 0, still: false, glintX: 0, glintY: 0 }
  const activity = { x: .5, y: .5, impact: 0, open: 0, still: false }
  const contour = () => readContour(shell, view)
  const wake = disturbances(root, view, surface, activity, contour)
  let id = 0, previous = 0, lx = 0, ly = 0

  function stillFrame() {
    if (!view.still) return
    surface.frame(scene, 0, 0, activity, contour())
  }
  function resize() {
    const bounds = root.getBoundingClientRect()
    view.left = bounds.left
    view.top = bounds.top
    if (view.w !== root.clientWidth || view.h !== root.clientHeight) {
      view.w = Math.max(1, root.clientWidth)
      view.h = Math.max(1, root.clientHeight)
      surface.resize(view.w, view.h)
    }
    if (view.mode === 'orb') b.r = Math.max(1, Math.min(shell.offsetWidth, view.w, view.h) / 2)
    gaze.reposition()
    stillFrame()
  }
  function state(newScene, newMode) {
    scene = newScene
    if (view.mode !== newMode) {
      const kind = newMode === 'orb' ? 'close' : view.mode === 'orb' ? 'open' : 'panel'
      view.mode = newMode
      b.reset()
      view.glintX = view.glintY = 0
      gaze.reposition()
      wake.morph(kind)
    }
    stillFrame()
  }
  function shine(dt) {
    if (!light) return
    const rate = 1 - Math.exp(-5 * dt)
    lx += (view.glintX - lx) * rate
    ly += (view.glintY - ly) * rate
    const x = lx * 7 + 2.4 * Math.sin(view.time * .53)
    const y = ly * 6 + 1.5 * Math.cos(view.time * .77)
    light.style.transform = 'translate(' + x.toFixed(2) + '%, ' + y.toFixed(2) + '%)'
  }
  function driftHome(elapsed) {
    const near = (b.x * b.x + b.y * b.y) < b.r * b.r
    b.frame(elapsed, view.w, view.h)
    if (!near && !b.drag && (b.x * b.x + b.y * b.y) < b.r * b.r) {
      wake.trail('return', .78)
    }
  }
  function tick(now) {
    id = requestAnimationFrame(tick)
    const moving = b.drag || b.x || b.y
    gaze.update(moving || shell.hasAttribute('data-hop'))
    if (now - previous < 30 && activity.impact === 0 && !moving) return
    const elapsed = Math.max(0, (now - previous) / 1000)
    const dt = Math.min(.1, elapsed)
    previous = now
    view.time += dt
    activity.impact = Math.max(0, activity.impact - dt * .48)
    activity.open += ((view.mode === 'orb' ? 0 : 1) - activity.open) * (1 - Math.exp(-4 * dt))
    driftHome(elapsed)
    const shape = contour()
    if (view.mode === 'orb') shine(dt)
    if (!b.drag && !b.x && !b.y) wake.idle(shape)
    surface.frame(scene, view.time, dt, activity, shape)
  }
  function refresh(still) {
    cancelAnimationFrame(id)
    view.still = activity.still = still
    if (still) root.dispatchEvent(new Event('pond-still'))
    if (document.hidden || still) {
      surface.splash.clear()
      gaze.center()
    }
    if (document.hidden) return
    if (still) {
      b.reset()
      view.glintX = view.glintY = 0
      lx = ly = 0
      surface.waves.clear()
      if (light) light.style.transform = ''
      activity.impact = 0
      stillFrame()
    } else {
      previous = performance.now()
      id = requestAnimationFrame(tick)
    }
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(root)
  observer.observe(shell)
  const stopMotion = observeMotion(root, refresh)
  const stopGestures = gestures(root, b, view, wake, gaze)
  root.addEventListener('input', wake.input)
  root.addEventListener('pond-land', wake.land)
  root.addEventListener('pond-land', gaze.reposition)
  function dispose() {
    stopMotion()
    stopGestures()
    root.removeEventListener('input', wake.input)
    root.removeEventListener('pond-land', wake.land)
    root.removeEventListener('pond-land', gaze.reposition)
    surface.splash.clear()
    observer.disconnect()
    cancelAnimationFrame(id)
  }
  return { state, dispose }
}
