import { createContext, useCallback, useEffect, useState } from 'react'

export const DesktopContext = createContext(null)

export function useStored(key, fallback) {
  const storageKey = 'mann:' + key
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) ?? fallback
    } catch {
      return fallback
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value))
    } catch {
      // Keep settings available in memory when browser storage is disabled.
    }
  }, [storageKey, value])
  return [value, setValue]
}

export function useScreenSaver(seconds, blocked) {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    if (!seconds || blocked) return
    let timer
    function reset() {
      setIdle(false)
      clearTimeout(timer)
      timer = setTimeout(() => setIdle(true), seconds * 1000)
    }
    const events = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'focusin']
    events.forEach(name => window.addEventListener(name, reset))
    reset()
    return () => {
      clearTimeout(timer)
      events.forEach(name => window.removeEventListener(name, reset))
    }
  }, [seconds, blocked])
  return [idle, setIdle]
}

export function useSecrets(night, playing, hour, setTheme) {
  const [unlocks, setUnlocks] = useStored('unlocks', [])
  const [messages, setMessages] = useState([])
  const notify = useCallback(message => setMessages(list => [...list.filter(item => item !== message).slice(-2), message]), [])
  const unlock = useCallback(name => {
    if (unlocks.includes(name)) return
    setUnlocks(list => [...new Set([...list, name])])
    notify('Unlocked · ' + name)
  }, [unlocks, notify])

  useEffect(() => {
    if (messages.length === 0) return
    const timer = setTimeout(() => setMessages(list => list.slice(1)), 3200)
    return () => clearTimeout(timer)
  }, [messages[0]])
  useEffect(() => {
    if (night && (hour >= 22 || hour < 6)) unlock('Night Owl')
    if (playing) unlock('Music Lover')
  }, [night, playing, hour, unlock])

  useEffect(() => {
    let keys = ''
    function listen(event) {
      if (event.target.closest('input, textarea, select') || event.repeat) return
      const code = 'ArrowUpArrowUpArrowDownArrowDownArrowLeftArrowRightArrowLeftArrowRightba'
      keys = (keys + (event.key.length === 1 ? event.key.toLowerCase() : event.key)).slice(-code.length)
      if (keys === code) {
        unlock('Aurora Express')
        setTheme('aurora')
      }
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [unlock, setTheme])
  return { unlocks, unlock, notify, message: messages[0] }
}

export function chime() {
  if (!window.AudioContext) return
  const audio = new AudioContext()
  const start = audio.currentTime
  for (const [index, pitch] of [392, 493.88, 587.33, 784].entries()) {
    const tone = audio.createOscillator()
    const gain = audio.createGain()
    const at = start + index * .105
    tone.type = 'triangle'
    tone.frequency.value = pitch
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(.065, at + .018)
    gain.gain.exponentialRampToValueAtTime(.0001, at + .65)
    tone.connect(gain).connect(audio.destination)
    tone.start(at)
    tone.stop(at + .66)
  }
  setTimeout(() => audio.close(), 1400)
}
