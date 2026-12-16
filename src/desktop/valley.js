// Shared by rain, foliage and airborne debris.
export const wind = t => .69 * Math.sin(t * .82) + .31 * Math.sin(t * 2.1)

export function animateValley(layer, tree, grass, { night, spring, rain, paused }) {
  const scene = layer.closest('.scenery')
  const field = scene.querySelector('.fields')
  const train = scene.querySelector('.local-train')
  const cat = scene.querySelector('.rail-cat')
  const peak = scene.querySelector('.summit')
  const lights = [...scene.querySelectorAll('.firefly')]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const ctx = layer.getContext('2d')
  const bark = tree.getContext('2d')
  const debris = []
  let x = -1000, y = -1000, w, h, frame, last = 0, startled = 0, lastTrain = 0
  let dx = 0, dy = 0, lightX, lightY, dirty = false
  const still = () => paused || reduced.matches

  function resize() {
    w = layer.width = Math.ceil(layer.clientWidth / 2)
    h = layer.height = Math.ceil(layer.clientHeight / 2)
    debris.length = 0
    lightX = undefined
  }
  function shed(u, v, count) {
    for (let i = 0; i < count && debris.length < 60; i++) {
      debris.push({ u, v, vx: Math.random() * 44 - 14, vy: -Math.random() * 47, age: 0 })
    }
  }
  function point(e) {
    if (still()) return
    const box = layer.getBoundingClientRect()
    x = (e.clientX - box.left) / 2
    y = (e.clientY - box.top) / 2
    if (e.type === 'pointerdown' && x < w * .43 && y < h * .3 &&
        bark.getImageData(x / w * tree.width, y / h * tree.height, 1, 1).data[3]) {
      shed(x, y, 14)
    }
  }
  function leave() { x = y = -1000 }
  function pixel(u, v, color, width = 1, height = 1) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(u), Math.round(v), width, height)
  }
  function draw(now) {
    if (still()) return
    frame = requestAnimationFrame(draw)
    if (now - last < 40) return
    const dt = Math.min(.08, (now - last) / 1000)
    last = now
    const t = now / 1000
    const gust = wind(t) * (rain ? 2 : 1)
    const engine = train.getBoundingClientRect()
    const front = engine.right / 2
    const passing = front > 0 && front < w && front > lastTrain
    lastTrain = front
    const watching = cat.dataset.mode === 'walk' && passing && Math.abs(engine.right - cat.getBoundingClientRect().left) < 140
    cat.toggleAttribute('data-watching', watching)
    dx += ((x < 0 ? 0 : 1 - 2 * x / w) - dx) * .12
    dy += ((y < 0 ? 0 : 1 - 2 * y / h) - dy) * .12
    peak.style.translate = Math.round(dx * 2) + 'px 0'
    tree.style.translate = Math.round(dx * 5 + gust) + 'px ' + Math.round(dy * 3) + 'px'
    tree.style.rotate = Math.round(gust * 12) / 35 + 'deg'
    grass.style.translate = Math.round(dx * 4) + 'px 0'
    grass.style.transform = 'skewX(' + (Math.round(gust * 20) / 10 + (passing ? 2 : 0)) + 'deg)'
    if (dirty) ctx.clearRect(0, 0, w, h)
    if (passing && Math.random() < .38) shed(front, h * .817, 2)
    if (rain && Math.random() < .16) {
      const u = Math.random() * Math.min(.33 * w, .48 * h)
      const col = bark.getImageData(u / w * tree.width, 0, 1, Math.ceil(tree.height * .3))
      for (let i = col.height - 1; i > 0; i--) {
        if (col.data[i * 4 + 3]) { shed(u, i * h / tree.height, 1); break }
      }
    }
    dirty = debris.length > 0 || (!rain && !night)
    for (let i = debris.length - 1; i >= 0; i--) {
      const leaf = debris[i]
      leaf.age += dt
      leaf.vy = Math.min(rain ? 260 : 36, leaf.vy + dt * (rain ? 500 : 82))
      leaf.v += leaf.vy * dt
      leaf.u += dt * (leaf.vx + gust * 9 + (rain ? -20 : Math.sin(i + t * 4) * 23))
      pixel(leaf.u, leaf.v, rain ? '#abd6f5' : spring ? '#ffaaca' : night ? '#45938a' : '#a6d753', rain ? 1 : 3, rain ? 4 : 2)
      if (leaf.v > h || leaf.age > 11) debris.splice(i, 1)
    }
    if (rain) return
    if (night) {
      if (x === lightX && y === lightY) return
      lightX = x
      lightY = y
      lights.forEach((light, i) => {
        const u = parseFloat(light.style.left) * w / 100
        const v = h - parseFloat(light.style.bottom) * h / 100
        const pull = Math.max(0, 1 - Math.hypot(u - x, v - y) / 148)
        light.style.translate = Math.round((x - u) * pull * 2) + 'px ' + Math.round((y - v) * pull * 2) + 'px'
      })
      return
    }
    const flock = (t * 13 + w * .35) % (w + 130) - 50
    if (Math.hypot(x - flock, y - h * .26) < 56) startled = 1
    startled = Math.max(0, startled - dt * .28)
    for (let i = 0; i < 5; i++) {
      const u = flock - i * (11 + startled * 6)
      const v = h * .26 + Math.sin(i * 2 + t * .55) * 7 - startled * (20 + i * 6)
      const flap = Math.round(Math.sin(t * (startled ? 12 : 6) + i) * 2) || 1
      for (let j = -3; j <= 3; j++) pixel(u + j, v + Math.abs(j) * flap / 3, '#344673')
    }
    for (let i = 0; i < 4; i++) {
      const u = (i + .5) * w / 4 + Math.sin(t + i * 6.8) * 24
      const v = h * .89 + Math.cos(t * 2 + i) * 8 + Math.sin(t * .6 + i) * 12
      const wing = 2 + Math.round(Math.sin(t * 14 + i))
      const color = i % 2 ? '#ffbc54' : '#fff4da'
      pixel(u - wing, v, color, wing, 3)
      pixel(u + 1, v, color, wing, 3)
      pixel(u, v + 1, '#41283c', 1, 3)
    }
  }
  function reset() {
    cancelAnimationFrame(frame)
    ctx.clearRect(0, 0, w, h)
    for (const el of [tree, grass, peak, ...lights]) el.style.translate = ''
    tree.style.rotate = grass.style.transform = ''
    lightX = undefined
    cat.removeAttribute('data-watching')
  }
  function restart() {
    reset()
    if (!still()) frame = requestAnimationFrame(draw)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(layer)
  resize()
  restart()
  reduced.addEventListener('change', restart)
  field.addEventListener('pointermove', point)
  field.addEventListener('pointerdown', point)
  field.addEventListener('pointerleave', leave)
  return () => {
    observer.disconnect()
    reduced.removeEventListener('change', restart)
    field.removeEventListener('pointermove', point)
    field.removeEventListener('pointerdown', point)
    field.removeEventListener('pointerleave', leave)
    reset()
  }
}
