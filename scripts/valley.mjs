// Run "node scripts/valley.mjs" to rebuild the four foreground plates.
import { clamp, rgb, colors, mix, save, surface } from './pixels.mjs'
import { homes, roofY } from '../src/desktop/village.js'

function valley(night, spring) {
  const w = 960, h = 270
  const { pixels, roll, noise, block, wash } = surface(w, h)
  const dot = (x, y, c) => block(x, y, 1, 1, c)
  const rand = n => Math.floor(roll() * n)
  const pick = list => list[rand(list.length)]
  const greens = colors(night
    ? '090f2b 0c1b3d 102b4d 124059 15616b 298886 5ab7aa 94efd3'
    : '10253a 154354 175b51 22774b 5ba541 9ac946 d6e954 fff09c')
  const leaves = spring ? colors(night
    ? '170f35 33204f 572c66 844079 b85792 e483b4 fcaacd ffd7e2'
    : '3b2451 642958 91345f c44e78 ef7293 ff9db1 ffc5c9 fff0d5') : greens
  const stone = colors(night
    ? '090e26 171c3c 2b3358 444c7c 697db0 adc2e8'
    : '252237 443547 71606a a68a7c d7b797 fff0c3')
  const tiles = colors(night
    ? '0c1029 182047 253664 36528c 567abb 8cbae5'
    : '24223a 343552 465575 607d9a 97b5c8 d2e7de')
  const timber = colors(night
    ? '120e2b 2a1834 522741 853c49 c55e43 fd914d'
    : '301c2c 522c36 803e32 ad5432 da8747 ffc574')
  const river = colors(night
    ? spring ? '241442 362460 523181 684398 9d69b9 e8aede ffdded' : '0c193d 122b63 16498a 1c72b6 4ca1d6 93e4f6 dfffff'
    : spring ? '31355e 495690 6b87bf 91bad8 bfd8e4 ffc8d3 fff4de' : '143b53 155e73 178ba1 32b7c5 7bdbe1 bbf6ea fffbd9')
  const fog = rgb(night ? spring ? 'a9509d' : '496ed5' : spring ? 'ffbfbc' : '8dd7ee')
  const lamps = colors(night ? 'e26f39 ffa336 ffd477 fff2aa' : 'fc803a ffa141 ffd45d fff3b7')
  const blooms = colors(night ? '69dcf9 9689ff f997bc ffc25d c2eeff' : '8190ff d081f6 ff6675 ffc12b fffbee')

  function pine(x, y, size) {
    block(x, y - size, 1, size, timber[0])
    for (let j = 2; j < size; j++) {
      const r = Math.floor(j * (.14 + .1 * roll()) * (j % 5 < 2 ? .62 : 1))
      block(x - r, y - size + j, r * 2 + 1, 1, greens[1])
      block(x, y - size + j, r + 1, 1, greens[2])
      if (roll() < .46) dot(x + r, y - size + j, greens[3])
    }
  }
  // Clusters of stepped leaf silhouettes, lit from above and to the right.
  function crown(cx, cy, r, palette, level) {
    for (let row = r; row >= -r; row--) {
      const breadth = Math.sqrt(r * r - row * row)
      const y = Math.round(cy + row * .72)
      for (let j = -Math.floor(breadth); j <= breadth; j++) {
        const x = cx + j
        const a = noise(x / 4, y / 3) + noise(x / 2, y) * .58
        if (Math.abs(j) + a > breadth) continue
        const light = level + (j * .84 - row * 1.8) / r + a + roll() * .95
        dot(x, y, palette[Math.round(clamp(light / 7) * 7)])
      }
    }
  }
  function tree(x, y, size, palette) {
    block(x - 1, y - size, 3, size, timber[1])
    block(x + 1, y - size, 1, size, timber[3])
    for (const side of [-1, 1]) {
      for (let j = 0; j < size * .42; j++) block(x + side * j, y - size * .33 - j, 2, 2, timber[1])
    }
    for (const [u, v, r, tone] of [[0,.82,.57,2], [-.41,.67,.35,2], [.36,.74,.39,3],
      [-.29,1,.34,3], [.1,1.1,.39,4], [.4,.98,.26,4], [-.04,.79,.27,3]]) {
      crown(Math.round(x + u * size), y - v * size, Math.round(size * r), palette, tone)
    }
  }
  function lantern(x, y) {
    block(x - 2, y - 1, 5, 6, timber[1])
    block(x - 2, y, 5, 4, lamps[0])
    block(x - 1, y, 3, 4, lamps[2])
    block(x, y + 1, 1, 2, lamps[3])
  }

  // Forest edge, distant cottages, and nearer timber homes.
  for (let x = 0; x < w; x++) {
    const y = Math.round(24 + noise(x / 44, 9) * 7 + noise(x / 8, 2) * 3)
    block(x, y, 1, 70 - y, greens[2])
    if (roll() < .55) pine(x, y + 6, 6 + rand(16))
  }
  wash(0, 29, fog, .5)
  for (let x = 0; x < w; x += 3 + rand(8)) {
    if (roll() < .3) pine(x, 51, 18 + rand(21))
    else crown(x, 42 - rand(11), 8 + rand(9), greens, 2)
  }
  for (let x = 0; x < w; x += 19 + rand(21)) {
    const y = 44 + rand(10)
    block(x - 10, y, 20, 8, stone[4])
    for (let j = 0; j < 7; j++) block(x - 14 + j, y - j, 28 - j * 2, 1, tiles[1 + rand(3)])
    for (let j = -8; j <= 8; j += 4) block(x + j, y + 2, 2, 3, night && roll() > .4 ? lamps[1] : timber[1])
  }
  wash(0, 48, fog, .34)
  for (let x = 0; x < w; x += rand(12) + 5) crown(x, 57, rand(6) + 6, greens, 2)
  for (const [x, size] of [[7,32],[127,26],[223,34],[329,36],[361,18],[444,21],
    [505,16],[607,33],[702,40],[821,25],[853,19],[949,37]]) tree(x, 60, size, leaves)
  for (const house of homes) {
    const [x, y, r, rise, walls, ridge] = house
    const eave = y - walls
    const roofTiles = x === 180 || x === 649 ? timber : tiles
    const plaster = night ? tiles : stone
    block(x - r + 3, eave, 2 * r - 5, walls, timber[0])
    block(x - r + 5, y - 12, 2 * r - 9, 10, plaster[night ? 3 : 5])
    for (let j = -r + 7; j < r - 6; j += 5) block(x + j, y - 12, 2, 11, timber[2])
    block(x - 4, y - 11, 9, 11, timber[1])
    block(x, y - 10, 1, 10, timber[3])
    for (const side of [-1,1]) {
      block(x + side * 10 - 4, y - 11, 9, 9, timber[0])
      block(x + side * 10 - 3, y - 10, 7, 7, tiles[2])
    }
    if (walls > 15) {
      block(x - r + 6, eave + 2, 2 * r - 11, walls - 17, plaster[4])
      for (let u = x - r + 9; u < x + r - 6; u += 5) {
        block(u, eave + 2, 4, walls - 17, timber[1])
        block(u + 1, eave + 3, 2, walls - 19, night ? lamps[1] : tiles[3])
      }
      block(x - r, y - 16, 2 * r + 1, 4, tiles[0])
      block(x - r + 2, y - 16, 2 * r - 3, 2, tiles[3])
    }
    for (let dx = -r; dx <= r; dx++) {
      const roof = roofY(house, x + dx)
      block(x + dx, roof, 1, eave - roof + 2, roofTiles[0])
      for (let j = roof; j < eave; j++) {
        const tile = (dx + Math.floor((j - roof) * dx / r * .56)) % 4 === 0
        const index = (dx < -ridge ? 1 : 2) + Number(tile) + Number(dx > ridge)
        dot(x + dx, j, roofTiles[index])
      }
      dot(x + dx, roof, dx > 0 ? roofTiles[5] : roofTiles[3])
      if (dx % 3 === 0) dot(x + dx, eave, tiles[3])
      if (dx > 0 && dx % 6 === 0) block(x + dx, roof + 2, 1, 2, tiles[4])
    }
    block(x - ridge - 2, eave - rise - 1, ridge * 2 + 5, 2, roofTiles[4])
    if (x === 393 || x === 769) {
      block(x - 4, eave - 8, 9, 7, tiles[1])
      block(x - 3, eave - 7, 7, 5, night ? lamps[2] : stone[4])
      block(x, eave - 7, 1, 5, timber[1])
    }
    block(x - r - 1, eave + 1, 2 * r + 3, 1, timber[1])
    lantern(x + r - 4, y - 11)
    block(x - 6, y, 13, 2, stone[3])
    crown(x - r + 1, y - 2, 6, greens, 2)
    crown(x - r + 7, y, 4, greens, 3)
  }

  // Grassy verge, then a mirror of the village broken into rows of ripples.
  for (let x = 0; x < w; x++) {
    block(x, 62, 1, 4, greens[1])
    block(x, 61, 1, 1 + rand(3), greens[3 + rand(3)])
    if (roll() < .16) crown(x, 61, 2 + rand(3), greens, 3)
  }
  for (let y = 65; y < 136; y++) {
    const t = (y - 65) / 71
    for (let x = 0; x < w; x++) {
      const sx = Math.round(x + 4 * noise(x / 8, y) + 10 * noise(x / 29, y))
      const sy = Math.round(62 - t * 60 + noise(x / 9, y) * 4)
      const reflection = pixels[Math.max(0, sy * w + Math.max(0, Math.min(w - 1, sx)))]
      const streak = noise(x / 16, y) + noise(x / 51, y / 4)
      const shade = Math.round(clamp((2.8 + t + streak) / 6) * 6)
      const c = river[shade]
      dot(x, y, reflection ? mix(c, reflection, .13 * Math.round(4 * (1 - t))) : c)
      if (roll() < .012) block(x - rand(6), y, rand(6) + 1, 1, river[5 + rand(2)])
    }
  }

  // The paddies recede towards the pass. Keep open water around the bridge.
  const channel = y => 474 + 32 * Math.sin((y - 66) / 13)
  const bank = (y, side) => channel(y) + side * (19 + (y - 65) * 1.12)
  function turf(x, y, length, depth) {
    block(x, y, length, depth + 2, greens[0])
    for (let j = 0; j < length; j++) {
      const v = noise((x + j) / 6, y / 4)
      block(x + j, y, 1, depth + rand(2), greens[v < 0 ? 2 : 3])
      block(x + j, y - rand(2), 1, 1 + rand(2), greens[4 + Math.round(v + roll())])
    }
  }
  for (const side of [-1, 1]) {
    for (const [top, bottom] of [[66,73], [76,86], [90,105], [110,132]]) {
      for (let y = top; y <= bottom; y++) {
        const depth = (y - 65) / 68
        const near = bank(y, side)
        const step = 3 + depth * 8
        const dy = y - top
        if (dy % Math.round(2 + (top - 65) / 15) !== 0) continue
        for (let i = 0; i < 120; i++) {
          const x = Math.round(480 + side * (i + .5) * step + noise(i / 3, y / 4) * 1.7)
          if (x < 0 || x > w) break
          if (side * (x - near) < 9) continue
          const spread = .56 + (y - 86) / 118
          const dense = top === 76 || (top === 90 && Math.abs(x - 480) < 368 * spread)
            || (top === 110 && Math.abs(x - 480) > 368 * spread)
          const size = 2 + Math.floor(depth * 4) + rand(3)
          const tone = 3 + Math.round(noise(x / 26, y / 11) + roll() * .7)
          if (dense) {
            block(x - 2, y - 3, step + 1, 5, greens[tone + 1])
          } else block(x - 2, y, 5, 1, river[2])
          for (let blade = 0; blade < (dense ? 6 : 3); blade++) {
            const shift = dense ? rand(9) - 4 : 0
            const lean = roll() * 1.2 - .6
            const length = size - rand(3)
            for (let j = 0; j < length; j++) {
              const shade = tone + Number(j > length / 2) + Number(lean > .24)
              dot(x + shift + lean * j, y - j, greens[shade])
            }
          }
        }
      }
      const edge = Math.round(bank(bottom, side))
      turf(side < 0 ? 0 : edge, bottom, side < 0 ? edge : w - edge, 2)
    }
    for (let y = 66; y < 134; y++) {
      const edge = bank(y, side)
      const length = 5 + Math.round((y - 66) * .24)
      const x = Math.round(edge - (side < 0 ? length : 0))
      block(x - side * 3, y, length, 1, river[1])
      block(x, y, length, 1, greens[2])
      for (let k = 0; k < length; k++) {
        const light = noise((x + k) / 4, y / 3) + roll() - .3
        const slope = side < 0 ? k / length : 1 - k / length
        dot(x + k, y, greens[Math.round(4.8 + light - slope ** 4 * 2)])
      }
      if (y > 88 && roll() > .6) dot(x + rand(length), y - 1, pick(blooms))
    }
    for (const x0 of [278, 368]) {
      for (let j = 0; j < 48; j++) {
        const x = 480 + side * x0 * (.56 + j / 118)
        turf(x, 86 + j, 4 + Math.round(j / 6), 1)
      }
    }
  }

  // Along the canal edge the current catches sunlight, with tufts on the banks.
  for (let y = 90; y < 132; y++) {
    for (const side of [-1, 1]) {
      const edge = bank(y, side)
      block(edge - side * 5, y, 2, 1, river[1])
      if (y % 3 === 0) {
        block(edge - side * (9 + rand(6)), y, 3 + rand(5), 1, river[4])
        const x = edge + side * (2 + rand(7))
        for (let j = 0; j < 4; j++) {
          block(x + side * j, y - j, 1, 1 + rand(2), greens[3 + rand(3)])
        }
        if (y > 112) block(x + side * 3, y - 4, 2, 1, pick(blooms))
      }
    }
  }

  // Vermilion footbridge, with two lanterns and broken reflections.
  const vermilion = colors(night ? '3a1d37 8d3442 d55744 ff9251' : '5e2132 a33329 e94b2c ff9653')
  const bx = 505
  for (let i = -51; i <= 51; i++) {
    const y = Math.round(77 + 9 * (i / 51) ** 2)
    const x = bx + i
    block(x, y, 1, 4, timber[0])
    dot(x, y, vermilion[3])
    block(x, y - 7, 1, 2, vermilion[2])
    dot(x, y - 8, vermilion[3])
    if (i % 5 === 0) block(x, y - 6, 1, 6, vermilion[1])
    if (i % 15 === 0) {
      block(x - 1, y - 9, 3, 10, vermilion[2])
      block(x - 1, y - 10, 3, 2, timber[0])
    }
    if (Math.abs(i) === 30) {
      block(x - 1, y + 3, 3, 9, timber[1])
      block(x - 1, y - 16, 2, 9, timber[1])
      lantern(x, y - 15)
      block(x - 3, y - 17, 7, 2, timber[0])
      for (let k = 0; k < 8; k++) block(x - rand(5), y + 12 + 2 * k, 2 + rand(6), 1, lamps[rand(3)])
    }
    if (roll() < .65) block(x, 177 - y + rand(4), 2, 1, mix(river[2], vermilion[1], .48))
  }

  // Granite ballast, hardwood sleepers, fishplates and polished steel.
  turf(0, 132, w, 4)
  for (let y = 137; y < 162; y++) {
    for (let x = 0; x < w; x += 1 + rand(3)) {
      const size = 1 + rand(4)
      const shade = rand(4)
      block(x, y, size + 1, 3, stone[0])
      block(x, y, size, 2, stone[shade])
      if (roll() < .66) block(x, y, size - 1, 1, stone[shade + 1])
    }
  }
  for (let x = 0; x < w; x += 17) {
    block(x, 138, 10, 17, timber[0])
    block(x, 139, 9, 14, timber[2])
    block(x + 6, 142, 2, 11, timber[1])
    block(x + 1, 152, 7, 1, timber[4])
  }
  for (const y of [138, 147]) {
    block(0, y, w, 5, stone[0])
    block(0, y + 1, w, 2, timber[2])
    block(0, y, w, 1, tiles[5])
    for (let x = 0; x < w; x += 17) {
      block(x + 2, y + 3, 5, 2, tiles[1])
      block(x + 3, y + 3, 2, 1, tiles[4])
      if (x % 119 === 0) {
        block(x - 5, y + 1, 16, 3, stone[1])
        for (let k = -3; k < 12; k += 4) dot(x + k, y + 2, stone[4])
      }
      if (roll() > .7) block(x, y, 9 + rand(22), 1, river[6])
    }
  }

  // Moss and pools of sunlight around a worn path for Mochi.
  const earth = colors(night ? '172447 26355a 344773 4c6191 6777a6' : '846345 af7947 d99d60 edc179 ffde98')
  for (let x = 0; x < w; x++) {
    const path = 212 + noise(x / 70, 74) * 7 + noise(x / 19, 8) * 2
    for (let y = 158 + rand(6); y < h; y++) {
      const texture = noise(x / 8, y / 4) + .7 * noise(x / 3, y / 2) + roll() * .76
      const a = noise(x / 49, y / 19) + noise(x / 19, y / 9)
      const t = Math.abs(y - path) + texture * 2 + a * 3
      const light = 3.7 + a + texture - 1.5 * Math.sin((y - 169) / 10) - 2 * clamp((y - 217) / 29)
      if (t < 7 + 7 * Math.cos(x / 59)) {
        dot(x, y, earth[Math.round(4 * clamp(.48 + .2 * (a + texture)))])
      } else dot(x, y, greens[Math.round(7 * clamp(light / 7))])
    }
  }
  for (let i = 0; i < 920; i++) {
    const x = rand(w)
    const y = 159 + rand(48)
    const height = 3 + rand(8)
    const shade = 2 + rand(3)
    const lean = roll() * .8 - .4
    for (let j = 0; j < height; j++) {
      block(x + lean * j, y - j, 1, 1, greens[j > height * .65 ? shade + 1 : shade])
    }
  }

  // Low wooden fencing at the field edges.
  for (const side of [-1, 1]) {
    for (let i = 210; i >= 0; i--) {
      const x = 480 + side * (270 + i)
      const y = 183 + Math.round(3 * Math.sin(i / 40))
      for (const offset of [-16, -6]) {
        block(x, y + offset, 1, 5, timber[0])
        block(x, y + offset, 1, 3, timber[3])
        dot(x, y + offset, timber[5])
      }
      if (i % 42 === 0) {
        block(x - 4, y - 21, 9, 28, timber[0])
        block(x - 3, y - 20, 5, 25, timber[2])
        block(x + 2, y - 20, 2, 25, timber[4])
        block(x - 4, y - 21, 9, 2, timber[5])
        for (const k of [-15, -5]) block(x, y + k, 2, 2, tiles[1])
      }
    }
  }
  // Break up the verge with scattered stones and sunlit grass heads.
  for (let i = 0; i < 105; i++) {
    const x = rand(w)
    const y = 173 + rand(23)
    const size = rand(6) + 2
    if (i % 6 === 0) {
      block(x - 2, y, size + 3, 2, greens[1])
      block(x, y - 2, size, 3, stone[2])
      block(x + 1, y - 3, size - 1, 2, stone[3])
      block(x + size - 2, y - 3, 2, 1, stone[4])
    } else {
      block(x, y - size, 1, size, greens[4])
      block(x, y - size, 3, 1, greens[6])
    }
  }
  for (let i = 0; i < 175; i++) {
    const x = rand(w)
    const y = 216 + rand(67)
    const r = rand(14) + 4
    if (y > 235 || Math.abs(x - 480) > 318) crown(x, y, r, greens, rand(3))
  }
  for (let i = 0; i < 96; i++) {
    const x = rand(w)
    const y = (Math.abs(x - 480) > 300 ? 201 : 240) + rand(31)
    const petal = pick(blooms)
    for (let k = 0; k < 4 + rand(6); k++) {
      const u = x + rand(31) - 15
      const v = y + rand(16) - 8
      const size = 5 + rand(18)
      for (let j = 0; j < size; j++) {
        const sx = u + Math.round(3 * (j / size) ** 2)
        dot(sx, v - j, greens[3])
        if (j % 6 === 1) block(sx - 3, v - j, 3, 2, greens[4])
        if (j % 6 === 4) block(sx + 1, v - j, 3, 1, greens[5])
      }
      block(u + 1, v - size, 5, 2, petal)
      block(u + 2, v - size - 1, 3, 4, petal)
      block(u + 3, v - size, 1, 2, lamps[2])
      dot(u + 2, v - size - 1, river[6])
    }
  }
  save('valley-' + (night ? 'night' : 'day') + (spring ? '-spring' : ''), w, h, pixels)
}

for (const night of [false, true]) {
  for (const spring of [false, true]) valley(night, spring)
}
