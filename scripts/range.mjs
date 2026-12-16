// Offline pixel art for the railway desktop. Run with Node 22+ from the project root.
// Coordinates are in artwork pixels, independent of the visitor's display density.
import { clamp, rgb, colors, mix, save, surface } from './pixels.mjs'

function panorama(night, spring, compact) {
  const w = compact ? 440 : 960
  const h = 256
  const { pixels, roll, noise, block, wash } = surface(w, h)
  const rock = colors(night
    ? spring ? '211845 382358 473273 684389 955caa db83c9 ffb1d0' : '101946 162261 263777 435599 6377b1 81bee5 c3eaff'
    : spring ? '453560 665191 8164a2 ae81ad f19fa2 ffc188 ffe6ae' : '283a62 394b82 52679a 598ab0 98bfd0 f3b57a ffe299')
  const trees = colors(night
    ? spring ? '160f32 321841 592557 8c3876 c55a99 ff97bb' : '091337 10234b 153468 17508b 2883a6 60c6d0'
    : spring ? '412451 743669 a54578 e67195 ffa9b6 ffe0cb' : '12304e 164f61 197363 439551 9bc34d e5eb77')
  const fog = rgb(night ? spring ? 'c56fc5' : '496ed5' : spring ? 'ffbfae' : '8dd7ee')
  const water = colors(night ? '284795 2e85cd 74d9fb c2faff' : '3796bf 50cbd4 9aeaf2 effffe')
  const glow = rgb(night ? 'ffcb5b' : 'ffe9a8')

  // A ridgeline is a series of hand-placed summits. Send smaller, eroded
  // copies down the face, with light falling from the upper right.
  function ridge(points, roughness, depth, key) {
    const skyline = new Float32Array(w)
    let i = 0
    for (let x = 0; x < w; x++) {
      const u = x * 960 / w
      while (points[i + 2] < u) i += 2
      const f = (u - points[i]) / (points[i + 2] - points[i])
      skyline[x] = points[i + 1] * (1 - f) + points[i + 3] * f +
        roughness * (noise(x / 13, key) * 6 + noise(x / 4, key) * 3 + noise(x, key) * .8)
    }
    const row = new Float32Array(w)
    const previous = new Int16Array(w)
    previous.fill(-1)
    for (let z = 0; z < depth; z++) {
      const t = z / depth
      for (let x = 0; x < w; x++) {
        const trend = key === 87 ? .08 : .52
        const dir = Math.sin(19 * x / w + key * .5)
        const delta = z * (trend * dir + noise(x / 60, key + z / 170) * .25)
        const u = x + delta + noise(x / 17, z / 13) * Math.min(2.1, z * .16)
        const edge = skyline[Math.round(Math.min(w - 1, Math.max(0, u)))]
        const crack = Math.abs(noise(u / 36, key + z / 72)) * 29 +
          noise(u / 12, key + z / 22) * 8 + noise(u / 3, key + z / 8) * 3
        row[x] = edge * (1 - t) + (h + 8) * t + crack * Math.min(.98, z / 16) * roughness
      }
      for (let x = 0; x < w; x++) {
        const end = Math.round(row[x])
        const slope = (row[Math.min(w - 1, x + 2)] - row[Math.max(0, x - 2)]) / 4
        const face = noise(x / 29, key + z / 51)
        const light = 2 + slope * 1.55 + face * 1.75 + noise(x / 4, z / 4) * .4 - t * 1.8
        const rim = key === 27 && z < 25 ? (1 - z / 25) * Math.max(0, slope + .24) * 1.45 : 0
        const color = rock[Math.round(clamp((light + rim) / 6) * 6)]
        const top = previous[x]
        if (top < 0) {
          block(x, end, 1, 1, slope > .2 ? rock[6] : rock[2])
        } else {
          block(x, Math.min(top, end), 1, Math.abs(end - top) + 1, color)
        }
        previous[x] = end
      }
    }
    return skyline
  }
  ridge([0,100, 74,82, 120,115, 182,62, 248,104, 280,74, 344,113, 470,65,
    509,93, 554,59, 617,103, 680,84, 720,109, 827,61, 891,107, 960,72], 1, 110, 5)
  wash(0, 145, fog, .67)
  ridge([0,133, 62,95, 105,109, 137,89, 172,110, 208,126, 253,100, 290,112,
    344,70, 363,75, 387,48, 399,51, 419,28, 431,33, 456,66, 473,58, 492,88,
    529,106, 554,89, 581,85, 618,53, 638,83, 656,78, 688,111, 731,120,
    754,94, 784,111, 839,86, 881,104, 932,77, 960,90], 1, 165, 27)
  wash(48, 147, fog, .82)
  ridge([0,82, 39,103, 81,98, 100,119, 138,122, 175,144, 243,122, 262,95,
    286,87, 317,122, 356,132, 388,157, 433,166, 503,145, 524,124, 561,109,
    614,139, 638,125, 661,126, 698,99, 713,84, 735,119, 794,143, 865,126, 911,115, 960,104], .8, 115, 42)
  wash(92, 135, fog, .78)

  // Narrow cloud banks catch the light between ranges.
  function cloud(cx, cy, radius, color) {
    for (let n = 0; n < radius * 1.7; n++) {
      const dx = (roll() * 2 - 1) * radius
      const y = cy - Math.round((1 - (dx / radius) ** 2) * (3 + roll() * 5) + noise(dx / 8, cy) * 3)
      block(cx + dx, y, 3 + roll() * 9, 1 + roll() * 2, color)
      if (roll() < .2) block(cx + dx, cy + roll() * 4, 4 + roll() * 13, 1, color)
    }
  }
  const silver = mix(fog, night ? rock[4] : glow, .59)
  cloud(w * .36, 116, w * .085, silver)
  cloud(w * .58, 132, w * .058, silver)
  cloud(w * .76, 106, w * .065, silver)
  cloud(w * .14, 133, w * .106, silver)
  wash(116, 56, fog, .23)

  function pine(x, y, size, dark, light) {
    block(x, y - size, 1, size + 1, dark)
    for (let j = 2; j < size; j++) {
      const r = Math.round(j * (.11 + roll() * .21))
      block(x - r, y - size + j, r + 1, 1, dark)
      block(x + 1, y - size + j, r, 1, light)
    }
  }
  function grove(line, height, offset) {
    for (let x = 0; x < w; x++) {
      const y = Math.round(line[x])
      const shade = noise(x / 14, offset) > 0 ? 1 : 0
      block(x, y, 1, h - y, trees[shade + 1])
      if (roll() < .6) pine(x, y, Math.round(height * (.25 + roll())), trees[shade], trees[shade + 1])
      for (let j = 0; j < 42; j++) {
        const t = 2 + noise(x / 8, j / 6) + noise(x / 24, j / 18) + roll() - j / 27
        block(x, y + j, 1, 1, trees[Math.round(clamp(t / 5) * 5)])
      }
    }
  }
  const hills = Array.from({ length: w }, (_, x) => 185 - 41 * Math.abs(x / w - .5)
    + 8 * Math.sin(x * 24 / w) + noise(x / 28, 35) * 10 + noise(x / 6, 65) * 3)
  grove(hills, 7, 41)
  wash(122, 87, fog, .76)

  // The old stone viaduct recedes behind both wooded headlands.
  const span = compact ? 19 : 26
  const mid = Math.round(w / 2)
  const masonry = mix(rock[0], fog, .45)
  const sunward = mix(rock[3], fog, .62)
  const deck = mix(rock[4], fog, .58)
  const extent = (compact ? 6 : 10) * span
  for (let i = -extent; i <= extent; i++) {
    const x = mid + i
    const arch = Math.abs(i / span - Math.round(i / span)) * 2
    const y = 184 + Math.round(i / 90)
    const depth = arch > .82 ? 45 : 5 + Math.round(span * .55 * (1 - Math.sqrt(1 - (arch / .82) ** 2)))
    block(x, y - 1, 1, depth, masonry)
    block(x, y, 1, 2, sunward)
    block(x, y - 2, 1, 1, deck)
    if ((i + extent) % 5 === 0) block(x, y - 4, 1, 2, masonry)
    block(x, y - 4, 1, 1, masonry)
    if (depth < 45) block(x, y + depth - 2, 1, 1, sunward)
    if (arch > .82 && (i + extent) % span > span / 2) block(x, y + 2, 1, 39, sunward)
    if (night && i % span === 0) block(x, y - 4, 1, 1, glow)
  }

  // Two headlands frame the valley. Keep clearings for the shrine and falls.
  const temple = Math.round(w * (compact ? .222 : .188))
  const falls = Math.round(w * (compact ? .795 : .816))
  const cliff = ridge([0,126, 43,120, 80,138, 111,136, 138,153, 220,153, 227,165,
    244,166, 252,188, 310,200, 359,218, 441,225, 506,216, 575,200, 658,184,
    711,184, 721,163, 737,163, 740,144, 820,144, 848,124, 869,135, 908,108, 960,121], .58, 95, 87)
  const ledge = (x, y, r) => {
    for (let j = -r; j <= r; j++) {
      const top = y + Math.round(noise(j / 6, y) * 1.8 + Math.abs(j / r) ** 2 * 2.3)
      block(x + j, top, 1, 3 + roll() * 6, trees[1])
      block(x + j, top - 1, 1, 1 + roll() * 2, trees[3])
      block(x + j, top - 1, 1, 1, roll() < .64 ? trees[4] : trees[3])
    }
  }
  for (let x = 0; x < w; x++) {
    const y = Math.round(cliff[x])
    block(x, y, 1, 4 + roll() * 7, trees[1])
    block(x, y - 1, 1, 3 + roll() * 3, trees[3])
    if (Math.abs(x - temple) > 19 && Math.abs(x - falls) > 13 && roll() < .52) {
      pine(x, y, Math.round(4 + roll() * 17), trees[1], trees[2])
    }
    if (roll() < .064) {
      const level = Math.round(y + 16 + roll() * 35)
      const r = 4 + Math.floor(roll() * 11)
      if (level < 203 && Math.abs(x - falls) > 17) ledge(x, level, r)
    }
  }
  for (let x = temple - 44; x <= temple + 22; x++) {
    const y = x < temple - 20 ? 154 : 151
    if (cliff[x] > y) block(x, y, 1, cliff[x] - y + 4, trees[1])
  }
  ledge(temple, 151, 22)
  ledge(falls, 141, 16)
  function cascade(x, top, length, width) {
    for (let j = 0; j < length; j++) {
      const spread = Math.floor((j / length) ** 2 * width * .38)
      for (let i = -spread; i < width + spread; i++) {
        const streak = noise(i / 2, j / 23) + .44 * Math.sin(i * 3) - .4 * j / length
        const shade = i < 0 || i >= width ? 1 : Math.round(2.34 + streak)
        block(x + i, top + j, 1, 1, water[Math.max(0, Math.min(3, shade))])
      }
      if (roll() < .36) block(x + roll() * width, top + j, 1, 2 + roll() * 4, water[3])
    }
    for (let j = 0; j < 60; j++) {
      block(x + (roll() * 3 - 1) * width, top + length - roll() * 6, 1 + roll() * 4, 1 + roll() * 3, water[1 + j % 3])
    }
  }
  cascade(falls - 5, 141, 39, 11)
  cascade(falls + 11, 143, 37, 2)
  ledge(falls, 181, 17)
  cascade(falls - 12, 180, 41, 5)
  cascade(falls - 4, 180, 43, 14)

  // Timber storeys, curved tiled eaves and a gilded spire.
  const ink = trees[0]
  const wall = rgb(night ? '733144' : 'bd4732')
  const red = rgb(night ? 'e36939' : 'fd8550')
  const tile = night ? rock[3] : rock[2]
  function tower(x, y, levels, r) {
    for (let level = 0; level < levels; level++, y -= 11, r -= 2) {
      const a = r - 6
      block(x - a, y - 10, a * 2 + 1, 10, ink)
      block(x - a + 1, y - 7, a * 2 - 1, 6, wall)
      for (let dx = -a + 2; dx < a; dx += 4) {
        block(x + dx, y - 6, 2, 4, glow)
        block(x + dx - 1, y - 7, 1, 7, red)
      }
      for (let dx = -r; dx <= r; dx++) {
        const edge = Math.abs(dx) / r
        const top = Math.round(y - 8 - 6 * (1 - edge) ** 2 - 3 * edge ** 8)
        block(x + dx, top, 1, y - top - 7 - Math.round(2 * edge ** 5), ink)
        block(x + dx, top, 1, 1, dx > 0 ? tile : rock[1])
        if (Math.abs(dx) === r) block(x + dx, top - 1, 1, 2, glow)
      }
    }
    block(x, y - 14, 1, 13, ink)
    for (let j = 0; j < 3; j++) block(x - 1, y - 6 - j * 3, 3, 1, glow)
  }
  tower(temple, 151, 4, 21)
  const annex = temple - 32
  ledge(annex, 155, 12)
  tower(annex, 155, 1, 13)
  for (const x of [temple - 19, temple + 19, falls - 15, falls + 22]) {
    pine(x, Math.round(cliff[x]) + 4, 22, trees[0], trees[2])
  }
  wash(147, 94, fog, .56)

  // Light spray where the lower falls meet the forest.
  for (let i = 0; i < 120; i++) {
    const x = falls + (roll() - .5) * 51
    const y = 215 - roll() * 9 + Math.abs(x - falls) * .27
    block(x, y, 2 + roll() * 4, 1 + roll() * 3, mix(water[2], fog, roll() * .64))
  }
  const front = hills.map((v, i) => Math.round(222 + (v - 170) * .56 + 6 * Math.sin(i / 20)))
  grove(front, 13, 8)
  wash(185, 62, fog, .5)
  save('range-' + (night ? 'night' : 'day') + (spring ? '-spring' : '') + (compact ? '-narrow' : ''), w, h, pixels)
}
for (const night of [false, true]) {
  for (const spring of [false, true]) {
    for (const compact of [false, true]) panorama(night, spring, compact)
  }
}
