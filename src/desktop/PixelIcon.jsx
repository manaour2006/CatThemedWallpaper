import { iconRows, iconSize } from './icons'

const sheet = new Image()
sheet.src = '/images/icons.png'
const columns = iconRows[0].length
const tiles = Object.fromEntries(iconRows.flatMap((row, y) => row.map((name, x) => [
  name, { x, y, backgroundPosition: `${100 * x / (columns - 1)}% ${100 * y / (iconRows.length - 1)}%` },
])))

export function drawFish(ctx) {
  if (!sheet.naturalWidth) return
  const { x, y } = tiles.fish
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(sheet, x * iconSize, y * iconSize, iconSize, iconSize, -19, -19, 38, 38)
}

export default function PixelIcon({ name }) {
  return (
    <span className={`pixel-icon icon-${name}`} aria-hidden="true">
      {name === 'person' ? <img src="/images/manaour-pixel.webp" alt="" draggable={false} /> : (
        <span className="icon-art" style={{
          backgroundImage: `url(${sheet.src})`,
          backgroundSize: `${columns * 100}% ${iconRows.length * 100}%`,
          backgroundPosition: tiles[name].backgroundPosition,
        }} />
      )}
    </span>
  )
}
