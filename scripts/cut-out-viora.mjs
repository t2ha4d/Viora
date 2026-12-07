// Cuts the Viora bottle out of its navy backdrop: assets-src/home/viora-*.jpg become transparent
// PNGs of one shared size, so the open bottle and the cap still line up on top of each other.
// Run with `node scripts/cut-out-viora.mjs`, then `npm run images`.
import sharp from 'sharp'

const DIR = 'assets-src/home'
/** How far a pixel's colour must be from the backdrop to count as part of the object. */
const EDGE = 11
/** The most see-through that clear glass can be. */
const GLASS_FLOOR = 0.42
/** Where glass begins, and the gold collar inside that area which must stay solid. */
const GLASS_TOP = 546
const COLLAR = { left: 1080, right: 1406, bottom: 612 }
/** The lower rim of the fluted cap: everything below this line is collar and bottle. */
const CAP_RIM = [
  [0, 330],
  [945, 362],
  [970, 382],
  [1000, 408],
  [1100, 425],
  [1150, 430],
  [1207, 429],
  [1297, 423],
  [1383, 419],
  [1490, 412],
  [1506, 399],
  [1545, 362],
  [2400, 330],
]

const rimAt = (x) => {
  const i = CAP_RIM.findIndex(([px]) => px >= x)
  const [x1, y1] = CAP_RIM[Math.max(i - 1, 0)]
  const [x2, y2] = CAP_RIM[i]
  return x2 === x1 ? y1 : y1 + ((y2 - y1) * (x - x1)) / (x2 - x1)
}

const smooth = (t) => {
  const v = Math.min(1, Math.max(0, t))
  return v * v * (3 - 2 * v)
}

const blurGrey = (data, width, height, sigma) =>
  sharp(data, { raw: { width, height, channels: 1 } })
    .blur(sigma)
    .toColourspace('b-w')
    .raw()
    .toBuffer()

/** Marks the largest connected patch of `inside`, dropping stray specks of noise. */
function largestPatch(inside, width, height) {
  const label = new Int32Array(inside.length)
  const queue = new Int32Array(inside.length)
  let best = { id: 0, size: 0 }
  let id = 0
  for (let start = 0; start < inside.length; start++) {
    if (!inside[start] || label[start]) continue
    label[start] = ++id
    queue[0] = start
    let end = 1
    for (let head = 0; head < end; head++) {
      const p = queue[head]
      const x = p % width
      for (const n of [x > 0 && p - 1, x < width - 1 && p + 1, p - width, p + width]) {
        if (n === false || n < 0 || n >= inside.length || !inside[n] || label[n]) continue
        label[n] = id
        queue[end++] = n
      }
    }
    if (end > best.size) best = { id, size: end }
  }
  return label.map((l) => (l === best.id ? 1 : 0))
}

/** Pixels reachable from the picture's border through backdrop colour. */
function backdrop(distance, width, height) {
  const outside = new Uint8Array(distance.length)
  const queue = new Int32Array(distance.length)
  let end = 0
  const visit = (p) => {
    if (outside[p] || distance[p] >= EDGE) return
    outside[p] = 1
    queue[end++] = p
  }
  for (let x = 0; x < width; x++) (visit(x), visit((height - 1) * width + x))
  for (let y = 0; y < height; y++) (visit(y * width), visit(y * width + width - 1))
  for (let head = 0; head < end; head++) {
    const p = queue[head]
    const x = p % width
    if (x > 0) visit(p - 1)
    if (x < width - 1) visit(p + 1)
    if (p >= width) visit(p - width)
    if (p < distance.length - width) visit(p + width)
  }
  return outside
}

async function cutOut(name, { capOnly = false } = {}) {
  const source = `${DIR}/${name}.jpg`
  const { data, info } = await sharp(source).raw().toBuffer({ resolveWithObject: true })
  const { width, height } = info
  const soft = await sharp(source).blur(0.9).raw().toBuffer()

  // The backdrop colour: the median of the picture's border.
  const border = []
  for (let x = 0; x < width; x += 7) border.push(x * 3, ((height - 1) * width + x) * 3)
  for (let y = 0; y < height; y += 7) border.push(y * width * 3, (y * width + width - 1) * 3)
  const navy = [0, 1, 2].map(
    (c) => border.map((i) => data[i + c]).sort((a, b) => a - b)[border.length >> 1],
  )

  const distance = new Uint8Array(width * height)
  for (let p = 0; p < distance.length; p++) {
    const d = Math.hypot(
      soft[p * 3] - navy[0],
      soft[p * 3 + 1] - navy[1],
      soft[p * 3 + 2] - navy[2],
    )
    // The soft shadow under the bottle is no brighter than the navy in any channel: backdrop too.
    const shadow = [0, 1, 2].every((c) => soft[p * 3 + c] - navy[c] < 7)
    distance[p] = shadow ? 0 : Math.min(255, Math.round(d))
  }

  const outside = backdrop(distance, width, height)
  const inside = new Uint8Array(distance.length)
  for (let p = 0; p < inside.length; p++) {
    const below = capOnly && ((p / width) | 0) > rimAt(p % width)
    inside[p] = !outside[p] && !below ? 1 : 0
  }
  const object = largestPatch(inside, width, height)

  // Round off the jagged contour, pull it in by about a pixel so no navy fringe survives, then
  // soften what is left by less than a pixel.
  const rough = await blurGrey(Buffer.from(object.map((v) => v * 255)), width, height, 2)
  const tight = Buffer.from(rough.map((v) => (v > 205 ? 255 : 0)))
  const edge = await blurGrey(tight, width, height, 0.8)
  const tone = await blurGrey(Buffer.from(distance), width, height, 2.5)

  const rgba = Buffer.alloc(width * height * 4)
  for (let p = 0; p < width * height; p++) {
    const x = p % width
    const y = (p / width) | 0
    const solid =
      capOnly || y < GLASS_TOP || (x > COLLAR.left && x < COLLAR.right && y < COLLAR.bottom)
    // Clear glass shows mostly the backdrop, so it may let the new background through. Colours are
    // un-mixed from the navy, so laid back over navy the picture is the original again.
    const see = solid ? 1 : GLASS_FLOOR + (1 - GLASS_FLOOR) * smooth((tone[p] - 6) / 75)
    // Fully transparent pixels stay empty, which keeps the PNGs small.
    if (!edge[p]) continue
    for (let c = 0; c < 3; c++) {
      const value = navy[c] + (data[p * 3 + c] - navy[c]) / see
      rgba[p * 4 + c] = Math.min(255, Math.max(0, Math.round(value)))
    }
    rgba[p * 4 + 3] = Math.round(edge[p] * see)
  }

  let left = width
  let top = height
  let right = 0
  let bottom = 0
  for (let p = 0; p < width * height; p++) {
    if (rgba[p * 4 + 3] < 8) continue
    const x = p % width
    const y = (p / width) | 0
    left = Math.min(left, x)
    right = Math.max(right, x)
    top = Math.min(top, y)
    bottom = Math.max(bottom, y)
  }
  return { name, rgba, width, height, navy, box: { left, top, right, bottom } }
}

const cuts = [
  await cutOut('viora-bottle-full'),
  await cutOut('viora-bottle-open'),
  await cutOut('viora-cap', { capOnly: true }),
]

// One crop for all three keeps them registered.
const left = Math.min(...cuts.map((c) => c.box.left)) - 4
const top = Math.min(...cuts.map((c) => c.box.top)) - 4
const crop = {
  left,
  top,
  width: Math.max(...cuts.map((c) => c.box.right)) + 5 - left,
  height: Math.max(...cuts.map((c) => c.box.bottom)) + 5 - top,
}
for (const { name, rgba, width, height, navy, box } of cuts) {
  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .extract(crop)
    .png({ compressionLevel: 9 })
    .toFile(`${DIR}/${name}.png`)
  console.log(name, 'navy', navy.join(','), 'box', JSON.stringify(box))
}
console.log('crop', JSON.stringify(crop))
