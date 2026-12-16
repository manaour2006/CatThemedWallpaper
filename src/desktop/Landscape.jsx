import { useLayoutEffect, useRef } from 'react'
import { animateValley } from './valley'
import './landscape.css'

// Shadow, midtone, sunlit leaves, rim light, bark and flowers.
const palettes = {
  clear: ['#10393b','#126044','#21824a','#63ac45','#acd955','#e2f680','#442d38','#966344','#fff3af','#ffac59'],
  rain: ['#102e39','#154251','#1d5e5f','#327972','#61a28a','#a1cec0','#192838','#40536a','#b4d5ff','#818de4'],
  blossom: ['#6b365c','#9b4571','#d2628c','#f992ae','#ffbad0','#fff2ea','#43233f','#89506b','#ffe3ef','#ff86ab'],
  night: ['#0b1430','#102044','#122f50','#165266','#26737a','#559b9d','#0b1027','#313254','#abcaff','#968dff'],
  nightRain: ['#09102b','#101935','#152747','#16395a','#285576','#51799a','#0b1026','#283353','#94bcea','#8292d1'],
  nightBlossom: ['#211436','#42224f','#673164','#924d88','#cf719e','#efa8d3','#150f2a','#4c3053','#fda9cc','#cf75ac'],
}

function paint(canvas, palette, tree) {
  const ctx = canvas.getContext('2d')
  const scale = Math.max(2, canvas.clientHeight / 360)
  const w = canvas.width = Math.round(canvas.clientWidth / scale)
  const h = canvas.height = Math.round(canvas.clientHeight / scale)
  // Repeat the same branch silhouettes across weather and lighting changes.
  let seed = 2481
  const random = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  function block(x, y, width, height, shade) {
    ctx.fillStyle = palette[shade]
    ctx.fillRect(Math.round(x), Math.round(y), width, height)
  }

  function branch(x, y, endX, endY, size) {
    const steps = Math.ceil(Math.hypot(endX - x, endY - y))
    for (let i = 0; i < steps; i++) {
      const t = i / steps
      const thickness = Math.max(1, Math.ceil(size * (1 - t)))
      const px = x + (endX - x) * t
      const py = y + (endY - y) * t + Math.sin(t * 5) * size * .5
      block(px, py, thickness, thickness, 6)
      if (thickness > 2) {
        block(px, py, 1, 1, 7)
        if (thickness > 5 && i % 14 < 8) block(px, py + Math.floor(thickness * .4), 1, 1, 7)
      }
    }
  }

  function foliage(cx, cy, radius) {
    // Lay down overlapping boughs from the shaded underside up to the tips.
    for (let i = 0; i < 52; i++) {
      const t = 1 - i / 26
      const x = cx + (random() * 2 - 1) * radius * Math.sqrt(1 - t * t)
      const y = cy + t * radius * .6
      const size = Math.ceil(radius * (.12 + random() * .28))
      const light = Math.min(4, Math.max(1, Math.round(2 - t * 1.6 + random())))
      block(x - size, y, size * 2, Math.ceil(size * .7), light - 1)
      block(x - size + 1, y - 1, size * 2 - 1, 2, light)
      for (let j = 0; j < 8; j++) {
        const lx = x + (random() - .5) * size * 2.6
        const ly = y + (random() - .5) * size
        block(lx, ly, 2, 1, ly < y ? light + 1 : light)
        block(lx + 1, ly - 1, 1, 1, light)
      }
    }
  }

  if (tree) {
    drawTree(w, h, branch, foliage)
    return
  }

  // Tall grasses frame the sides, leaving the walking path clear for Mochi.
  for (let i = 0; i < w * 1.4; i++) {
    const x = random() * w
    const height = h * (.014 + Math.abs(x / w - .5) ** 4 * .97) * (.3 + random())
    const lean = random() * 16 - 8
    const shade = Math.floor(random() * 3)
    for (let j = 0; j < height; j++) {
      const t = j / height
      block(x + lean * t * t, h - j, t < .55 ? 2 : 1, 1, t < .75 ? shade : shade + 1)
    }
    if (random() < .065 && height > 4) {
      block(x + lean - 1, h - height, 3, 1, 8)
      block(x + lean, h - height - 1, 1, 3, 9)
    }
  }
}

// A single bough rises from the left, with open gaps between leaf clusters.
function drawTree(w, h, branch, foliage) {
  const x = Math.min(w * .38, h * .55)
  const y = Math.min(h * .255, w * .22)
  const size = Math.max(3, y * .16)
  branch(-8, y, x * .54, y * .28, size)
  branch(x * .22, y * .71, x * .92, y * .07, size * .53)
  branch(x * .12, y * .88, x * .25, -4, size * .62)
  branch(x * .42, y * .53, x * .72, y * .57, size * .34)
  branch(x * .58, y * .39, x * .66, -2, size * .32)
  branch(x * .74, y * .23, x * .84, y * .36, size * .19)
  for (const [u, v, r] of [
    [.02,.48,.33], [.12,.19,.26], [.24,.23,.17], [.29,.04,.28],
    [.47,.12,.23], [.59,.02,.18], [.71,.05,.21], [.86,.04,.16],
    [.94,.08,.10], [.83,.35,.09], [.69,.55,.13], [.61,.50,.11],
    [.01,.77,.15], [.17,.61,.10], [.37,.37,.09],
  ]) foliage(u * x, v * y, r * y)
}

export default function Landscape({ night, weather, paused }) {
  const tree = useRef(null)
  const life = useRef(null)
  const base = useRef(null)
  const season = (night ? 'night' : 'day') + (weather === 'blossom' ? '-spring' : '')
  const range = '/images/range-' + season
  const spring = weather === 'blossom'
  const rain = weather === 'rain'
  useLayoutEffect(() => {
    const dayPalette = spring ? palettes.blossom : rain ? palettes.rain : palettes.clear
    const nightPalette = spring ? palettes.nightBlossom : rain ? palettes.nightRain : palettes.night
    function redraw() {
      const palette = night ? nightPalette : dayPalette
      paint(base.current, palette)
      paint(tree.current, palette, true)
    }
    const observer = new ResizeObserver(redraw)
    observer.observe(base.current)
    return () => observer.disconnect()
  }, [night, spring, rain])

  useLayoutEffect(() => animateValley(life.current, tree.current, base.current, { night, spring, rain, paused }),
    [night, spring, rain, paused])

  return (
    <div className="landscape" aria-hidden="true">
      <div className="valley-light" />
      <div className="summit">
        <picture>
          <source media="(max-aspect-ratio: 11/10)" srcSet={range + '-narrow.png'} />
          <img src={range + '.png'} alt="" fetchPriority="high" />
        </picture>
        <div className="waterfall" />
        <div className="shrine" />
      </div>
      <img className="valley-floor" src={'/images/valley-' + season + '.png'} alt="" fetchPriority="high" />
      <div className="water-light" />
      <div className="valley-mist" />
      <div className="cloud-shadow" />
      <canvas ref={tree} className="bough" />
      <canvas ref={base} className="meadow" />
      <canvas ref={life} />
    </div>
  )
}
