import { wind } from './valley'
import { useEffect, useRef } from 'react'

// Keep the impacts on the rice fields and track as the wallpaper crops.
function shower(width, height) {
  const rail = height * .77
  const water = height * .635
  const count = Math.min(840, Math.max(140, width * height / 2700))
  const drops = Array.from({ length: count }, () => {
    const depth = Math.random() ** 1.5
    const floor = depth < .42 ? water + Math.random() * (rail - water) * .8
      : depth < .53 ? rail + Math.random() * height * .024
      : height * (.82 + Math.random() * .38)
    const speed = (420 + 780 * depth) * (.84 + Math.random() * .32)
    return {
      x: Math.random() * width, y: Math.random() * floor, floor, depth, speed,
      length: speed * (.012 + Math.random() * .012), threshold: Math.random(),
    }
  })
  return { drops, impacts: [], rail }
}

function drawRain(ctx, storm, time, dt, strength, night) {
  const { width, height } = ctx.canvas
  const { drops, impacts, rail } = storm
  const gust = .13 + .123 * wind(time)
  const density = strength * (.84 + .11 * Math.sin(time * 1.12) + .05 * Math.cos(time * 2))
  ctx.clearRect(0, 0, width, height)
  // Shallow pools gather along the path and drain as the rain clears.
  for (const [x, y, span] of [[.24, .887, .056], [.68, .91, .075], [.78, .867, .032]]) {
    const radius = Math.round(width * span * strength)
    ctx.globalAlpha = .7 * strength
    ctx.fillStyle = night ? '#284661' : '#63869a'
    for (let row = -3; row <= 3; row++) {
      const edge = Math.round(radius * (1 - row * row * .076))
      ctx.fillRect(Math.round(x * width) - edge + row * 2, Math.round(height * y) + row * 2, edge * 2, 2)
    }
    ctx.fillStyle = night ? '#83aec9' : '#caecf2'
    ctx.fillRect(x * width - radius * .7, height * y, radius * .58, 1)
    ctx.fillRect(x * width + radius * .18, height * y + 3, radius * .32, 2)
    const cycle = (time * 1.58 + x * 7) % 1
    ctx.globalAlpha *= 1 - cycle
    ctx.beginPath()
    ctx.ellipse(x * width, y * height, radius * cycle * .38, cycle * 5, 0, 0, Math.PI * 2)
    ctx.strokeStyle = ctx.fillStyle
    ctx.stroke()
  }
  ctx.strokeStyle = night ? '#afdfff' : '#effaff'
  ctx.fillStyle = night ? '#caeaff' : '#ffffff'
  for (const drop of drops) {
    const { speed, length, depth, floor } = drop
    const slope = gust * (1.32 - depth * .55)
    const step = speed * dt
    const visible = Math.min(1, (density - drop.threshold) * 12)
    drop.y += step
    drop.x -= step * slope
    if (drop.x < -length) drop.x += width + length
    if (drop.y >= floor) {
      if (visible > 0 && floor < height && Math.random() < .23) {
        impacts.push({ x: drop.x + (drop.y - floor) * slope, y: floor, age: 0,
          size: 4 + Math.random() * 10, water: floor < rail })
      }
      drop.y -= floor + length
      drop.x = Math.random() * width
    }
    if (visible <= 0) continue
    ctx.globalAlpha = visible * (.19 + depth * .44)
    ctx.lineWidth = .65 + depth * .85
    ctx.beginPath()
    ctx.moveTo(drop.x + length * slope, drop.y - length)
    ctx.lineTo(drop.x, drop.y)
    ctx.stroke()
  }

  ctx.lineWidth = 1
  for (let i = impacts.length - 1; i >= 0; i--) {
    const hit = impacts[i]
    hit.age += dt / (hit.water ? .58 : .19)
    if (hit.age >= 1) {
      impacts.splice(i, 1)
      continue
    }
    ctx.globalAlpha = .7 * (1 - hit.age)
    const radius = hit.age * hit.size
    if (hit.water) {
      ctx.beginPath()
      ctx.ellipse(hit.x, hit.y, radius, radius * .2, 0, 0, 2 * Math.PI)
      ctx.stroke()
    }
    if (!hit.water || hit.age < .25) {
      const rise = Math.sin(hit.age * Math.PI) * hit.size * .42
      ctx.fillRect(hit.x - radius * .52, hit.y - rise, 2, 1.5)
      ctx.fillRect(hit.x + radius * .36, hit.y - rise * .72, 1.5, 1.5)
    }
  }
}

export default function Rain({ rain, paused, night }) {
  const canvas = useRef(null)
  const intensity = useRef(0)
  useEffect(() => {
    if (!rain && intensity.current === 0) return
    const layer = canvas.current
    const ctx = layer.getContext('2d')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let storm
    let frame
    let last
    // Cap the canvas workload independently of high-refresh gaming displays.
    const interval = matchMedia('(pointer: coarse)').matches ? 1000 / 30 : 1000 / 48

    function draw(now) {
      if (document.hidden) return
      const still = paused || reduced.matches
      if (!still && now !== last && now - last < interval - 1) {
        frame = requestAnimationFrame(draw)
        return
      }
      const dt = still ? 0 : Math.min(.06, (now - last) / 1000)
      last = now
      intensity.current = still ? Number(rain)
        : Math.min(1, Math.max(0, intensity.current + dt / (rain ? 3 : -1.6)))
      drawRain(ctx, storm, now / 1000, dt, intensity.current, night)
      if (!still && (rain || intensity.current > 0 || storm.impacts.length)) {
        frame = requestAnimationFrame(draw)
      } else if (!rain) {
        ctx.clearRect(0, 0, layer.width, layer.height)
      }
    }
    function restart() {
      cancelAnimationFrame(frame)
      if (!storm) return
      last = performance.now()
      draw(last)
    }
    const resize = new ResizeObserver(() => {
      layer.width = layer.clientWidth
      layer.height = layer.clientHeight
      storm = shower(layer.width, layer.height)
      restart()
    })
    resize.observe(layer)
    document.addEventListener('visibilitychange', restart)
    reduced.addEventListener('change', restart)
    return () => {
      resize.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', restart)
      reduced.removeEventListener('change', restart)
    }
  }, [rain, paused, night])

  return <canvas className="rainfall" ref={canvas} aria-hidden="true" />
}
