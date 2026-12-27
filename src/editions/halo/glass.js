// Refract a small square of the current landscape once, without a rendering loop.
const SIZE = 320
const RADIUS = SIZE / 2

function offset(x, y, scale) {
  const u = Math.round(RADIUS + x * scale)
  const v = Math.round(RADIUS + y * scale)
  return 4 * (v * SIZE + u)
}

// The centre magnifies the horizon. Near the rim it bends back with slight colour dispersion.
function project(source, output) {
  for (let y = -RADIUS; y < RADIUS; y++) {
    for (let x = -RADIUS; x < RADIUS; x++) {
      const r2 = (x * x + y * y) / (RADIUS * RADIUS)
      if (r2 > 1) continue
      const out = offset(x, y, 1)
      const bend = .34 + .49 * r2 ** 3 - 1.54 * r2 ** 14
      const spread = .028 * r2 ** 2
      output[out] = source[offset(x, y, bend + spread)]
      output[out + 1] = source[offset(x, y, bend) + 1]
      output[out + 2] = source[offset(x, y, bend - spread) + 2]
      output[out + 3] = 255
    }
  }
}

export function paintGlass(canvas, image) {
  const ctx = canvas?.getContext('2d', { willReadFrequently: true })
  if (!ctx || !image?.naturalWidth) return
  const side = image.naturalHeight * .76
  const sample = (image.naturalWidth - side) / 2
  canvas.width = canvas.height = SIZE
  ctx.drawImage(image, sample, (image.naturalHeight - side) / 2, side, side, 0, 0, SIZE, SIZE)
  const backdrop = ctx.getImageData(0, 0, SIZE, SIZE)
  const lens = ctx.createImageData(SIZE, SIZE)
  project(backdrop.data, lens.data)
  ctx.putImageData(lens, 0, 0)
}
