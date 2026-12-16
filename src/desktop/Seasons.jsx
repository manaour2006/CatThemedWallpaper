import { useEffect, useRef, useState } from 'react'
import { homes, roofY } from './village'
import './seasons.css'

const bulbs = ['#ff755a', '#ffef86', '#5bfbb3', '#ff9dd6']

export function VillageLights({ festive, night }) {
  const [switches, setSwitches] = useState({})
  const key = left => (night ? 'night' : 'day') + left
  return (
    <div className="village">
      {homes.map(([x, y, r, rise, walls], index) => {
        const id = key(x)
        const lit = switches[id] ?? (night && index % 3 !== 1)
        return <button key={id} className="cottage" aria-label={'House ' + (index + 1) + ' lights'}
          aria-pressed={lit} onClick={() => setSwitches(old => ({ ...old, [id]: !lit }))}
          style={{ left: (x - r) / 960 * 100 + '%', top: (y - walls - rise) / 270 * 100 + '%',
            width: 2 * r / 960 * 100 + '%', height: (walls + rise) / 270 * 100 + '%',
            animationDelay: -index * 1.6 + 's' }} />
      })}
      {festive && homes.map(house => {
        const [center, , r] = house
        const count = Math.round(r / 3)
        return Array.from({ length: count + 1 }, (_, index) => {
          const x = center - r + 2 * r * index / count
          return <i key={center + '-' + index} style={{
            left: x / 960 * 100 + '%', top: roofY(house, x) / 270 * 100 + '%',
            color: bulbs[index % bulbs.length], animationDelay: -index * .35 + 's',
          }} />
        })
      })}
    </div>
  )
}

export function Rainbow({ rain }) {
  const previous = useRef(rain)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const clearing = previous.current && !rain
    previous.current = rain
    setVisible(clearing)
    if (!clearing) return
    const timer = setTimeout(() => setVisible(false), 12500)
    return () => clearTimeout(timer)
  }, [rain])
  return visible && <div className="rainbow" aria-hidden="true" />
}
