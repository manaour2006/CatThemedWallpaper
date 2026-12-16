// Run node scripts/train.mjs to redraw the railway sprites at native pixel scale.
import { colors, rgb, save, surface } from './pixels.mjs'

function express(night, sakura) {
  const { block, pixels, roll } = surface(280, 42)
  const ink = rgb('171329')
  const metal = colors(night ? '1c1830 302b4c 46517b 7581ae b6c3e0' : '241e36 413851 68627b a49fb0 eae2d7')
  const brass = colors(night ? '73313d d57638 ffb452 ffe59b' : '7b3933 cf7932 ffbd50 fff0a9')
  const body = colors(sakura
    ? night ? '421c43 833b66 b85482 e77ba6 ffb6c9' : '702548 a83962 e36089 ff99ae ffd8dc'
    : night ? '0e1b35 143859 12636e 339198 77cbb6' : '102736 114651 14776e 38a18c 8ce6ba')
  const enamel = colors(night ? '6e263b b73545 ec6446' : '792331 c93431 f76b3c')
  const glass = colors(night ? 'ac4629 f28631 ffd35e fff4bc' : '215278 4788ac 88d2e0 dbfff1')
  const ivory = colors(night ? '85544b c48760 ffe3aa' : 'b87846 ffe1a2 fff9d4')
  const dot = (x, y, c) => block(x, y, 1, 1, c)
  function disc(x, y, r, color) {
    for (let v = -r; v <= r; v++) {
      const dx = Math.round(Math.sqrt((r + .25) ** 2 - v * v))
      block(x - dx, y + v, dx * 2 + 1, 1, color)
    }
  }
  function wheel(x, r) {
    const y = 41 - r
    disc(x, y, r, ink)
    disc(x, y, r - 1, metal[2])
    disc(x, y, r - 2, metal[0])
    if (r > 4) {
      for (let i = -3; i <= 3; i++) {
        dot(x + i, y, enamel[1])
        dot(x, y + i, enamel[1])
        dot(x + i, y + i, enamel[0])
        dot(x + i, y - i, enamel[0])
      }
      block(x - 1, y - r + 1, 3, 1, metal[4])
    }
    disc(x, y, 1, brass[1])
    dot(x, y, brass[3])
  }
  function badge(x, y) {
    if (sakura) {
      for (const [dx,dy] of [[0,-2],[2,0],[1,2],[-1,2],[-2,0]]) block(x + dx, y + dy, 2, 2, ivory[2])
      block(x, y, 2, 2, brass[2])
    } else {
      for (let j = -3; j <= 3; j++) {
        dot(x + j, y - 3 + Math.abs(j), brass[2])
        dot(x + j, y + 3 - Math.abs(j), brass[2])
      }
      dot(x, y, brass[3])
    }
  }
  function pane(x, y, w, h, passenger) {
    block(x, y, w, h, ink)
    block(x + 1, y + 1, w - 2, h - 2, glass[1])
    block(x + 1, y + 2, w - 2, h - 4, glass[2])
    block(x + 1, y + h - 3, w - 2, 2, glass[0])
    block(x + 2, y + 1, w - 4, 1, glass[3])
    if (passenger) {
      const coat = night ? rgb('5e3039') : metal[1]
      const u = x + Math.floor(w / 2)
      block(u - 1, y + h - 5, 3, 3, coat)
      block(u - 2, y + h - 2, 5, 1, coat)
    } else {
      for (let i = 0; i < 3; i++) dot(x + i + 1, y + 4 - i, glass[3])
    }
  }
  function canopy(x, y, w) {
    block(x, y + 3, w, 3, ink)
    block(x + 2, y + 1, w - 4, 4, metal[1])
    block(x + 5, y, w - 10, 3, ink)
    block(x + 4, y + 1, w - 8, 2, metal[2])
    block(x + 6, y + 1, w - 12, 1, metal[3])
    for (let i = 9; i < w - 5; i += 9) block(x + i, y + 1, 1, 4, metal[1])
    block(x + 1, y + 4, w - 2, 1, brass[2])
  }
  block(0, 31, 277, 4, ink)
  for (const x of [1, 88]) {
    block(x + 5, 31, 76, 6, ink)
    block(x + 27, 35, 30, 3, metal[1])
    for (const i of [10,20,64,74]) wheel(x + i, 4)
    for (const i of [7,61]) {
      block(x + i, 35, 17, 2, metal[2])
      block(x + i + 4, 36, 9, 1, metal[3])
    }
    block(x + 1, 12, 83, 22, ink)
    block(x + 2, 13, 81, 19, body[2])
    block(x + 2, 13, 81, 11, ivory[1])
    block(x + 2, 13, 81, 1, ivory[2])
    block(x + 2, 24, 81, 1, brass[2])
    block(x + 2, 30, 81, 2, body[1])
    block(x + 2, 31, 81, 1, brass[1])
    for (let i = 0; i < 7; i++) {
      const u = x + 12 + i * 9
      pane(u, 15, 7, 8, roll() > .58)
      block(u, 25, 7, 5, body[1])
      block(u + 1, 26, 6, 4, body[2])
      block(u, 30, 7, 1, body[3])
      if (i === 3) badge(u + 3, 27)
    }
    for (const i of [3,74]) {
      block(x + i, 13, 8, 19, body[0])
      block(x + i + 1, 13, 6, 18, body[3])
      pane(x + i + 1, 15, 6, 8, false)
      block(x + i + 2, 25, 4, 5, body[1])
      dot(x + i + 6, 24, brass[3])
      block(x + i, 33, 8, 1, metal[3])
    }
    for (const i of [13,36,59]) {
      block(x + i, 5, 11, 4, ink)
      block(x + i, 5, 11, 1, metal[3])
      block(x + i + 2, 6, 6, 1, metal[1])
    }
    canopy(x, 8, 85)
  }
  // Coal tender and cab.
  for (const x of [182,195,266]) wheel(x, 4)
  for (let i = 0; i < 40; i++) {
    const x = Math.floor(roll() * 21)
    const y = 17 + Math.floor(roll() * 4 + Math.abs(x - 10) * .3)
    block(176 + x, y, 4, 5, ink)
    block(177 + x, y, 2, 1, metal[i % 3])
  }
  block(174, 22, 29, 13, ink)
  block(175, 23, 27, 9, body[1])
  block(176, 24, 25, 7, brass[1])
  block(177, 25, 23, 5, body[2])
  badge(188, 27)
  block(205, 8, 26, 26, ink)
  block(206, 10, 24, 20, body[2])
  block(206, 11, 24, 1, body[4])
  pane(208, 13, 9, 10, true)
  pane(219, 13, 9, 10, false)
  block(206, 24, 23, 1, brass[2])
  block(212, 25, 11, 5, body[0])
  badge(217, 27)
  canopy(202, 5, 32)

  // Fluted brass chimney, two steam domes, cylindrical boiler and cowcatcher.
  for (const x of [238,250]) {
    block(x - 4, 12, 9, 7, ink)
    block(x - 2, 10, 5, 2, ink)
    block(x - 3, 12, 7, 5, body[2])
    block(x + 1, 12, 2, 4, brass[2])
    block(x - 4, 15, 9, 1, brass[1])
  }
  block(259, 4, 8, 16, ink)
  block(260, 7, 5, 10, metal[1])
  block(263, 6, 2, 11, metal[3])
  block(257, 3, 12, 5, ink)
  block(256, 2, 14, 3, ink)
  block(257, 3, 12, 1, brass[2])
  block(258, 6, 10, 1, brass[1])
  block(258, 13, 10, 2, brass[2])
  block(229, 17, 43, 15, ink)
  block(230, 18, 40, 12, body[0])
  block(230, 19, 31, 8, body[1])
  block(230, 19, 31, 5, body[3])
  block(230, 20, 31, 1, body[4])
  for (const i of [232,244,256,261,268]) {
    block(i, 18, 3, 12, ink)
    block(i, 18, 2, 10, brass[1])
    block(i, 19, 2, 3, brass[3])
  }
  block(207, 30, 69, 3, enamel[0])
  block(207, 30, 69, 1, enamel[2])
  block(231, 26, 32, 1, brass[2])
  block(259, 28, 11, 2, metal[3])
  block(268, 18, 6, 8, ink)
  block(270, 19, 5, 5, brass[2])
  block(272, 20, 3, 3, ivory[2])
  for (let i = 0; i < 8; i++) {
    block(270 + i, 32 + i, 3, 2, ink)
    block(270 + i, 32 + i, 2, 1, enamel[2])
  }
  for (const x of [216,232,248]) wheel(x, 7)
  save('express-' + (night ? 'night' : 'day') + (sakura ? '-spring' : ''), 280, 42, pixels)
}

for (const night of [false,true]) {
  for (const sakura of [false,true]) express(night, sakura)
}
