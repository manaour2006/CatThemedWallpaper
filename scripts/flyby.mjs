// Run node scripts/flyby.mjs to rebuild the 12-frame UFO strip.
import { colors, save, surface } from './pixels.mjs'

const frames = 12
const width = 80
const height = 48
const { pixels, block } = surface(width * frames, height)
const [ink, shadow, indigo, violet, steel, lilac, pearl, deep, teal, aqua, ice, white,
  pine, jade, mint, lime, plum, coral, pink, amber, gold] =
  colors('141230 251f4a 3c3372 6857aa 8587d4 bbbbf7 eee7ff 174370 187e9a 39dcdc a9fff9 fffff1 125360 23b989 66f59d c4ffb0 7f366b ff547b ffa9be f18a40 ffe18d')

for (let frame = 0; frame < frames; frame++) {
  const rect = (x, y, w, h, color) => block(frame * width + x, y, w, h, color)
  function oval(x, y, rx, ry, color) {
    for (let j = -ry; j <= ry; j++) {
      const r = Math.round(rx * Math.sqrt(1 - (j / (ry + .2)) ** 2))
      rect(x - r, y + j, 2 * r + 1, 1, color)
    }
  }
  function sparkle(x, y, r, color) {
    rect(x - r, y, 1 + r * 2, 1, color)
    rect(x, y - r, 1, 1 + r * 2, color)
  }

  // Ion exhaust and ribbed engine housing, seen below the outer ring.
  const pulse = [0, 1, 2, 2, 1, 0][frame % 6]
  oval(39, 39, 12, 4 + pulse, teal)
  oval(39, 39, 10, 3 + pulse, aqua)
  oval(39, 39, 8, 2 + pulse, ice)
  rect(34, 41, 11, 1, white)
  for (const x of [29, 33, 38, 44, 48]) {
    const y = 40 + ((x + frame) % 8)
    rect(x, y, 2, 1, y > 45 ? teal : ice)
  }
  oval(39, 32, 26, 9, ink)
  oval(39, 32, 23, 7, violet)
  oval(39, 31, 20, 8, indigo)
  for (let i = -3; i <= 3; i++) rect(38 + i * 5, 36, 2, 3, shadow)

  // Brushed alloy top deck, with copper fins and a cyan pressure seal.
  oval(39, 29, 38, 10, ink)
  oval(39, 28, 36, 9, violet)
  oval(39, 27, 35, 8, steel)
  oval(38, 26, 32, 7, lilac)
  oval(37, 26, 28, 6, pearl)
  for (const sign of [-1, 1]) {
    const x = 39 + sign * 26
    rect(x - 3, 21, 7, 2, ink)
    rect(x - 2, 20, 5, 2, coral)
    rect(x - 1, 20, 3, 1, gold)
    rect(x - 2, 25, 6, 1, violet)
    rect(x - 4, 26, 7, 1, steel)
  }
  oval(39, 24, 23, 6, ink)
  oval(39, 24, 21, 5, teal)
  oval(39, 23, 20, 5, ice)

  // Bubble canopy. The dark interior separates the pilot from the glass.
  oval(39, 20, 19, 17, ink)
  oval(39, 20, 17, 15, aqua)
  oval(39, 21, 16, 15, teal)
  oval(39, 21, 15, 13, deep)
  oval(39, 22, 12, 12, shadow)
  rect(33, 5, 12, 1, ice)
  rect(26, 10, 3, 2, white)
  rect(24, 12, 3, 3, ice)
  rect(24, 16, 1, 3, aqua)
  rect(52, 11, 2, 3, aqua)
  rect(54, 14, 1, 6, ice)

  // A tiny visitor with a blinking beacon, glossy eyes and rosy cheeks.
  rect(38, 9, 2, 6, jade)
  oval(39, 10, 2, 2, pine)
  oval(39, 10, 1, 1, gold)
  if (frame === 1 || frame === 7) sparkle(39, 10, 2, white)
  oval(39, 20, 11, 8, ink)
  oval(39, 20, 10, 7, jade)
  oval(39, 19, 9, 6, mint)
  rect(35, 13, 8, 1, lime)
  rect(32, 15, 3, 1, lime)
  for (const x of [32, 42]) {
    if (frame === 8) {
      rect(x, 20, 4, 1, ink)
    } else {
      rect(x, 17, 4, 5, ink)
      rect(x + 1, 16, 2, 7, ink)
      rect(x, 17, 2, 2, white)
      rect(x + 2, 21, 1, 1, violet)
    }
  }
  rect(30, 22, 3, 1, pink)
  rect(45, 22, 3, 1, pink)
  rect(38, 22, 2, 1, pine)
  for (let i = 0; i <= 20; i++) {
    const y = 26 - Math.round(i * i / 110)
    for (const x of [39 - i, 39 + i]) {
      rect(x, y, 1, 7, ink)
      rect(x, y + 1, 1, 2, i > 14 ? teal : aqua)
      rect(x, y + 1, 1, 1, ice)
      rect(x, y + 3, 1, 2, indigo)
    }
  }

  // Curved belt with a travelling bank of navigation lights.
  for (let i = 0; i <= 37; i++) {
    const y = 31 - Math.round(i * i / 250)
    for (const x of [39 - i, 39 + i]) {
      rect(x, y - 1, 1, 8, ink)
      rect(x, y - 1, 1, 1, i < 31 ? pearl : lilac)
      rect(x, y, 1, 1, i < 31 ? steel : violet)
      rect(x, y + 2, 1, 3, shadow)
      rect(x, y + 5, 1, 1, violet)
      rect(x, y + 6, 1, 1, i < 25 ? lilac : steel)
    }
  }
  for (let i = -4; i <= 4; i++) {
    const x = 39 + 8 * i
    const y = 34 - Math.round(i * i / 4)
    const phase = (i + frame + frames) % 4
    const [rim, core] = [[coral, white], [plum, pink], [teal, ice], [amber, gold]][phase]
    rect(x - 3, y - 2, 7, 5, ink)
    rect(x - 2, y - 1, 5, 3, rim)
    rect(x - 1, y - 1, 3, 2, core)
    if (!phase) sparkle(x, y, 2, pink)
    rect(x - 1, y, 3, 1, core)
  }
  if (frame < 4) sparkle(29, 8, [1, 2, 3, 2][frame], white)
  if (frame > 7) sparkle(59, 24, [1, 2, 1, 1][frame - 8], white)
}

save('flyby', width * frames, height, pixels)
