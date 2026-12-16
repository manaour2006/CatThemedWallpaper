// Pixel coordinates shared by the artwork, window switches and festive lights.
// Each row gives the horizontal center, ground level, half-width, roof rise,
// height of the walls and half-width of the roof ridge.
export const homes = [
  [56, 61, 31, 16, 15, 9],
  [180, 59, 24, 12, 15, 0],
  [269, 61, 35, 16, 24, 13],
  [393, 60, 28, 14, 15, 4],
  [557, 61, 32, 17, 23, 8],
  [649, 59, 22, 11, 15, 7],
  [769, 60, 35, 17, 15, 13],
  [901, 61, 29, 15, 22, 2],
]

export function roofY([x, ground, r, rise, walls, ridge], at) {
  const t = Math.max(0, (Math.abs(at - x) - ridge) / (r - ridge))
  return ground - walls - Math.round(rise * (1 - t) ** 1.35 + 3 * t ** 9)
}
