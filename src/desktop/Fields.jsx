import { drawFish } from './PixelIcon'
import { useEffect, useRef } from 'react'

// The foreground spans the lower 48% of the scene, with rails at 77%.
export default function Fields({ paused, night, catchFish }) {
  const canvas = useRef(null)

  useEffect(() => {
    const element = canvas.current
    const ctx = element.getContext('2d')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const ripples = []
    const grass = []
    const catches = []
    let frame
    let lastBrush = 0
    let waterTop
    let grassTop
    let scale = 1

    function resize() {
      scale = Math.max(1, element.clientWidth / 960)
      element.width = Math.max(1, Math.round(element.clientWidth / scale))
      element.height = Math.max(1, Math.round(element.clientHeight / scale))
      waterTop = element.height * .635
      grassTop = element.height * .81
    }

    function draw(now) {
      frame = null
      ctx.clearRect(0, 0, element.width, element.height)
      if (paused || reduced.matches) return
      while (catches.length && now - catches[0].start > 1200) catches.shift()
      for (const fish of catches) {
        const age = (now - fish.start) / 1200
        ctx.save()
        ctx.translate(fish.x + age * 36, fish.y - Math.sin(age * Math.PI) * 58)
        ctx.globalAlpha = 1 - age ** 3
        drawFish(ctx)
        ctx.restore()
      }

      while (ripples.length && now - ripples[0].start > 1200) ripples.shift()
      while (grass.length && now - grass[0].start > 750) grass.shift()
      ctx.strokeStyle = night ? '#b6eaff' : '#ffffff'
      ctx.lineWidth = 1.6
      for (const ring of ripples) {
        const age = (now - ring.start) / 1200
        for (const delay of [0, .16, .32]) {
          if (age <= delay) continue
          const radius = ring.radius * (age - delay)
          ctx.globalAlpha = .95 * (1 - age)
          ctx.beginPath()
          ctx.ellipse(ring.x, ring.y, radius, radius * .22, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      for (const brush of grass) {
        const age = (now - brush.start) / 750
        ctx.globalAlpha = .85 * (1 - age)
        ctx.strokeStyle = night ? '#55b99a' : '#d4ef75'
        const bend = brush.direction * Math.cos(age * 6) * (1 - age)
        for (let i = -3; i <= 3; i++) {
          const x = brush.x + i * 5
          const height = 13 + Math.cos(x) * 6
          ctx.beginPath()
          ctx.moveTo(x, brush.y)
          ctx.quadraticCurveTo(x + bend * 4, brush.y - height * .75, x + bend * 15 + i, brush.y - height)
          ctx.stroke()
        }
      }
      if (catches.length || ripples.length || grass.length) frame = requestAnimationFrame(draw)
    }

    function interact(event) {
      const { left, top } = element.getBoundingClientRect()
      const x = (event.clientX - left) / scale
      const y = (event.clientY - top) / scale
      const start = performance.now()
      if (y >= waterTop && y < element.height * .76 && event.type === 'pointerdown') {
        catchFish()
        if (paused || reduced.matches) return
        catches.push({ x, y, start })
        ripples.push({ x, y, start, radius: Math.min(110, element.width * .12) })
      } else if (!paused && !reduced.matches && y > grassTop && start - lastBrush > 35) {
        lastBrush = start
        grass.push({ x, y, start, direction: Math.sign(event.movementX) || 1 })
      } else return
      if (!frame) frame = requestAnimationFrame(draw)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(element)
    resize()
    function restart() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(draw)
    }
    restart()
    reduced.addEventListener('change', restart)
    element.addEventListener('pointerdown', interact)
    element.addEventListener('pointermove', interact)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      reduced.removeEventListener('change', restart)
      element.removeEventListener('pointerdown', interact)
      element.removeEventListener('pointermove', interact)
    }
  }, [paused, night, catchFish])

  return <canvas className="fields" ref={canvas} aria-hidden="true" />
}
