const coats = [
  { id: 'ginger', label: 'Ginger tabby', pets: 0 },
  { id: 'silver', label: 'Silver tabby', pets: 5 },
  { id: 'sakura', label: 'Sakura', pets: 10 },
  { id: 'midnight', label: 'Midnight', pets: 20 },
]

export function mochiCoat(pets) {
  return coats.findLast(coat => pets >= coat.pets) || coats[0]
}

export function nextMochiCoat(pets) {
  return coats.find(coat => pets < coat.pets)
}
