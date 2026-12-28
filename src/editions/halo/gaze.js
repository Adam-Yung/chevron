// In the face's 320-unit drawing the midpoint between the eyes is (160, 100).
// Both pupils follow one direction so even a pointer between them feels natural.
export function sightline({ x, y }) {
  const dx = x - 160, dy = y - 100
  const distance = Math.hypot(dx, dy, 90)
  return { x: 6.2 * dx / distance, y: 5.8 * dy / distance }
}

export function createGaze(eyes) {
  let pointer, dirty = false
  function paint(x, y) {
    eyes.style.setProperty('--look-x', x.toFixed(2) + 'px')
    eyes.style.setProperty('--look-y', y.toFixed(2) + 'px')
  }
  function follow(event) {
    if (event.pointerType === 'touch') return
    pointer = { x: event.clientX, y: event.clientY }
    dirty = true
  }
  function center() {
    if (!pointer) return
    pointer = null
    dirty = false
    paint(0, 0)
  }
  function reposition() {
    dirty = true
  }
  function update(moving) {
    if (!pointer || (!dirty && !moving)) return
    // Undo the actual zoom, tilt, leap and perch position. Read geometry at
    // most once per frame, regardless of how many pointer events were sent.
    const matrix = eyes.getScreenCTM()
    if (!matrix) return
    const point = new DOMPoint(pointer.x, pointer.y).matrixTransform(matrix.inverse())
    const { x, y } = sightline(point)
    paint(x, y)
    dirty = false
  }
  return { follow, center, reposition, update }
}
