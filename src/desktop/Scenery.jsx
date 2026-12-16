import { DesktopContext } from './preferences'
import { useContext, useEffect, useRef, useState } from 'react'
import './cat.css'
import MochiSprite from './MochiSprite'
import Landscape from './Landscape'
import Rain from './Rain'
import Train from './Train'
import PixelIcon from './PixelIcon'
import Fields from './Fields'
import { Rainbow, VillageLights } from './Seasons'
import './weather.css'
import { mochiCoat } from './mochi'

const stars = Array.from({ length: 20 }, (_, i) => ({
  left: (i * 37 % 97 + 1) + '%',
  top: (i * 17 % 29 + 2) + '%',
  animationDelay: -i * 1.37 + 's',
  animationDuration: 3 + i % 5 + 's',
}))

const fireflies = Array.from({ length: 8 }, (_, i) => ({
  left: (i * 12.1 + 3) + '%',
  bottom: (i * 7 % 13 + 2) + '%',
  animationDelay: -i * 2.3 + 's',
  animationDuration: 6 + i % 4 + 's',
}))

const reactions = [
  ['hop', '♥'],
  ['wiggle', 'Mrrp!'],
  ['pounce', '✦'],
  ['bounce', 'Meow!'],
  ['roll', '♥ ♥ ♥'],
]

function Cat({ mode, setMode, paused, rain, playing }) {
  const { toy, pet, pets, active, idle, weather, toggleMusic, openMenu } = useContext(DesktopContext)
  const cat = useRef(null)
  const tapTimer = useRef(null)
  const lastTap = useRef(0)
  useEffect(() => () => clearTimeout(tapTimer.current), [])
  const [cycle, setCycle] = useState(0)
  const [perched, setPerched] = useState(false)
  const [chasing, setChasing] = useState(false)
  const [reaction, setReaction] = useState(null)
  const count = useRef(0)
  const wasRaining = useRef(rain)
  useEffect(() => {
    if (wasRaining.current && !rain && !paused && mode === 'walk' && !toy) {
      setReaction({ motion: 'wiggle', message: 'Brr!', id: ++count.current })
    }
    wasRaining.current = rain
  }, [rain, paused, mode, toy])
  const coat = mochiCoat(pets)

  useEffect(() => {
    if (!toy) return
    setPerched(false)
    setChasing(false)
    if (toy.action === 'pet') reactToPet(coat.pets === pets && pets > 0 ? coat.label : null)
    else setReaction({ motion: toy.action === 'ball' ? 'pounce' : 'hop',
      message: toy.action === 'ball' ? 'Catch!' : 'Yum!', id: ++count.current })
  }, [toy])

  useEffect(() => {
    if (mode !== 'walk' || idle || toy || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const repeat = setTimeout(() => setCycle(value => value + 1), 55000)
    function visit() {
      const element = cat.current
      const desktop = element.closest('.desktop')
      if (desktop.querySelector('.scenery[data-paused="true"]') || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const target = desktop.querySelector('.app-window.active:not(.maximized):not([hidden])')
      if (!target || target.offsetTop < element.offsetHeight * 1.8) return
      element.style.setProperty('--ledge-x', target.offsetLeft + target.offsetWidth * .18 + 'px')
      element.style.setProperty('--ledge-y', target.offsetTop - element.offsetHeight + 'px')
      setPerched(true)
    }
    const climb = setTimeout(visit, 18000)
    const down = setTimeout(() => setPerched(false), 24500)
    const chase = setTimeout(() => {
      if (!paused && weather !== 'rain') setChasing(true)
    }, 32000)
    const stop = setTimeout(() => setChasing(false), 37300)
    return () => {
      for (const timer of [climb, down, chase, stop, repeat]) clearTimeout(timer)
      setPerched(false)
      setChasing(false)
    }
  }, [active, mode, toy, idle, weather, cycle, paused])

  useEffect(() => {
    if (!perched) return
    const element = cat.current
    const target = element.closest('.desktop').querySelector('.app-window.active')
    if (!target) return
    function align() {
      if (target.offsetTop < element.offsetHeight * 1.8) {
        setPerched(false)
        return
      }
      element.style.setProperty('--ledge-x', target.offsetLeft + target.offsetWidth * .18 + 'px')
      element.style.setProperty('--ledge-y', target.offsetTop - element.offsetHeight + 'px')
    }
    const observer = new MutationObserver(align)
    observer.observe(target, { attributes: true })
    window.addEventListener('resize', align)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', align)
    }
  }, [perched])

  function reactToPet(newCoat) {
    const [motion, message] = reactions[count.current % reactions.length]
    count.current += 1
    setReaction({ motion: newCoat ? 'evolve' : motion, message: newCoat ? `New coat · ${newCoat}` : message, id: count.current })
  }

  useEffect(() => {
    if (!reaction) return
    const timer = setTimeout(() => setReaction(null), 1350)
    return () => clearTimeout(timer)
  }, [reaction])

  useEffect(() => {
    if (mode !== 'follow') return
    function follow(event) {
      const element = cat.current
      const area = element.parentElement.getBoundingClientRect()
      const x = Math.min(area.width - element.offsetWidth, Math.max(0, event.clientX - area.left - element.offsetWidth - 12))
      const y = Math.min(area.height - element.offsetHeight, Math.max(0, event.clientY - area.top + 10))
      element.style.setProperty('--cat-x', x + 'px')
      element.style.setProperty('--cat-y', y + 'px')
    }
    window.addEventListener('pointermove', follow)
    return () => window.removeEventListener('pointermove', follow)
  }, [mode])

  const label = mode === 'sleep' ? 'Wake cat' : mode === 'follow' ? 'Stop following' : playing ? 'Pause music' : 'Play music'
  return (
    <button ref={cat} className="rail-cat" data-coat={coat.id} data-mode={mode} data-perched={perched} data-chasing={chasing} aria-label={label} title={`Mochi · ${coat.label}. Click to ${playing ? 'pause' : 'play'} music · Double-tap to cuddle · Right-click for menu`}
      onContextMenu={(event) => {
        event.preventDefault()
        event.stopPropagation()
        openMenu?.({ left: event.clientX, top: event.clientY })
      }}
      onClick={() => {
        const now = performance.now()
        if (now - lastTap.current < 280) {
          clearTimeout(tapTimer.current)
          tapTimer.current = null
          lastTap.current = 0
          if (mode !== 'walk') setMode('walk')
          pet('pet')
          return
        }
        lastTap.current = now
        clearTimeout(tapTimer.current)
        tapTimer.current = setTimeout(() => {
          tapTimer.current = null
          lastTap.current = 0
          if (mode !== 'walk') setMode('walk')
          toggleMusic?.()
        }, 260)
      }}>
      {toy?.action === 'ball' && <span className="mochi-ball"><PixelIcon name="ball" /></span>}
      {chasing && <span className="chase-light" />}
      <span className="cat-sprite" key={reaction?.id} data-motion={reaction?.motion} aria-hidden="true">
        <MochiSprite coat={coat.id} crowned={pets >= 10} sleeping={mode === 'sleep'}
          paused={paused} rain={rain} playing={playing} reaction={reaction?.motion} />
      </span>
      {(reaction || mode === 'sleep') && (
        <span className="cat-emote" key={'emote-' + reaction?.id} role="status">
          {mode === 'sleep' ? 'Zzz' : reaction.message}
        </span>
      )}
    </button>
  )
}

const drops = Array.from({ length: 100 }, (_, index) => ({
  left: (index * 43 % 111) + '%',
  '--rest-y': (index * 17.7 % 98) + '%',
  animationDelay: -(index * .371) + 's',
  animationDuration: (.7 + (index % 7) / 12) + 's',
}))

export default function Scenery({ night, paused, mode, setMode, rain, toggleRain, sunset, playing }) {
  const { weather, openApp, catchFish, midnight, december, train, setTrain, unlock, notify } = useContext(DesktopContext)
  const [ufo, setUfo] = useState(false)
  const [wish, setWish] = useState(false)
  const moonTaps = useRef(0)
  const rides = useRef(0)
  useEffect(() => {
    if (!ufo) return
    const timer = setTimeout(() => setUfo(false), 8500)
    return () => clearTimeout(timer)
  }, [ufo])
  useEffect(() => {
    if (!midnight) return
    setUfo(true)
    const timer = setInterval(() => setUfo(true), 90000)
    return () => clearInterval(timer)
  }, [midnight])
  const [constellation, setConstellation] = useState(false)
  const [dusk, setDusk] = useState(false)

  useEffect(() => {
    if (!night) setConstellation(false)
    if (night) setDusk(false)
  }, [night])

  useEffect(() => {
    if (!dusk) return
    const timer = setTimeout(() => {
      setDusk(false)
      sunset()
    }, 2300)
    return () => clearTimeout(timer)
  }, [dusk, sunset])

  return (
    <div className="scenery" data-paused={paused} data-playing={playing} data-rain={rain} data-dusk={dusk}>
      {night && stars.map((style, index) => <i key={index} className="star" style={style} />)}
      <Landscape night={night} weather={weather} paused={paused} />
      <div className="rain-sky" aria-hidden="true" />
      <div className="wet-ground" aria-hidden="true" />
      <Fields paused={paused} night={night} catchFish={catchFish} />
      {weather !== 'blossom' && <Rainbow rain={rain} />}
      <VillageLights festive={december} night={night} />
      {weather === 'blossom' && <div className="petals" aria-hidden="true">
        {drops.slice(0, 33).map((style, i) => <i key={i} style={{ ...style, animationDuration: (8 + i % 8) + 's' }} />)}
      </div>}
      {!night && <button className="sky-button sun" title="Watch sunset" aria-label="Watch sunset"
        onClick={() => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? sunset() : setDusk(true)}>
        <PixelIcon name="daylight" />
      </button>}
      {night && <>
        <button className="sky-button moon" aria-label="Constellation" title="Constellation"
          aria-pressed={constellation} onClick={() => {
            setConstellation(!constellation)
            if (++moonTaps.current % 5 === 0) setUfo(true)
          }}>
          <PixelIcon name="crescent" />
        </button>
        {constellation && <div className="constellation" aria-hidden="true">
          <i /><i /><i /><i /><i /><i />
        </div>}
        <button className="meteor" aria-label="Make a wish" onClick={() => setWish(true)}><PixelIcon name="star" /></button>
        {fireflies.map((style, index) => <i key={index} className="firefly" style={style} />)}
      </>}
      <button className="cloud" aria-label="Toggle rain" aria-pressed={rain} title="Toggle rain" onClick={toggleRain} />
      <button className="cloud distant" aria-label="Toggle rain" aria-pressed={rain} title="Toggle rain" onClick={toggleRain} />
      {ufo && <div className="ufo" aria-hidden="true" />}
      {wish && <form className="wish" onSubmit={event => {
        event.preventDefault()
        setWish(false)
        notify('Wish sent to the stars ✦')
      }}>
        <input autoFocus required maxLength={100} aria-label="Your wish" placeholder="Make a wish…" />
        <button className="bevel">Send ✦</button>
        <button type="button" className="bevel" onClick={() => setWish(false)}>Cancel</button>
      </form>}
      <Train night={night} sakura={train || weather === 'blossom'} board={() => {
        if (++rides.current === 3) {
          setTrain(true)
          unlock('Sakura Line')
        }
        openApp('gallery')
      }} />
      <Rain rain={rain} paused={paused} night={night} />
      <Cat mode={mode} setMode={setMode} paused={paused} rain={rain} playing={playing} />
    </div>
  )
}
