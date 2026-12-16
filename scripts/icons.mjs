// Run node scripts/icons.mjs to rebuild the desktop sprite sheet.
import { colors, save, surface } from './pixels.mjs'
import { iconSize as size, iconRows } from '../src/desktop/icons.js'

const [ink, plum, navy, blue, sky, ice, teal, jade, mint, pale, cream, sand, amber, gold, lemon, red, coral, pink, blush, grape, iris, lilac, white] =
  colors('211934 49305a 35406b 5576cc 69bafa afeaff 146071 1aa8a0 58e7bc b2ffd8 fff5d5 e8b388 db692f ffb83e ffe985 a52752 f14c61 ff8991 ffd6c1 7145a9 a37aed cfbaff fffff5')

let b
function line(x, y, u, v, color, weight = 1) {
  const n = Math.max(1, Math.abs(u - x), Math.abs(v - y))
  for (let i = 0; i <= n; i++) b(x + (u - x) * i / n, y + (v - y) * i / n, weight, weight, color)
}

function box(x, y, w, h, color, cut = 1) {
  for (let row = 0; row < h; row++) {
    const edge = Math.max(0, cut - row, cut + row - h + 1)
    b(x + edge, y + row, w - 2 * edge, 1, color)
  }
}

function oval(x, y, rx, ry, color) {
  for (let i = -ry; i <= ry; i++) {
    const r = Math.round(rx * Math.sqrt(1 - (i / (ry + .18)) ** 2))
    b(x - r, y + i, 2 * r + 1, 1, color)
  }
}

const circle = (x, y, r, color) => oval(x, y, r, r, color)
function glint(x, y, radius = 2, color = white) {
  b(x - radius, y, radius * 2 + 1, 1, color)
  b(x, y - radius, 1, radius * 2 + 1, color)
}

const icons = {
  folder() {
    // Layered project files, raised lid and brass catch.
    box(2, 4, 15, 10, ink, 2)
    box(2, 7, 31, 24, ink, 2)
    box(4, 6, 11, 5, gold)
    box(4, 9, 27, 18, amber)
    b(5, 6, 9, 1, lemon)
    box(7, 10, 21, 11, plum)
    box(8, 11, 19, 10, mint)
    box(10, 8, 20, 12, ink)
    box(11, 9, 18, 11, cream)
    b(13, 11, 11, 1, sky)
    b(13, 13, 6, 1, sky)
    box(21, 13, 14, 12, ink, 2)
    box(1, 15, 34, 17, ink, 2)
    box(3, 17, 30, 13, amber)
    box(23, 15, 10, 4, gold)
    box(3, 17, 29, 11, gold)
    b(4, 17, 19, 2, lemon)
    b(23, 16, 8, 1, lemon)
    b(4, 19, 1, 7, lemon)
    b(5, 17, 7, 1, white)
    b(6, 29, 22, 1, sand)
    box(13, 20, 11, 7, amber)
    box(13, 19, 10, 7, plum)
    box(14, 20, 8, 5, cream)
    b(16, 22, 4, 1, amber)
    glint(7, 21)
  },
  paper() {
    box(5, 1, 20, 33, ink, 2)
    box(5, 8, 26, 26, ink, 2)
    box(7, 3, 16, 29, white)
    b(7, 10, 22, 22, cream)
    b(8, 4, 15, 14, cream)
    b(7, 31, 21, 1, sand)
    b(28, 10, 1, 20, sand)
    for (let y = 0; y < 9; y++) {
      b(21, 1 + y, 3 + y, 2, ink)
      if (y > 1 && y < 9) b(23, 1 + y, y - 1, 1, ice)
    }
    b(23, 9, 6, 1, sky)
    box(10, 6, 9, 9, blue)
    box(11, 7, 7, 7, ice)
    circle(14, 10, 2, navy)
    box(11, 12, 7, 3, navy)
    for (const [y, w] of [[17, 15], [20, 12], [23, 9], [26, 6]]) b(10, y, w, 2, y === 17 ? navy : blue)
    line(23, 26, 20, 33, ink, 3)
    line(27, 26, 30, 33, ink, 3)
    line(24, 26, 21, 32, coral, 2)
    line(26, 26, 29, 32, red, 2)
    circle(26, 24, 7, ink)
    circle(26, 24, 5, amber)
    circle(26, 23, 4, gold)
    glint(26, 23, 3, lemon)
    glint(25, 22, 1)
  },
  album() {
    box(4, 2, 27, 32, ink, 3)
    box(6, 4, 23, 28, red, 2)
    box(8, 26, 22, 6, ink)
    box(9, 27, 20, 5, sand)
    b(10, 28, 19, 2, cream)
    b(20, 26, 6, 9, ink)
    b(21, 26, 4, 8, jade)
    b(21, 27, 2, 6, mint)
    box(7, 4, 22, 21, coral)
    b(7, 5, 2, 19, red)
    b(10, 5, 1, 19, pink)
    b(11, 4, 17, 2, pink)
    b(28, 6, 1, 18, red)
    for (const y of [7, 20]) b(6, y, 4, 2, lemon)
    // Mochi portrait on the cover.
    for (const x of [13, 22]) {
      box(x, 9, 5, 7, plum)
      b(x + 1, 10, 2, 5, cream)
    }
    box(12, 12, 15, 10, plum, 3)
    box(13, 13, 13, 8, cream, 2)
    for (const x of [15, 23]) b(x, 15, 1, 3, ink)
    b(18, 18, 3, 1, red)
    b(14, 18, 2, 1, pink)
    b(23, 18, 2, 1, pink)
  },
  grid() {
    for (const [y, side, face, light] of [[23, grape, iris, lilac], [16, navy, blue, ice], [9, teal, jade, pale]]) {
      for (let i = 0; i < 16; i++) {
        const dy = Math.floor(i / 2)
        for (const x of [2 + i, 33 - i]) {
          b(x, y - dy, 1, 2 * dy + 6, ink)
          if (i < 2) continue
          b(x, y - dy + 1, 1, 2 * dy + 3, side)
          b(x, y - dy + 1, 1, 2 * dy, face)
          b(x, y - dy + 1, 1, 1, light)
          b(x, y + dy, 1, 1, x < 18 ? light : face)
          if (y === 9 && x < 24) b(x, y - dy + 2, 1, Math.max(0, 2 * dy - 3), mint)
        }
      }
      b(8, y + 5, 2, 1, light)
      b(24, y + 4, 2, 1, light)
    }
    glint(13, 8, 3)
  },
  disc() {
    circle(18, 17, 16, ink)
    circle(18, 17, 14, grape)
    circle(18, 16, 13, pink)
    circle(18, 18, 12, ink)
    circle(18, 18, 10, navy)
    circle(18, 18, 8, plum)
    for (let i = 4; i < 8; i++) {
      b(17 - i, 20 - i, 3, 1, blue)
      b(17 + i, 16 + i, 3, 1, iris)
    }
    circle(18, 18, 5, ink)
    circle(18, 18, 4, gold)
    circle(18, 18, 1, plum)
    for (const x of [1, 24]) {
      box(x, 15, 11, 17, ink, 3)
      box(x + 2, 17, 7, 13, red, 2)
      box(x + 2, 17, 6, 11, coral)
      b(x + 3, 18, 2, 8, pink)
      b(x + 3, 18, 3, 2, cream)
      b(x + 7, 21, 1, 7, grape)
    }
    b(13, 3, 9, 1, white)
    glint(10, 6, 2)
  },
  terminal() {
    box(2, 2, 32, 26, ink, 3)
    box(4, 4, 28, 22, iris)
    box(4, 4, 27, 20, lilac)
    b(5, 4, 25, 1, white)
    box(6, 6, 24, 15, plum, 2)
    box(7, 7, 22, 13, ink, 2)
    b(9, 7, 18, 1, teal)
    line(10, 10, 14, 13, mint, 2)
    line(14, 13, 10, 16, mint, 2)
    b(17, 16, 7, 2, mint)
    b(24, 22, 5, 2, navy)
    b(26, 22, 2, 1, pale)
    b(10, 27, 16, 3, ink)
    box(3, 28, 30, 6, ink, 2)
    b(6, 29, 24, 3, lilac)
    for (let x = 7; x < 30; x += 3) b(x, 30, 2, 1, grape)
    b(13, 31, 10, 1, white)
  },
  gallery() {
    box(10, 4, 15, 9, ink, 2)
    b(13, 6, 9, 4, lilac)
    box(1, 8, 34, 23, ink, 3)
    box(3, 10, 30, 19, lilac)
    b(3, 15, 30, 11, navy)
    b(5, 11, 5, 2, coral)
    b(26, 11, 5, 2, white)
    circle(18, 20, 10, ink)
    circle(18, 20, 8, white)
    circle(18, 20, 6, blue)
    circle(18, 20, 4, navy)
    glint(16, 17)
  },
  gear() {
    for (const [r, w, c] of [[16, 5, ink], [14, 3, blue]]) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4
        line(17 - w, 17 - w, 17 - w + (r - w) * Math.cos(a), 17 - w + (r - w) * Math.sin(a), c, 2 * w + 1)
      }
    }
    circle(17, 17, 12, ink)
    circle(17, 17, 10, sky)
    circle(17, 16, 9, ice)
    circle(17, 17, 6, ink)
    circle(17, 17, 4, blue)
    circle(17, 18, 3, white)
  },
  architecture() {
    b(16, 10, 4, 10, ink)
    b(6, 16, 24, 4, ink)
    for (const [x, y, c] of [[11, 1, sky], [1, 22, mint], [21, 22, gold]]) {
      if (y === 22) b(x + 5, 18, 4, 6, ink)
      box(x, y, 14, 12, ink, 2)
      box(x + 2, y + 2, 10, 8, c)
      b(x + 3, y + 3, 8, 2, white)
    }
  },
  system() {
    for (const i of [8, 15, 22]) {
      b(i, 1, 5, 34, ink)
      b(1, i, 34, 5, ink)
      b(i + 1, 2, 3, 32, gold)
      b(2, i + 1, 32, 3, gold)
    }
    box(5, 5, 26, 26, ink, 2)
    box(7, 7, 22, 22, jade)
    box(10, 10, 16, 16, ink)
    box(12, 12, 12, 12, navy)
    line(13, 17, 17, 13, lilac, 2)
    b(19, 21, 4, 2, mint)
  },
  github() {
    circle(18, 18, 17, ink)
    circle(18, 18, 15, navy)
    circle(18, 19, 14, ink)
    for (const x of [8, 22]) box(x, 8, 6, 9, white)
    oval(18, 17, 11, 8, white)
    box(13, 23, 10, 10, white, 2)
    line(7, 24, 11, 28, white, 2)
    b(10, 27, 6, 2, white)
  },
  mail() {
    box(1, 6, 34, 25, ink, 3)
    box(3, 8, 30, 21, sand)
    box(3, 8, 30, 19, cream)
    line(3, 26, 16, 15, sand, 2)
    line(18, 15, 31, 26, sand, 2)
    for (let x = 3; x < 33; x++) {
      const h = Math.round((15 - Math.abs(x - 17.5)) * .7)
      b(x, 8, 1, h, white)
      b(x, 8 + h, 1, 2, plum)
    }
    circle(18, 20, 5, red)
    circle(18, 19, 4, coral)
    glint(17, 18, 1)
  },
  sun() { sunshine(false) },
  daylight() { sunshine(true) },
  moon() { moon(false) },
  crescent() { moon(true) },
  rain() {
    for (const x of [5, 15, 25]) {
      line(x + 3, 23, x, 30, navy, 4)
      line(x + 4, 24, x + 1, 30, sky, 2)
    }
    for (const [d, c] of [[2, ink], [0, blue], [-1, ice]]) {
      circle(17, 12, 8 + d, c)
      circle(9, 16, 6 + d, c)
      circle(26, 16, 6 + d, c)
      b(9, 14, 18, 8 + d, c)
    }
    oval(16, 10, 5, 3, white)
    b(6, 13, 6, 2, white)
  },
  blossom() {
    for (const [r, c] of [[8, plum], [6, pink], [4, blush]]) {
      for (const [x, y] of [[18, 9], [9, 15], [27, 15], [12, 26], [24, 26]]) circle(x, y, r, c)
    }
    circle(18, 18, 6, red)
    circle(18, 18, 4, gold)
    glint(17, 17, 2, lemon)
  },
  signal() {
    for (const r of [16, 10]) {
      for (const dir of [-1, 1]) {
        for (let y = -7; y <= 7; y++) {
          b(16 + dir * (r - 1 - Math.round(y * y / 12)), 11 + y, 4, 2, navy)
        }
      }
    }
    line(16, 14, 8, 32, ink, 4)
    line(16, 14, 24, 32, ink, 4)
    b(11, 27, 14, 3, ink)
    circle(18, 12, 6, ink)
    circle(18, 12, 4, coral)
    glint(17, 11)
  },
  saucer() {
    circle(17, 15, 11, ink)
    circle(17, 15, 9, jade)
    circle(16, 14, 7, mint)
    glint(13, 11)
    oval(17, 22, 17, 8, ink)
    oval(17, 22, 15, 6, grape)
    oval(17, 20, 14, 4, lilac)
    for (const x of [7, 17, 27]) circle(x, 22, 2, lemon)
  },
  ball() {
    circle(18, 18, 16, ink)
    circle(18, 18, 14, red)
    circle(16, 16, 12, coral)
    for (let i = -11; i < 12; i++) b(16 + i, 14 + Math.round(i * i / 14), 2, 5, lemon)
    glint(12, 10, 3)
  },
  fish() {
    for (let i = 0; i <= 9; i++) {
      b(33 - i, 9 + i, 1, 19 - 2 * i, ink)
      if (i > 1 && i < 8) b(33 - i, 12 + i, 1, 13 - 2 * i, gold)
    }
    oval(14, 18, 13, 9, ink)
    oval(14, 18, 11, 7, coral)
    oval(13, 20, 9, 4, cream)
    oval(12, 15, 8, 4, gold)
    b(15, 12, 4, 10, coral)
    circle(8, 17, 2, ink)
    b(7, 16, 1, 1, white)
  },
  heart() {
    for (const [r, c] of [[9, ink], [7, red], [6, coral]]) {
      for (const x of [10, 25]) circle(x, 13, r, c)
      const half = r + 6
      for (let i = 0; i < half; i++) b(18 - half + i, 16 + i, 2 * (half - i), 1, c)
    }
    glint(9, 10, 3)
  },
  star() {
    for (const [d, c] of [[0, ink], [2, gold]]) {
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * .4
        for (let j = 0; j < 15 - d; j++) {
          const r = Math.floor((16 - j - d) * .47)
          b(17 + j * Math.sin(a) - r, 18 - j * Math.cos(a) - r, r * 2 + 1, r * 2 + 1, c)
        }
      }
    }
    glint(16, 15, 4, lemon)
  },
  play() {
    for (let i = 0; i < 25; i++) {
      const h = Math.round(14 - .54 * i)
      b(6 + i, 18 - h, 1, 2 * h + 1, ink)
      if (i >= 3) b(6 + i, 21 - h, 1, 2 * h - 5, mint)
    }
  },
  pause() {
    for (const x of [5, 20]) {
      box(x, 4, 11, 28, ink, 2)
      box(x + 2, 6, 7, 24, gold)
      b(x + 3, 7, 2, 18, lemon)
    }
  },
  reset() {
    circle(17, 18, 15, ink)
    circle(17, 18, 12, mint)
    circle(17, 18, 9, ink)
    circle(17, 18, 6, 0)
    b(21, 12, 15, 11, 0)
    for (let i = 0; i < 15; i++) b(33 - i, 15 - (14 - i), 1, 15 - i, navy)
  },
  coffee() {
    for (const x of [10, 18]) line(x, 8, x + 2, 2, plum, 3)
    box(21, 12, 14, 14, ink, 3)
    box(23, 15, 9, 8, 0)
    box(3, 11, 24, 19, ink, 3)
    box(5, 13, 20, 15, cream, 2)
    b(6, 13, 18, 4, amber)
    b(10, 19, 9, 5, coral)
    box(1, 29, 30, 4, ink)
  },
  warning() {
    for (let y = 0; y < 30; y++) {
      const r = 1 + Math.floor(y / 2)
      b(17 - r, 2 + y, 2 * r + 2, 1, ink)
      if (y < 27) b(20 - r, 2 + y, 2 * r - 4, 1, gold)
    }
    b(16, 12, 4, 9, ink)
    b(16, 23, 4, 4, ink)
  },
  arrange() {
    for (const x of [2, 19]) for (const y of [2, 19]) {
      box(x, y, 15, 15, ink, 2)
      box(x + 2, y + 2, 11, 11, x === y ? sky : mint)
      b(x + 3, y + 3, 8, 2, white)
    }
  },
}

function sunshine(skyIcon) {
  for (let i = 0; i < 8; i++) {
    const x = Math.sin(i * Math.PI / 4), y = Math.cos(i * Math.PI / 4)
    line(16 + 14 * x, 16 + 14 * y, 16 + 16 * x, 16 + 16 * y, skyIcon ? lemon : amber, 3)
  }
  circle(17, 17, 12, skyIcon ? white : plum)
  circle(17, 17, 10, amber)
  circle(17, 16, 9, gold)
  oval(15, 13, 7, 5, lemon)
  glint(13, 12)
}

function moon(skyIcon) {
  circle(16, 18, 15, skyIcon ? white : ink)
  circle(16, 18, 13, gold)
  circle(15, 17, 12, lemon)
  // Cut the crescent inside the lit disc, keeping the rim clear of the sky.
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (Math.hypot(x - 25, y - 10) < 13) b(x, y, 1, 1, 0)
      else if (Math.hypot(x - 25, y - 10) < 15 && Math.hypot(x - 16, y - 18) < 15) {
        b(x, y, 1, 1, skyIcon ? white : ink)
      }
    }
  }
  glint(26, 11, 4, skyIcon ? white : grape)
  glint(31, 18, 2, gold)
  circle(9, 22, 2, gold)
  circle(14, 26, 1, gold)
}

const width = size * iconRows[0].length
const height = size * iconRows.length
const sheet = new Uint32Array(width * height)
iconRows.forEach((row, y) => row.forEach((name, x) => {
  const tile = surface(size, size)
  b = tile.block
  icons[name]()
  for (let i = 0; i < size; i++) {
    sheet.set(tile.pixels.subarray(i * size, (i + 1) * size), (y * size + i) * width + x * size)
  }
}))
save('icons', width, height, sheet)
