// A map of the photographed surroundings, viewed through a thin curved film. Do the
// optical work once on scene changes. The specular highlights can then move on the GPU.
const SIZE = 320
const R = SIZE / 2
const clamp = n => Math.max(0, Math.min(1, n))

function sample(x, y, k) {
  return 4 * (Math.round((R - 1) * (1 + x * k)) + SIZE * Math.round((R - 1) * (1 + y * k)))
}

function colour(source, output, x, y, out) {
  const rr = x * x + y * y
  if (rr > 1) return
  const z = Math.sqrt(1 - rr)
  // Refract the centre and reflect an increasingly wide swath of canopy near grazing incidence.
  const k = .18 + .82 * rr ** 3
  const reflection = -2 * z * (.98 + .016 * Math.sin(y * 11 + x * 4))
  const angle = Math.atan2(y, x)
  const fresnel = clamp((1 - z) ** 1.8 + .52 * rr ** 3)
  const sheen = (.32 * rr ** 2 + .65 * (1 - z) ** 2) *
    (.74 + .26 * Math.sin(3 * angle + 1.2))
  const thickness = 11 * z + 4.7 * y + .86 * Math.sin(3 * angle + 3.8 * z) + .25 * Math.sin(8 * angle - z * 7)
  const side = Math.sin(angle * 4 - 1)
  const rim = 145 * Math.exp(-Math.pow(z * 10, 2)) * (.74 + .26 * side)
  for (let c = 0; c < 3; c++) {
    const shift = .015 * (c - 1) * rr
    const through = source[sample(x, y, k + shift) + c]
    const sky = source[sample(x, y, reflection + shift) + c]
    const film = Math.cos(thickness + c * 2.095) * .5 + .5
    const light = (25 + 208 * film) * sheen + rim
    output[out + c] = through * (1 - .7 * fresnel) + sky * fresnel * 1.3 + light
  }
  output[out + 3] = 255
}

export function paintGlass(canvas, image) {
  const ctx = canvas?.getContext('2d', { willReadFrequently: true })
  if (!ctx || !image?.naturalWidth) return
  canvas.width = canvas.height = SIZE
  ctx.drawImage(image, 0, 0, SIZE, SIZE)
  const source = ctx.getImageData(0, 0, SIZE, SIZE)
  const output = ctx.createImageData(SIZE, SIZE)
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      colour(source.data, output.data, (x + .5 - R) / R, (y + .5 - R) / R, 4 * (y * SIZE + x))
    }
  }
  ctx.putImageData(output, 0, 0)
}
