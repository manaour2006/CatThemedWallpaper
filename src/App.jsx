import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import WeatherControls from './desktop/WeatherControls'
import PixelIcon from './desktop/PixelIcon'
import Scenery from './desktop/Scenery'
import { mochiCoat, nextMochiCoat } from './desktop/mochi'
import { DesktopContext, useSecrets, useStored } from './desktop/preferences'
import './desktop/desktop.css'
import './desktop/scenery.css'
import './desktop/world.css'
import './wallpaper.css'

function useClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(timer)
  }, [])

  return now
}

function Clock({ now }) {
  return (
    <div className="system-tray" title={now.toLocaleDateString([], { dateStyle: 'full' })}>
      <span className="tray-light" aria-hidden="true" />
      <time dateTime={now.toISOString()}>
        {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
      </time>
    </div>
  )
}

export default function App() {
  const now = useClock()
  const scheduledNight = now.getHours() < 6 || now.getHours() >= 18
  const [theme, setTheme] = useStored('theme', 'auto')
  const sunset = useCallback(() => setTheme('night'), [setTheme])
  const night = theme === 'auto' ? scheduledNight : theme !== 'day'
  const [scale, setScale] = useStored('scale', 100)
  const [train, setTrain] = useStored('train', false)
  const [fish, setFish] = useStored('fish', 2)
  const [pets, setPets] = useStored('pets', 0)
  const [toy, setToy] = useState(null)

  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--scale', scale / 100)
  }, [scale])

  const [paused, setPaused] = useStored('paused', false)
  const [storedWeather, setWeather] = useStored('weather', 'clear')
  const weather = ['clear', 'rain', 'blossom'].includes(storedWeather) ? storedWeather : 'clear'
  useEffect(() => {
    if (storedWeather !== weather) setWeather(weather)
  }, [storedWeather, weather, setWeather])

  const rain = weather === 'rain'
  const [rainSound, setRainSound] = useState(false)
  const rainAudio = useRef(null)

  function toggleRain() {
    setWeather(rain ? 'clear' : 'rain')
  }

  useEffect(() => {
    if (!rain && rainAudio.current) rainAudio.current.pause()
  }, [rain])

  async function toggleRainSound() {
    const audio = rainAudio.current
    if (!audio) return
    if (!audio.paused) return audio.pause()
    audio.volume = 0.45
    try {
      await audio.play()
    } catch {
      setRainSound(false)
    }
  }

  const [catMode, setCatMode] = useState('walk')
  const [zen, setZen] = useStored('zen', false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [context, setContext] = useState(null)
  const actions = useRef(null)
  const stage = useRef(null)
  const startButton = useRef(null)

  useLayoutEffect(() => {
    if (!context || !actions.current || !stage.current) return
    const menu = actions.current
    function positionMenu() {
      const bounds = stage.current.getBoundingClientRect()
      menu.style.left =
        Math.max(bounds.left + 5, Math.min(context.left, bounds.right - menu.offsetWidth - 8)) + 'px'
      menu.style.top =
        Math.max(bounds.top + 4, Math.min(context.top, bounds.bottom - menu.offsetHeight - 8)) + 'px'
    }
    positionMenu()
    window.addEventListener('resize', positionMenu)
    return () => window.removeEventListener('resize', positionMenu)
  }, [context])

  const { unlocks, unlock, notify, message } = useSecrets(night, false, now.getHours(), setTheme)

  const catchFish = useCallback(() => {
    setFish((value) => value + 1)
    notify('Caught a fish for Mochi!')
  }, [notify, setFish])

  const pet = useCallback(
    (action) => {
      if (action === 'feed') {
        if (!fish) return notify('Tap the rice fields to catch a fish.')
        setFish((value) => value - 1)
      }
      if (action === 'pet') {
        setPets((value) => {
          const next = value + 1
          if (value === 9) unlock('Cat Whisperer')
          return next
        })
      }
      setCatMode('walk')
      setToy({ action })
    },
    [fish, notify, setFish, setPets, unlock],
  )

  useEffect(() => {
    if (!toy) return
    const timer = setTimeout(() => setToy(null), 2100)
    return () => clearTimeout(timer)
  }, [toy])

  const openApp = useCallback(
    (id) => {
      if (id === 'gallery') {
        notify('All aboard the Valley Express!')
      }
    },
    [notify],
  )

  const toggleLabel = night ? 'Switch to day' : 'Switch to night'
  const coat = mochiCoat(pets)
  const nextCoat = nextMochiCoat(pets)

  const desktop = {
    theme,
    setTheme,
    weather,
    setWeather,
    paused,
    setPaused,
    scale,
    setScale,
    unlocks,
    unlock,
    notify,
    train,
    setTrain,
    pet,
    toy,
    fish,
    pets,
    setCatMode,
    rainSound,
    toggleRainSound,
    catchFish,
    openApp,
    active: null,
    idle: zen,
    midnight: now.getHours() === 0,
    december: now.getMonth() === 11,
  }

  return (
    <DesktopContext.Provider value={desktop}>
      <main
        data-weather={weather}
        data-theme={theme}
        data-idle={zen}
        data-toy={toy?.action}
        className={night ? 'desktop night wallpaper-app' : 'desktop wallpaper-app'}
        aria-label="Mochi Valley interactive wallpaper"
        onPointerDown={(event) => {
          if (!event.target.closest('.desktop-actions')) setContext(null)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setContext(null)
            if (zen) setZen(false)
            if (menuOpen) {
              setMenuOpen(false)
              startButton.current?.focus()
            }
          }
        }}
      >
        <div
          className="desktop-stage"
          ref={stage}
          onPointerDown={() => setMenuOpen(false)}
          onContextMenu={(event) => {
            if (event.target.closest('.desktop-actions')) return
            event.preventDefault()
            setMenuOpen(false)
            setContext({ left: event.clientX, top: event.clientY })
          }}
        >
          {context && (
            <nav
              ref={actions}
              className="desktop-actions"
              aria-label="Wallpaper actions"
              style={context}
              onClick={(event) => {
                if (event.target.closest('button')) setContext(null)
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setContext(null)
              }}
            >
              <button autoFocus onClick={() => setTheme(night ? 'day' : 'night')}>
                <PixelIcon name={night ? 'sun' : 'moon'} />
                {toggleLabel}
              </button>
              <WeatherControls />
              <button onClick={() => pet('feed')}>
                <PixelIcon name="fish" />
                Feed Mochi ({fish})
              </button>
              <button onClick={() => pet('ball')}>
                <PixelIcon name="ball" />
                Throw ball
              </button>
              <button onClick={() => pet('pet')}>
                <PixelIcon name="heart" />
                Pet Mochi
              </button>
              <button onClick={() => setCatMode(catMode === 'sleep' ? 'walk' : 'sleep')}>
                <PixelIcon name="moon" />
                {catMode === 'sleep' ? 'Wake Mochi' : 'Let Mochi nap'}
              </button>
              <button onClick={() => setCatMode(catMode === 'follow' ? 'walk' : 'follow')}>
                <PixelIcon name="star" />
                {catMode === 'follow' ? 'Stop following' : 'Mochi follows pointer'}
              </button>
              <button onClick={() => setPaused(!paused)}>
                <PixelIcon name={paused ? 'play' : 'pause'} />
                {paused ? 'Resume' : 'Pause'} scenery
              </button>
              <button onClick={() => setZen(!zen)}>
                <PixelIcon name="gear" />
                {zen ? 'Show taskbar' : 'Wallpaper mode (hide bar)'}
              </button>
              <button onClick={() => window.location.reload()}>
                <PixelIcon name="reset" />
                Refresh
              </button>
            </nav>
          )}

          <Scenery
            night={night}
            paused={paused}
            mode={catMode}
            setMode={setCatMode}
            rain={rain}
            toggleRain={toggleRain}
            sunset={sunset}
            playing={false}
          />
        </div>

        <footer className="taskbar" aria-label="Wallpaper controls">
          <button
            className="bevel start-button"
            aria-label="Mochi menu"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="mochi-menu"
            ref={startButton}
          >
            <PixelIcon name="heart" />
            <span>Mochi</span>
          </button>

          {menuOpen && (
            <section id="mochi-menu" className="start-menu mochi-drawer" aria-label="Wallpaper settings">
              <div className="start-heading">
                Mochi <strong>Valley</strong>
              </div>
              <div className="mochi-panel">
                <div className="mochi-status">
                  <strong>
                    Mochi · {coat.label}
                  </strong>
                  <span>
                    {fish} fish · {pets} pets
                    {nextCoat ? ` · Next coat at ${nextCoat.pets} pets` : ' · Crowned'}
                  </span>
                </div>

                <label className="panel-row">
                  <span>Sky theme</span>
                  <select value={theme} onChange={(event) => setTheme(event.target.value)}>
                    <option value="auto">Automatic · 6 AM / 6 PM</option>
                    <option value="day">Summer morning</option>
                    <option value="night">Midnight</option>
                    {unlocks.includes('Aurora Express') && <option value="aurora">Aurora Express</option>}
                  </select>
                </label>

                <label className="panel-row">
                  <span>Scale</span>
                  <select value={scale} onChange={(event) => setScale(Number(event.target.value))}>
                    {[85, 100, 115, 125, 150].map((n) => (
                      <option key={n} value={n}>
                        {n}%
                      </option>
                    ))}
                  </select>
                </label>

                <WeatherControls />

                {rain && (
                  <label className="panel-check">
                    <input type="checkbox" checked={rainSound} onChange={toggleRainSound} />
                    <span>Rain sounds</span>
                  </label>
                )}

                {unlocks.includes('Sakura Line') && (
                  <label className="panel-check">
                    <input type="checkbox" checked={train} onChange={() => setTrain(!train)} />
                    <span>Sakura train</span>
                  </label>
                )}

                <div className="panel-actions">
                  <button type="button" className="bevel" onClick={() => setCatMode('walk')}>
                    Walk
                  </button>
                  <button type="button" className="bevel" onClick={() => setCatMode('sleep')}>
                    Nap
                  </button>
                  <button
                    type="button"
                    className="bevel"
                    onClick={() => setCatMode(catMode === 'follow' ? 'walk' : 'follow')}
                  >
                    {catMode === 'follow' ? 'Unfollow' : 'Follow'}
                  </button>
                </div>

                <small className="panel-tip">
                  Tap rice fields to catch fish, houses to toggle lights, or the moon 5× at night.
                </small>
              </div>
            </section>
          )}

          <div className="task-buttons wallpaper-actions">
            <button
              className="bevel quick-button"
              type="button"
              onClick={() => pet('feed')}
              title="Feed Mochi a fish"
            >
              <PixelIcon name="fish" />
              <span>Feed ({fish})</span>
            </button>
            <button
              className="bevel quick-button"
              type="button"
              onClick={() => pet('ball')}
              title="Throw a ball for Mochi"
            >
              <PixelIcon name="ball" />
              <span>Ball</span>
            </button>
            <button
              className="bevel quick-button"
              type="button"
              aria-pressed={catMode === 'sleep'}
              onClick={() => setCatMode(catMode === 'sleep' ? 'walk' : 'sleep')}
              title={catMode === 'sleep' ? 'Wake Mochi' : 'Let Mochi nap'}
            >
              <PixelIcon name="moon" />
              <span>{catMode === 'sleep' ? 'Wake' : 'Nap'}</span>
            </button>
            <button
              className="bevel quick-button"
              type="button"
              aria-pressed={catMode === 'follow'}
              onClick={() => setCatMode(catMode === 'follow' ? 'walk' : 'follow')}
              title={catMode === 'follow' ? 'Stop following pointer' : 'Mochi follows pointer'}
            >
              <PixelIcon name="star" />
              <span>{catMode === 'follow' ? 'Following' : 'Follow'}</span>
            </button>
          </div>

          <audio
            ref={rainAudio}
            src="/audio/rain.wav"
            loop
            preload="none"
            onPlaying={() => setRainSound(true)}
            onPause={() => setRainSound(false)}
          />
          {rain && (
            <button
              type="button"
              className="bevel rain-sound"
              aria-label="Rain sounds"
              title="Rain sounds"
              aria-pressed={rainSound}
              onClick={toggleRainSound}
            >
              {rainSound ? '♫' : '♪'}
            </button>
          )}
          <WeatherControls compact />
          <button
            type="button"
            className="bevel theme-toggle"
            aria-label={toggleLabel}
            title={toggleLabel}
            onClick={() => {
              setMenuOpen(false)
              setTheme(night ? 'day' : 'night')
            }}
          >
            <PixelIcon name={night ? 'sun' : 'moon'} />
          </button>
          <button
            type="button"
            className="bevel theme-toggle"
            aria-label={paused ? 'Resume scenery' : 'Pause scenery'}
            title={paused ? 'Resume scenery' : 'Pause scenery'}
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            <PixelIcon name={paused ? 'play' : 'pause'} />
          </button>
          <button
            type="button"
            className="bevel theme-toggle"
            aria-label="Hide taskbar (wallpaper mode)"
            title="Hide taskbar (wallpaper mode)"
            onClick={() => {
              setMenuOpen(false)
              setZen(true)
            }}
          >
            <PixelIcon name="gear" />
          </button>
          <Clock now={now} />
        </footer>

        {message && (
          <div className="discovery" role="status">
            <PixelIcon name="star" />
            {message}
          </div>
        )}

        {zen && (
          <button
            type="button"
            className="bevel zen-restore"
            aria-label="Show taskbar"
            title="Show taskbar (Esc)"
            onClick={() => setZen(false)}
          >
            <PixelIcon name="gear" />
          </button>
        )}
      </main>
    </DesktopContext.Provider>
  )
}
