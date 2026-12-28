// The crayon terrain map of the US, painted on a canvas. Used on the Home page wall and on /travels.
import { STATES } from './usStates'
import { iconURL } from './icons'

const INK = '#22327a'
const PAPER = '#fdfcf7'
const rad = (d) => (d * Math.PI) / 180

// Longitude and latitude to a point in the same 975 x 610 box as the outlines. Mainland only.
const s0 = Math.sin(rad(29.5))
const n = (s0 + Math.sin(rad(45.5))) / 2
const c = 1 + s0 * (2 * n - s0)
const flat = (x, y) => {
  const r = Math.sqrt(c - 2 * n * Math.sin(y)) / n
  return [r * Math.sin(x * n), -r * Math.cos(x * n)]
}
const mid = flat(rad(-0.6), rad(38.7))
function place(lat, lon) {
  const [x, y] = flat(rad(lon + 96), rad(lat))
  return [487.5 + 1300 * (x - mid[0]), 305 - 1300 * (y - mid[1])]
}

// The canvas is 1060 units wide, and the outlines sit inside it.
export const BOX = { w: 1060, h: 720, left: 50, top: 20 }
export const ICON_SIZE = 37
export const HOME_SIZE = 66

// What the ground looks like around the country. Colours in between are a mix of the nearest few.
const LAND = {
  fir: ['#2f7a55', '#3c8a5e'],
  wood: ['#5aa063', '#6cb06c'],
  grass: ['#93c06b', '#a5ca74'],
  plain: ['#cdd37c', '#d9d98a'],
  wheat: ['#ecdc92', '#e6d184'],
  sand: ['#ecd2a0', '#e4c48d'],
  rock: ['#d39a83', '#c98873'],
  high: ['#b3a08c', '#a5947f'],
}
const GROUND = [
  ['fir', 47.6, -123.5],
  ['fir', 44.5, -123.3],
  ['fir', 41.5, -123],
  ['wheat', 47, -119],
  ['sand', 43.3, -119],
  ['high', 46, -121.6],
  ['grass', 37, -120.7],
  ['wood', 39.5, -122.8],
  ['high', 37.7, -118.9],
  ['sand', 34.8, -116.8],
  ['grass', 34.6, -119.6],
  ['sand', 39.5, -117],
  ['sand', 41, -115.5],
  ['fir', 47.5, -115.5],
  ['high', 44.6, -114.8],
  ['wheat', 43, -114],
  ['high', 40.7, -111.3],
  ['rock', 38.2, -110.8],
  ['rock', 37.2, -112.6],
  ['sand', 40, -113.3],
  ['rock', 35.8, -111],
  ['sand', 33, -112.8],
  ['wood', 34, -110],
  ['sand', 33, -107],
  ['rock', 36, -108],
  ['high', 39.3, -106.4],
  ['high', 37.4, -106.5],
  ['high', 43.8, -109.8],
  ['wheat', 42.3, -106.5],
  ['plain', 46.8, -108],
  ['high', 47.5, -112.8],
  ['plain', 47.5, -101],
  ['wheat', 44.3, -101],
  ['plain', 41.5, -100],
  ['wheat', 38.5, -100],
  ['wheat', 39, -103.3],
  ['plain', 35.5, -98],
  ['wheat', 33, -101.5],
  ['sand', 31, -104],
  ['plain', 30, -98.5],
  ['grass', 31.5, -95.5],
  ['grass', 28, -98],
  ['wood', 47, -94.5],
  ['grass', 44.5, -95],
  ['wood', 45.5, -90],
  ['grass', 42, -93],
  ['wood', 37.2, -91.5],
  ['grass', 39.5, -93.5],
  ['fir', 35.2, -93.3],
  ['grass', 40, -89],
  ['wood', 31.5, -92.5],
  ['grass', 30, -91],
  ['wood', 32.5, -88],
  ['wood', 44.5, -85],
  ['grass', 42.6, -84],
  ['grass', 40.5, -84.5],
  ['wood', 37.5, -85.5],
  ['fir', 35.7, -83.8],
  ['wood', 33, -84],
  ['grass', 32, -82],
  ['grass', 28, -81.5],
  ['wood', 30.3, -84],
  ['wood', 34.5, -80.5],
  ['grass', 35.5, -77.5],
  ['fir', 38.3, -80.3],
  ['wood', 37.5, -78],
  ['wood', 40.8, -77.6],
  ['fir', 44, -74.5],
  ['wood', 42.6, -76.5],
  ['fir', 44.2, -72],
  ['fir', 45.7, -69.2],
  ['wood', 42, -72.3],
]
// Mountain ranges as lat, lon pairs. Snowy ones are tall; the rest are rounded green hills.
const RANGES = [
  [1, [48.4, -121], [46.8, -121.6], [45.2, -121.7], [43.6, -121.9], [42, -122.1]],
  [1, [40.4, -121.3], [39.9, -120.7]],
  [1, [48.4, -114.2], [47.3, -113], [46, -113.8], [45, -114.6], [44.2, -114.4], [45.3, -110.6], [44, -110], [43, -109.3]],
  [
    1,
    [41.4, -111.2],
    [40.5, -110.7],
    [40.6, -106.6],
    [39.9, -105.9],
    [39.2, -106.7],
    [38.6, -106],
    [36.6, -105.5],
    [35.7, -105.9],
  ],
  [
    0,
    [34.9, -83.8],
    [35.7, -82.8],
    [36.6, -81.6],
    [37.6, -80.4],
    [38.6, -79.5],
    [39.6, -78.7],
    [40.7, -77.4],
    [41.6, -76],
    [43.7, -74.3],
    [44.4, -73.9],
    [45.3, -69.8],
  ],
  [0, [35.6, -93.8], [35.9, -92.6]],
]
const mix = (a, b, t) => {
  const v = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
  const [p, q] = [v(a), v(b)]
  return `rgb(${p.map((x, i) => Math.round(x + (q[i] - x) * t))})`
}

let icons
const loadIcons = (places) =>
  (icons ??= Promise.all(
    places.map(
      (p) =>
        new Promise((done) => {
          const img = new Image()
          img.onload = () => done([p.id, img])
          img.onerror = () => done([p.id, null])
          img.src = iconURL(p.icon)
        }),
    ),
  ).then(Object.fromEntries))

// Paints the land. With `withIcons`, also adds the icons and a title, for the print on the wall.
export async function drawMap(g, w, h, places, withIcons) {
  let seed = 11
  const rand = (a, b) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a)
  const k = w / BOX.w
  const start = () => {
    g.save()
    g.scale(k, k)
    g.translate(BOX.left, withIcons ? 46 : BOX.top)
    g.lineCap = g.lineJoin = 'round'
  }
  g.fillStyle = PAPER
  g.fillRect(0, 0, w, h)
  start()

  const land = new Path2D(STATES.map(([, d]) => d).join(''))

  // A soft blue edge, then waves
  g.save()
  g.strokeStyle = '#8cc4ea'
  for (const [width, alpha] of [
    [46, 0.22],
    [30, 0.35],
    [15, 0.5],
  ]) {
    g.lineWidth = width
    g.globalAlpha = alpha
    g.stroke(land)
  }
  g.restore()
  g.strokeStyle = '#5b9bd8'
  g.lineWidth = 3.5
  for (const [x, y] of [
    [-34, 120],
    [-30, 250],
    [30, 520],
    [905, 350],
    [880, 440],
    [860, 640],
  ]) {
    for (const row of [0, 13]) {
      g.beginPath()
      for (let i = 0; i <= 44; i += 2) g.lineTo(x + i + row * 0.6, y + row + Math.sin(i / 3.6) * 3.4)
      g.stroke()
    }
  }

  // The outer edge, then short crayon strokes in the colour of the ground below each one
  g.strokeStyle = INK
  g.lineWidth = 5
  g.stroke(land)
  g.save()
  g.clip(land)
  g.fillStyle = '#d5d28a'
  g.fillRect(-20, -20, 1020, 660)
  const ground = GROUND.map(([kind, lat, lon]) => [LAND[kind], ...place(lat, lon)])
  for (let y = -4; y < 600; y += 5.2) {
    for (let x = 0; x < 970; x += 6.4) {
      const px = x + rand(-4, 4)
      const py = y + rand(-3, 3)
      let near = ground[0]
      let best = Infinity
      for (const c of ground) {
        const d = Math.hypot(c[1] - px, c[2] - py) * rand(0.72, 1.28)
        if (d < best) [best, near] = [d, c]
      }
      const len = rand(7, 15)
      const lean = 0.9 + 0.5 * Math.sin(px / 90) * Math.cos(py / 70) + rand(-0.15, 0.15)
      g.strokeStyle = mix(near[0][0], near[0][1], rand(0, 1))
      g.globalAlpha = rand(0.6, 1)
      g.lineWidth = rand(3, 6)
      g.beginPath()
      g.moveTo(px - Math.cos(lean) * len, py + Math.sin(lean) * len)
      g.lineTo(px + Math.cos(lean) * len, py - Math.sin(lean) * len)
      g.stroke()
    }
  }
  g.fillStyle = PAPER
  for (let i = 0; i < 9000; i++) {
    g.globalAlpha = rand(0.12, 0.5)
    g.fillRect(rand(0, 960), rand(0, 600), rand(0.5, 1.6), rand(0.5, 1.6))
  }
  // State lines, light enough to sit under everything else
  g.strokeStyle = PAPER
  g.globalAlpha = 0.75
  g.lineWidth = 1.7
  for (const [, d] of STATES) g.stroke(new Path2D(d))
  g.restore()

  // Mountains, back to front
  const peaks = RANGES.flatMap(([snow, ...line]) =>
    line.slice(1).flatMap((to, i) => {
      const [a, b] = [place(...line[i]), place(...to)]
      const n = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 17))
      return Array.from({ length: n }, (_, j) => [
        snow,
        a[0] + ((b[0] - a[0]) * j) / n + rand(-6, 6),
        a[1] + ((b[1] - a[1]) * j) / n + rand(-3, 3),
      ])
    }),
  ).sort((a, b) => a[2] - b[2])
  for (const [snow, x, y] of peaks) {
    const s = rand(0.8, 1.15) * (snow ? 1 : 0.8)
    g.save()
    g.translate(x, y)
    g.scale(s, s)
    g.beginPath()
    if (snow)
      for (const p of [
        [-13, 8],
        [-2, -12],
        [3, -8],
        [14, 8],
      ])
        g.lineTo(...p)
    else {
      g.moveTo(-13, 6)
      g.quadraticCurveTo(0, -16, 13, 6)
    }
    g.closePath()
    g.fillStyle = snow ? '#9a93a0' : '#4f9560'
    g.fill()
    g.beginPath()
    if (snow)
      for (const p of [
        [-2, -12],
        [3, -8],
        [14, 8],
        [2, 8],
      ])
        g.lineTo(...p)
    else {
      g.moveTo(1, -5)
      g.quadraticCurveTo(8, -3, 13, 6)
      g.lineTo(4, 6)
    }
    g.fillStyle = snow ? '#6f6a80' : '#2f7a55'
    g.fill()
    if (snow) {
      g.beginPath()
      for (const p of [
        [-2, -12],
        [3, -8],
        [6, -3],
        [2, -5],
        [-1, -1],
        [-4, -4],
        [-7, -2],
      ])
        g.lineTo(...p)
      g.fillStyle = '#fff'
      g.fill()
    }
    g.restore()
  }

  // This way to Mexico and Colombia
  g.strokeStyle = INK
  g.lineWidth = 3
  g.beginPath()
  g.moveTo(662, 622)
  g.quadraticCurveTo(656, 648, 664, 676)
  g.moveTo(655, 666)
  g.lineTo(664, 677)
  g.lineTo(671, 664)
  g.stroke()
  g.restore()

  if (!withIcons) return
  const pictures = await loadIcons(places)
  start()
  for (const p of places) {
    const size = p.home ? HOME_SIZE : ICON_SIZE
    if (pictures[p.id]) g.drawImage(pictures[p.id], p.at[0] - size / 2, p.at[1] - size / 2, size, size)
  }
  g.fillStyle = INK
  g.font = '62px "Nanum Pen Script"'
  g.fillText("places I've been, so far", -30, 690)
  g.restore()
}
