import { useContext } from 'react'
import { DesktopContext } from './preferences'
import PixelIcon from './PixelIcon'

const conditions = [
  ['clear', 'Clear', 'sun'],
  ['rain', 'Rain', 'rain'],
  ['blossom', 'Cherry blossoms', 'blossom'],
]

export default function WeatherControls({ compact = false }) {
  const { weather, setWeather } = useContext(DesktopContext)
  return (
    <div className={compact ? 'weather-tray' : 'weather-section'} role="group" aria-label="Weather">
      {!compact && <strong>Weather</strong>}
      {conditions.map(([id, label, icon]) => {
        if (compact && id === 'clear') return null
        const selected = weather === id
        return <button key={id} type="button" className="weather-toggle" aria-label={label}
          title={selected && compact ? label + ' · Clear skies' : label} aria-pressed={selected}
          onClick={() => setWeather(selected && compact ? 'clear' : id)}>
          <PixelIcon name={icon} />
          {!compact && <span>{id === 'blossom' ? 'Blossom' : label}</span>}
        </button>
      })}
    </div>
  )
}
