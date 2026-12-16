import { useLayoutEffect, useRef } from 'react'

// A cell is one pixel. The face, feet, tail and accessories animate independently.
const colors = {
  '#': '#291d39', w: '#fff6db', c: '#ecd4b6', p: '#ff98a2', r: '#c95973',
  t: '#1a8a92', a: '#70f4df', y: '#ffb332', g: '#fff196', i: '#ffffff',
  v: '#7c66d4', l: '#d2b5ff', b: '#4d387f',
}

const coats = {
  ginger:   { f: '#ffa34e', h: '#ffd188', s: '#e36b33', d: '#b5462d' },
  silver:   { f: '#a9bed4', h: '#e1f4ff', s: '#748ba4', d: '#4c577b' },
  sakura:   { f: '#fc99ba', h: '#ffcfda', s: '#df6599', d: '#a34477' },
  midnight: { f: '#645994', h: '#afa0db', s: '#483d78', d: '#302654' },
}

const head = [
  '...##...............##...',
  '..#hh#.............#hh#..',
  '..#hfh#...........#hfh#..',
  '..#frpf###########fprf#..',
  '..#fppphhhdhhhdhhhpppf#..',
  '..#fprfffsdfhfdsfffrpf#..',
  '..#fffffffdfhfdfffffff#..',
  '.#hhfffffffhhhfffffffhh#.',
  '.#fffffffffwwwfffffffff#.',
  '.#sfffffffwwwwwfffffffs#.',
  '..#dfffffwwwwwwwfffffd#..',
  '.#sffffffwwwwwwwffffffs#.',
  '#fffffwwwwwwwwwwwwwfffff#',
  '.#fwpppwwwwwwwwwwwpppwf#.',
  '#swwppwwwwwwwwwwwwwppwws#',
  '.##wwwwwwwwwwwwwwwwwww##.',
  '...##cwwwwwwwwwwwwwc##...',
  '.....###ccccccccc###.....',
  '........#########........',
]

const body = [
  '...#############...',
  '..#hffwwwwwwwffh#..',
  '..#fffwwwwwwwfff#..',
  '.#hffswwwwwwwsffh#.',
  '.#hffswwwwwwwsffh#.',
  '#hfffscwwwwwcsffff#',
  '#fsfffswwwwwsfffsf#',
  '#fdsffsccwccsffsdf#',
  '#sffsfsscccssfsffs#',
  '.#dsffsdsssdsffsd#.',
  '..###############..',
]
const tail = [
  '...####....',
  '..#iwww#...',
  '.#iwwww#...',
  '.#wwcc#....',
  '#hfff#.....',
  '#sssf#.....',
  '#ddsf#.....',
  '#ffff#.....',
  '#hfff#.....',
  '.#hfff#....',
  '.#sssfh##..',
  '..#dsfffh##',
  '...#ssffff#',
  '....##sdsss',
  '......#####',
]
const paw = ['.###.', '#www#', '#wcw#', '.###.']
const leg = ['#fff#', '#fff#', '#sfs#', '#www#', '#wcw#', '.###.']
const wave = ['..###..', '.#www#.', '#wpwpw#', '#wwwww#', '#wpppw#', '.#ccc#.', '..#fs#.', '..#fs#.']
const eye = ['.##.', '#ii#', '#i##', '####', '.tt.']
const happy = ['.##.', '#..#']
const shut = ['#..#', '.##.']
const scarf = [
  '##ttttttttttt##',
  '.#taaaaaaaaat#.',
  '..##tttyttt##..',
  '....##ygy##....',
  '......#y#......',
  '.......#.......',
]
const crown = [
  '.....#.....',
  '#...#g#...#',
  '#g.#ggg#.g#',
  '#g#ggggg#g#',
  '#yyyyryyyy#',
  '.#ggggggg#.',
  '..#######..',
]
const headphones = [
  '.........#########.........',
  '......###lllllllll###......',
  '....##lvvbbbbbbbbbvvl##....',
  '...#vvb##.........##bvv#...',
  '..#vb##.............##bv#..',
  '.#vb#.................#bv#.',
  '.#vb#.................#bv#.',
  '.####.................####.',
  '#llvb#...............#bvll#',
  '#lvvb#...............#bvvl#',
  '#vaab#...............#baav#',
  '#vaab#...............#baav#',
  '#vvvb#...............#bvvv#',
  '.####.................####.',
]

const umbrella = [
  '...............##...............',
  '...........##########...........',
  '.......####pppwwwwppp####.......',
  '.....##ppppprwggggwrppppp##.....',
  '...##pppppprwwggggwwrpppppp##...',
  '..#ppprrrprwwggggggwwrprrrppp#..',
  '.#rrrpppprwwggggggggwwrpppprrr#.',
  '#rrppppprwwggggggggggwwrppppprr#',
  '################################',
]
const handle = Array(31).fill('#w#')

function drawMochi(ctx, state, frame, walking, facingLeft) {
  const { coat, crowned, sleeping, playing, rain, reaction } = state
  const paint = (rows, x, y) => {
    rows.forEach((row, dy) => {
      for (let dx = 0; dx < row.length; dx++) {
        const pixel = row[dx]
        if (pixel === '.') continue
        ctx.fillStyle = coats[coat][pixel] || colors[pixel]
        ctx.fillRect(x + dx, y + dy, 1, 1)
      }
    })
  }

  ctx.clearRect(0, 0, 42, 46)
  ctx.save()
  if (facingLeft) {
    ctx.translate(42, 0)
    ctx.scale(-1, 1)
  }

  const stride = walking ? [0, 1, 0, -1][frame % 4] : 0
  const breath = frame % 24 < 12 ? 0 : 1
  const sway = [0, 1, 2, 1, 0, -1, -2, -1][Math.floor(frame / 2) % 8]
  const headX = walking ? 13 : 9
  const headY = sleeping ? 24 + breath : walking ? 17 + Math.abs(stride) : 14 + breath

  // Curl the tip towards the body, keeping the base anchored to the hip.
  const tailX = walking ? 2 : 3
  const tailY = sleeping ? 29 : 27
  tail.forEach((row, i) => {
    const offset = Math.round(sway * (1 - i / tail.length))
    paint([row], tailX + offset, tailY + i)
  })

  if (rain) {
    paint(umbrella, 5, 0)
    paint(handle, 8, 9)
  }

  if (walking) {
    paint(body, 9, 31)
    paint(leg, 10 + stride * 2, 40 - Math.max(stride, 0))
    paint(leg, 22 - stride * 2, 40 + Math.min(stride, 0))
  } else {
    paint(body, 12, sleeping ? 34 : 32)
    if (!sleeping) {
      paint(leg, 16, 40)
      paint(leg, 22, 40)
    }
  }

  if (!sleeping) paint(scarf, headX + 5, headY + 17)
  paint(head, headX, headY)
  const blinking = frame % 37 === 34
  const eyes = sleeping || blinking ? shut : reaction ? happy : eye
  const eyeY = headY + (eyes === eye ? 8 : 10)
  paint(eyes, headX + 5, eyeY)
  paint(eyes, headX + 16, eyeY)
  paint(['..rrr..', '#..#..#', '.##.##.'], headX + 9, headY + 12)
  if (sleeping) {
    paint(paw, 14, 42)
    paint(paw, 24, 42)
  } else if (reaction === 'wiggle') {
    paint(wave, 28, 31 + frame % 2)
  }
  paint(['###', '...', '.##'], headX - 1, headY + 12)
  paint(['###', '...', '##.'], headX + 23, headY + 12)
  if (rain && !sleeping) paint(paw, 7, 36)
  if (playing) paint(headphones, headX - 1, headY)
  if (crowned) paint(crown, headX + 7, headY - 4)
  ctx.restore()
}

export default function MochiSprite({ coat, crowned, sleeping, paused, rain, playing, reaction }) {
  const canvas = useRef(null)
  useLayoutEffect(() => {
    const ctx = canvas.current.getContext('2d')
    const cat = canvas.current.closest('.rail-cat')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const state = { coat, crowned, sleeping, rain, playing, reaction }
    let timer
    let frame = 0
    let previousX = Math.round(cat.getBoundingClientRect().left)
    let facingLeft = false
    function tick() {
      const canWalk = !sleeping && !reaction
      const x = canWalk ? Math.round(cat.getBoundingClientRect().left) : previousX
      const walking = canWalk && x !== previousX
      if (walking) facingLeft = x < previousX
      previousX = x
      drawMochi(ctx, state, frame, walking, facingLeft)
      frame += sleeping ? 3 : 1
    }
    function start() {
      clearInterval(timer)
      tick()
      if (!paused && !reduced.matches && !document.hidden) {
        timer = setInterval(tick, sleeping ? 375 : 125)
      }
    }
    start()
    reduced.addEventListener('change', start)
    document.addEventListener('visibilitychange', start)
    return () => {
      clearInterval(timer)
      reduced.removeEventListener('change', start)
      document.removeEventListener('visibilitychange', start)
    }
  }, [coat, crowned, sleeping, paused, rain, playing, reaction])
  return <canvas ref={canvas} width="42" height="46" aria-hidden="true" />
}
