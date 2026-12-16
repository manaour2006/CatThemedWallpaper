import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import WeatherControls from './desktop/WeatherControls'
import PixelIcon from './desktop/PixelIcon'
import Scenery from './desktop/Scenery'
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

export default function App() {
  const now = useClock()
  const night = now.getHours() < 6 || now.getHours() >= 18
  const [aurora, setAurora] = useState(false)
  const theme = aurora ? 'aurora' : night ? 'night' : 'day'
  const setTheme = useCallback((next) => setAurora(next === 'aurora'), [])
  const sunset = useCallback(() => {}, [])

  const [train, setTrain] = useStored('train', false)
  const [fish, setFish] = useStored('fish', 2)
  const [pets, setPets] = useStored('pets', 0)
  const [toy, setToy] = useState(null)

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
  const [context, setContext] = useState(null)
  const actions = useRef(null)
  const stage = useRef(null)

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

  const desktop = {
    theme,
    setTheme,
    weather,
    setWeather,
    paused,
    setPaused,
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
    idle: false,
    midnight: now.getHours() === 0,
    december: now.getMonth() === 11,
  }

  return (
    <DesktopContext.Provider value={desktop}>
      <main
        data-weather={weather}
        data-theme={theme}
        data-idle="false"
        data-toy={toy?.action}
        className={night ? 'desktop night wallpaper-app' : 'desktop wallpaper-app'}
        aria-label="Mochi Valley interactive wallpaper"
        onPointerDown={(event) => {
          if (!event.target.closest('.desktop-actions')) setContext(null)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setContext(null)
        }}
      >
        <div
          className="desktop-stage"
          ref={stage}
          onContextMenu={(event) => {
            if (event.target.closest('.desktop-actions')) return
            event.preventDefault()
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
              <WeatherControls />
              {rain && (
                <button type="button" onClick={toggleRainSound}>
                  <PixelIcon name="rain" />
                  {rainSound ? 'Mute rain sounds' : 'Play rain sounds'}
                </button>
              )}
              <button type="button" onClick={() => pet('feed')}>
                <PixelIcon name="fish" />
                Feed Mochi ({fish})
              </button>
              <button type="button" onClick={() => pet('ball')}>
                <PixelIcon name="ball" />
                Throw ball
              </button>
              <button type="button" onClick={() => pet('pet')}>
                <PixelIcon name="heart" />
                Pet Mochi
              </button>
              <button type="button" onClick={() => setCatMode(catMode === 'sleep' ? 'walk' : 'sleep')}>
                <PixelIcon name="moon" />
                {catMode === 'sleep' ? 'Wake Mochi' : 'Let Mochi nap'}
              </button>
              <button type="button" onClick={() => setCatMode(catMode === 'follow' ? 'walk' : 'follow')}>
                <PixelIcon name="star" />
                {catMode === 'follow' ? 'Stop following' : 'Mochi follows pointer'}
              </button>
              <button type="button" onClick={() => setPaused(!paused)}>
                <PixelIcon name={paused ? 'play' : 'pause'} />
                {paused ? 'Resume' : 'Pause'} scenery
              </button>
              <button type="button" onClick={() => window.location.reload()}>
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

        <audio
          ref={rainAudio}
          src="/audio/rain.wav"
          loop
          preload="none"
          onPlaying={() => setRainSound(true)}
          onPause={() => setRainSound(false)}
        />

        {message && (
          <div className="discovery" role="status">
            <PixelIcon name="star" />
            {message}
          </div>
        )}
      </main>
    </DesktopContext.Provider>
  )
}
