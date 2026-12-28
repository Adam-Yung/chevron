// Geometry is in CSS pixels, local to the pond. Layout sizes alone miss hover zoom,
// the squash on a throw and the transform that raises the results panel.
const bound = (n, min, max) => Math.max(min, Math.min(max, n))
function radius(value, span) {
  // Interpolating a percentage and a pixel length can yield calc(…% + …px).
  const parts = value.replaceAll(' ', '').match(/[+-]?[.\d]+(?:%|px)/g) || []
  return Math.max(0, parts.reduce((n, part) => n + parseFloat(part) * (part.endsWith('%') ? span / 100 : 1), 0))
}

export function readContour(shell, pond) {
  const rect = shell.getBoundingClientRect()
  const style = getComputedStyle(shell)
  const [corner, vertical = corner] = style.borderTopLeftRadius.split(/ (?=calc|[.\d])(?![^()]*\))/)
  const w = rect.width, h = rect.height
  // The shell has no padding or border. Its computed size retains the fractions
  // that offsetWidth and offsetHeight round away during a morph.
  const baseW = parseFloat(style.width) || shell.offsetWidth || w || 1
  const baseH = parseFloat(style.height) || shell.offsetHeight || h || 1
  const rx = radius(corner, baseW) * w / baseW
  const ry = radius(vertical, baseH) * h / baseH
  // CSS scales all corner radii together if two adjacent corners would overlap.
  const scale = Math.min(1, rx ? w / (2 * rx) : 1, ry ? h / (2 * ry) : 1)
  return { x: rect.left - pond.left, y: rect.top - pond.top, w, h, rx: rx * scale, ry: ry * scale }
}

// The parallel curve adds the same distance to all sides and both axes of each corner.
// A pill retains its straight section and a circle remains a circle.
export function expand(shape, distance) {
  const { x, y, w, h, rx, ry } = shape
  return { x: x - distance, y: y - distance, w: w + 2 * distance, h: h + 2 * distance,
    rx: rx + distance, ry: ry + distance }
}

export function edgePoint({ x, y, w, h, rx, ry }, point) {
  const px = bound(point.x, x, x + w), py = bound(point.y, y, y + h)
  const cx = bound(px, x + rx, x + w - rx), cy = bound(py, y + ry, y + h - ry)
  if (cx !== px && cy !== py) {
    const length = Math.hypot((px - cx) / rx, (py - cy) / ry)
    return { x: cx + (px - cx) / length, y: cy + (py - cy) / length }
  }
  const edges = [{ x: cx, y }, { x: cx, y: y + h }, { x, y: cy }, { x: x + w, y: cy }]
  const distance = p => Math.hypot(px - p.x, py - p.y)
  return edges.reduce((best, p) => distance(p) < distance(best) ? p : best)
}

// The launcher and site filter are single-line fields. Measure up to the insertion
// point at input time, then keep only a coordinate. Long queries can scroll sideways.
export function caretPoint(ctx, field, pond) {
  const style = getComputedStyle(field)
  const rect = field.getBoundingClientRect()
  const inset = parseFloat(style.paddingLeft) || 0
  ctx.font = style.font || style.fontSize + ' ' + style.fontFamily
  const offset = ctx.measureText(field.value.slice(0, field.selectionEnd ?? field.value.length)).width
  const x = bound(rect.left + inset + offset - field.scrollLeft, rect.left, rect.right)
  return { x: x - pond.left, y: rect.top + rect.height / 2 - pond.top }
}
