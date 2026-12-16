import { writeFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'

function chunk(type, data) {
  const bytes = Buffer.alloc(12 + data.length)
  bytes.writeUInt32BE(data.length)
  bytes.write(type, 4)
  data.copy(bytes, 8)
  bytes.writeUInt32BE(crc32(bytes.subarray(4, -4)), bytes.length - 4)
  return bytes
}

function save(name, w, h, pixels) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(w)
  header.writeUInt32BE(h, 4)
  header.set([8, 6], 8)
  const stride = 4 * w + 1
  const rows = Buffer.alloc(h * stride)
  for (let i = 0; i < pixels.length; i++) {
    rows.writeUInt32BE(pixels[i], i * 4 + Math.floor(i / w) + 1)
  }
  writeFileSync('public/images/' + name + '.png', Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', header), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]))
}

const clamp = x => Math.min(1, Math.max(0, x))
const rgb = hex => parseInt(hex, 16) * 256 + 255
function mix(a, b, t) {
  t = clamp(t)
  const blend = s => Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t)
  return ((blend(24) << 24) | (blend(16) << 16) | (blend(8) << 8) | 255) >>> 0
}
const colors = str => str.split(' ').map(rgb)

function surface(w, h) {
  const pixels = new Uint32Array(w * h)
  let seed = 15361
  const roll = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const grit = Float32Array.from({ length: 65536 }, () => 2 * roll() - 1)
  function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y)
    const a = x - ix, b = y - iy
    const i = ix + iy * 257
    return (grit[i & 65535] * (1 - a) + grit[(i + 1) & 65535] * a) * (1 - b)
      + (grit[(i + 257) & 65535] * (1 - a) + grit[(i + 258) & 65535] * a) * b
  }
  function block(x, y, width, height, color) {
    x = Math.round(x)
    y = Math.round(y)
    for (let j = Math.max(y, 0); j < Math.min(y + height, h); j++) {
      for (let i = Math.max(x, 0); i < Math.min(x + width, w); i++) pixels[j * w + i] = color
    }
  }
  function wash(y, height, color, strength) {
    for (let j = 0; j < h; j++) {
      const t = strength * Math.round(12 * clamp((j - y) / height)) / 12
      if (t <= 0) continue
      for (let i = j * w; i < (j + 1) * w; i++) {
        if (pixels[i]) pixels[i] = mix(pixels[i], color, t)
      }
    }
  }
  return { pixels, roll, noise, block, wash }
}

export { clamp, rgb, colors, mix, save, surface }
