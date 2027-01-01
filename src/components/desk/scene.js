// The desk on the Home page, built with Three.js. Everything is modelled in code; there are no model files.
// Loaded only on the Home page. mountDesk() draws into `host` and moves the buttons in `labels` to sit on their objects.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import flowers from '../../assets/flower-sticker.webp'
import eusoffJersey from '../../assets/eusoff-jersey.jpg'
import { drawMap } from '../map/usMap'

export async function mountDesk({ host, labels, photos, places, onHover, onPick, onPan }) {
  // The fonts are painted onto the screens and paper, so wait for them, but not forever.
  const fonts = ['70px "Nanum Pen Script"', '600 20px "Bricolage Grotesque"', '700 20px "Bricolage Grotesque"'].map((f) =>
    document.fonts.load(f, 'abc'),
  )
  await Promise.race([Promise.allSettled(fonts), new Promise((r) => setTimeout(r, 2500))])
  let lap, lapG, pho, phoG, phone, phones, page, gLap, gNote, gCoffee, gTiles, discSpin
  const S = new T.Scene()
  S.background = new T.Color(0, 0, 0)
  let sd = 3
  const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
    rr = (a, b) => a + R() * (b - a)
  const M = (g, o = {}) =>
    new T.MeshStandardMaterial({
      color: typeof g === 'string' ? new T.Color(g) : new T.Color(g, g, g),
      roughness: o.r ?? 0.8,
      metalness: 0,
      side: T.DoubleSide,
      ...o.x,
    })
  function tex(w, h, f, rep) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const g = c.getContext('2d')
    f(g, w, h)
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    if (rep) {
      t.wrapS = t.wrapT = T.RepeatWrapping
      t.repeat.set(...rep)
    }
    return t
  }
  const TM = (t, r = 0.85) => new T.MeshStandardMaterial({ map: t, roughness: r, side: T.DoubleSide })
  const add = (g, m, x = 0, y = 0, z = 0, p = S, rx = 0, ry = 0, rz = 0) => {
    const o = new T.Mesh(g, m)
    o.position.set(x, y, z)
    o.rotation.set(rx, ry, rz)
    o.castShadow = o.receiveShadow = true
    p.add(o)
    return o
  }
  const box = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)),
    cyl = (a, b, h, n = 48) => new T.CylinderGeometry(a, b, h, n)
  const lathe = (p, n = 64) =>
    new T.LatheGeometry(
      p.map((q) => new T.Vector2(...q)),
      n,
    )
  const stems = []
  const wood = (base, rep) =>
    tex(
      1024,
      256,
      (g, w, h) => {
        g.fillStyle = `rgb(${(base * 1.12) | 0},${(base * 1.03) | 0},${(base * 0.9) | 0})`
        g.fillRect(0, 0, w, h)
        for (let i = 0; i < 260; i++) {
          const y = R() * h,
            k = rr(-26, 16)
          g.strokeStyle = `rgba(${((base + k * 2) * 1.08) | 0},${((base + k * 2) * 0.98) | 0},${((base + k * 2) * 0.84) | 0},${rr(0.15, 0.55)})`
          g.lineWidth = rr(0.5, 2.6)
          g.beginPath()
          g.moveTo(0, y)
          let yy = y
          const f = rr(0.004, 0.012),
            a = rr(1, 7),
            ph = R() * 6
          for (let x = 0; x <= w; x += 16) g.lineTo(x, yy + Math.sin(x * f + ph) * a)
          g.stroke()
        }
      },
      rep,
    )
  const wd = TM(wood(186, [1, 1]), 0.6),
    wd2 = TM(wood(172, [1, 1]), 0.7),
    wall = M('#c9d6d2')
  // room
  add(new T.PlaneGeometry(60, 40), wall, 0, 8, -3.25)
  add(box(15.6, 0.34, 6.6, 0.05), wd, 0, -0.17, 0.2)
  add(box(15.2, 1.5, 0.2), wd2, 0, -1.1, 3.1)
  for (const x of [-7.4, 7.4]) add(box(0.3, 7, 6), wd2, x, -3.7, 0.2)
  add(
    box(14.4, 4.5, 0.12, 0.02),
    TM(
      tex(
        512,
        256,
        (g, w, h) => {
          g.fillStyle = '#2450a8'
          g.fillRect(0, 0, w, h)
          for (let i = 0; i < 9000; i++) {
            g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,30,.13)'
            g.fillRect(R() * w, R() * h, 1.4, 1.4)
          }
        },
        [4, 1.4],
      ),
      1,
    ),
    0,
    2.35,
    -3.1,
  )
  for (const x of [-7.25, 7.25]) add(box(0.26, 4.7, 0.4), wd2, x, 2.3, -3)
  add(box(14.76, 0.26, 0.4), wd2, 0, 4.65, -3)
  // framed wall art beside the pinboard (background character, non-interactive)
  {
    const frameBack = M('#1c1e22', { r: 0.7 })
    const loader = new T.TextureLoader()
    for (const [src, x, y, w, h, rz] of [
      [eusoffJersey, 8.95, 3.25, 2.45, 2.98, -0.01],
    ]) {
      const F = new T.Group()
      F.position.set(x, y, -3.2)
      F.rotation.z = rz
      S.add(F)
      add(box(w, h, 0.08, 0.012), frameBack, 0, 0, 0, F)
      const map = loader.load(src)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 8
      add(
        new T.PlaneGeometry(w - 0.02, h - 0.02),
        new T.MeshStandardMaterial({ map, roughness: 0.42 }),
        0,
        0,
        0.042,
        F,
      ).castShadow = false
    }
  }
  const strip = add(box(0.1, 0.1, 0.1), new T.MeshStandardMaterial({ emissive: 0xffffff }), 0, -9, 0)
  // desk mat
  add(box(9.2, 0.05, 3.7, 0.02), M('#23262d', { r: 0.95 }), 0.9, 0.03, 1.05)
  // laptop
  {
    const L = (gLap = new T.Group())
    L.position.set(0, 0.06, 0.5)
    S.add(L)
    L.rotation.y = 0.03
    add(box(4, 0.16, 2.75, 0.07), M('#3a3d45', { r: 0.45 }), 0, 0.08, 0.35, L)
    const key = M('#5a5e69', { r: 0.6 })
    {
      const I = new T.InstancedMesh(box(0.215, 0.06, 0.215, 0.03), key, 75),
        o = new T.Object3D()
      for (let i = 0; i < 75; i++) {
        o.position.set(-1.72 + (i % 15) * 0.246, 0.185, -0.62 + ((i / 15) | 0) * 0.245)
        o.updateMatrix()
        I.setMatrixAt(i, o.matrix)
      }
      I.castShadow = I.receiveShadow = true
      L.add(I)
    }
    add(box(1.35, 0.02, 0.8, 0.01), M('#474a54', { r: 0.35 }), 0, 0.165, 1.12, L)
    {
      const g = new T.CircleGeometry(1, 7)
      g.rotateX(-Math.PI / 2)
      const I = new T.InstancedMesh(g, M('#b9bdc6'), 170),
        o = new T.Object3D()
      for (let i = 0; i < 170; i++) {
        const a = R() * 6.28,
          q = R() ** 1.3
        o.position.set(1.35 + Math.cos(a) * q * 0.42, 0.1668, 1.2 + Math.sin(a) * q * 0.28)
        o.scale.setScalar(rr(0.008, 0.022))
        o.updateMatrix()
        I.setMatrixAt(i, o.matrix)
      }
    }
    const P = new T.Group()
    P.position.set(0, 0.16, -1)
    P.rotation.x = -0.3
    L.add(P)
    add(box(4, 2.4, 0.09, 0.06), M('#2e3138', { r: 0.5 }), 0, 1.21, 0, P)
    const s = (lap = tex(1000, 580, (g) => {
      lapG = g
    }))
    add(
      new T.PlaneGeometry(3.74, 2.17),
      new T.MeshStandardMaterial({
        map: s,
        emissiveMap: s,
        emissive: 0xffffff,
        emissiveIntensity: 0.5,
        roughness: 0.4,
      }),
      0,
      1.23,
      0.052,
      P,
    )
  }
  // notebook with curved pages
  {
    const N = (gNote = new T.Group())
    N.position.set(-4.35, 0.02, 1.35)
    N.rotation.y = 0.2
    S.add(N)
    add(box(3.5, 0.07, 2.3, 0.03), M('#0f7c78'), 0, 0.035, 0, N)
    const pg = (side) =>
      tex(700, 900, (g, w, h) => {
        g.fillStyle = '#f7f7f5'
        g.fillRect(0, 0, w, h)
        g.strokeStyle = '#bcd3ea'
        g.lineWidth = 2
        for (let y = 110; y < h; y += 46) {
          g.beginPath()
          g.moveTo(0, y)
          g.lineTo(w, y)
          g.stroke()
        }
        g.fillStyle = '#22327a'
        g.font = '58px "Nanum Pen Script"'
        const l = side
          ? ['why did it break?', '', '1. check the data', '2. check the model', '3. check the output']
          : ['to do list', '', 'push PR for fix', 'get lunch (hungry)', 'call later with da boss', '',]
        l.forEach((t, i) => g.fillText(t, 60, 150 + i * 92))
        g.strokeStyle = '#1a1a1a'
        g.lineWidth = 4
        if (side) {
          g.beginPath()
          g.moveTo(90, 830)
          g.lineTo(90, 620)
          g.moveTo(90, 830)
          g.lineTo(560, 830)
          g.stroke()
          g.beginPath()
          for (let x = 0; x < 430; x += 8) {
            const y = 800 - 150 * Math.exp(-(((x - 190) / 70) ** 2))
            x ? g.lineTo(100 + x, y) : g.moveTo(100, y)
          }
          g.stroke()
        } else {
          // Circle line index 3 ('get lunch (hungry)') using its measured text width
          const row = 3
          const tw = g.measureText(l[row]).width
          g.beginPath()
          g.ellipse(60 + tw / 2, 150 + row * 92 - 14, tw / 2 + 26, 38, -0.02, 0, Math.PI * 2)
          g.stroke()
        }
      })
    for (const s of [0, 1]) {
      const g = new T.PlaneGeometry(1.68, 2.2, 30, 4)
      g.rotateX(-Math.PI / 2)
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const u = s ? (p.getX(i) + 0.84) / 1.68 : (0.84 - p.getX(i)) / 1.68
        p.setY(i, 0.09 + 0.2 * Math.sin(Math.min(1, u * 1.25) * Math.PI) * Math.exp(-u * 1.2) + 0.03 * (1 - u))
      }
      g.computeVertexNormals()
      const q = add(g, TM(pg(s), 0.95), s ? 0.85 : -0.85, 0, 0, N)
      if (s) page = [q, Float32Array.from(p.array)]
    }
    for (let i = 0; i < 20; i++)
      add(new T.TorusGeometry(0.085, 0.013, 8, 20), M(0.3, { r: 0.3 }), 0, 0.12, -1.02 + i * 0.107, N, 0, 0, 0)
    const p = new T.Group()
    p.position.set(0.95, 0.3, 0.35)
    p.rotation.set(0, 0.75, -0.02)
    N.add(p)
    add(cyl(0.055, 0.055, 1.5, 20), M('#d6336c', { r: 0.3 }), 0, 0, 0, p, 0, 0, Math.PI / 2)
    add(cyl(0.012, 0.055, 0.2, 20), M(0.5, { r: 0.3 }), -0.85, 0, 0, p, 0, 0, Math.PI / 2)
    add(box(0.5, 0.03, 0.05, 0.01), M(0.5, { r: 0.3 }), 0.45, 0.07, 0, p)
  }
  // phone
  {
    const P = new T.Group()
    P.position.set(4.3, 0.11, 1.5)
    phone = P
    P.rotation.y = -0.22
    S.add(P)
    add(box(1.02, 0.11, 2.05, 0.05), M(0.06, { r: 0.3 }), 0, 0, 0, P)
    const s = (pho = tex(400, 824, (g) => {
      phoG = g
    }))
    add(
      new T.PlaneGeometry(0.94, 1.95),
      new T.MeshStandardMaterial({ map: s, emissiveMap: s, emissive: 0xffffff, emissiveIntensity: 0.3 }),
      0,
      0.057,
      0,
      P,
      -Math.PI / 2,
    )
  }
  // iced kopi-o peng takeaway cup (clear plastic cup, sealed film lid, yellow straw)
  {
    const C = (gCoffee = new T.Group())
    C.position.set(-2.75, 0.055, -0.48)
    S.add(C)
    const noShad = (m) => {
      m.castShadow = false
      m.receiveShadow = false
      return m
    }

    // Dark iced coffee body grounded flush inside the tapered cup
    add(cyl(0.415, 0.285, 1.07, 48), M('#22120a', { r: 0.18 }), 0, 0.535, 0, C)

    // Top coffee surface with the subtle pale-brown kopi foam ring around the edge
    const kopiTopT = tex(256, 256, (g, w, h) => {
      const q = g.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.5)
      q.addColorStop(0, '#24130b')
      q.addColorStop(0.76, '#362115')
      q.addColorStop(0.91, '#9c8365')
      q.addColorStop(1, '#c8b69b')
      g.fillStyle = q
      g.fillRect(0, 0, w, h)
    })
    noShad(add(new T.CircleGeometry(0.415, 48), TM(kopiTopT, 0.22), 0, 1.072, 0, C, -Math.PI / 2))

    // Translucent ice cubes peeking out at the top of the coffee
    const iceMat = new T.MeshStandardMaterial({
      color: '#e5f1f6',
      roughness: 0.1,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    })
    for (const [ix, iy, iz, rx, ry, rz] of [
      [-0.14, 1.02, -0.1, 0.22, 0.5, -0.15],
      [0.13, 1.01, -0.11, -0.18, 1.1, 0.24],
      [-0.1, 1.0, 0.14, 0.15, -0.6, 0.2],
      [0.14, 1.02, 0.1, -0.2, 0.3, -0.18],
    ]) {
      noShad(add(box(0.19, 0.15, 0.19, 0.03), iceMat, ix, iy, iz, C, rx, ry, rz))
    }

    // Clear tapered plastic cup shell
    const plasticCupMat = new T.MeshStandardMaterial({
      color: '#eef4f7',
      roughness: 0.08,
      metalness: 0,
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
    })
    noShad(
      add(
        lathe(
          [
            [0, 0],
            [0.292, 0],
            [0.3, 0.03],
            [0.435, 1.12],
            [0.455, 1.16],
            [0.455, 1.22],
            [0.495, 1.235],
            [0.495, 1.25],
            [0.45, 1.25],
          ],
          56,
        ),
        plasticCupMat,
        0,
        0,
        0,
        C,
      ),
    )

    // Crisp frosted top rim flange (classic heat-sealed takeaway cup lip)
    const rimMat = new T.MeshStandardMaterial({
      color: '#e8eff2',
      roughness: 0.2,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    })
    noShad(add(new T.TorusGeometry(0.472, 0.022, 12, 48), rimMat, 0, 1.242, 0, C, Math.PI / 2))

    // Heat-sealed clear plastic film lid stretched taut across the rim
    const filmT = tex(256, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h)
      const q = g.createLinearGradient(0, 0, w, h)
      q.addColorStop(0, 'rgba(255,255,255,0.32)')
      q.addColorStop(0.45, 'rgba(235,244,248,0.08)')
      q.addColorStop(0.7, 'rgba(255,255,255,0.22)')
      q.addColorStop(1, 'rgba(230,240,245,0.06)')
      g.fillStyle = q
      g.fillRect(0, 0, w, h)
    })
    const filmMat = new T.MeshStandardMaterial({
      map: filmT,
      roughness: 0.08,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
    noShad(add(new T.CircleGeometry(0.485, 48), filmMat, 0, 1.252, 0, C, -Math.PI / 2))

    // Bright yellow plastic straw poking through the sealed top at an angle
    const S_G = new T.Group()
    S_G.position.set(-0.07, 1.0, 0.04)
    S_G.rotation.set(0.14, 0.25, 0.36)
    C.add(S_G)
    noShad(add(cyl(0.036, 0.036, 1.52, 20), M('#f3cd38', { r: 0.32 }), 0, 0, 0, S_G))
    noShad(add(new T.CircleGeometry(0.027, 16), M('#665010', { r: 0.8 }), 0, 0.762, 0, S_G, -Math.PI / 2))
  }
  // bottle
  add(
    lathe([
      [0, 0],
      [0.5, 0],
      [0.53, 0.05],
      [0.53, 1.75],
      [0.48, 1.95],
      [0.33, 2.1],
      [0.33, 2.2],
      [0, 2.2],
    ]),
    M('#6fc3b2', { r: 0.35 }),
    5.75,
    0.02,
    -0.6,
  )
  add(cyl(0.37, 0.37, 0.36), M('#22343a'), 5.75, 2.36, -0.6)
  add(new T.TorusGeometry(0.24, 0.06, 12, 30, Math.PI), M('#22343a'), 5.75, 2.52, -0.6)
  {
    // The flower sticker, wrapped round the side that faces the room
    const wide = 2.05
    const g = new T.CylinderGeometry(0.538, 0.538, 0.95, 40, 1, true, -0.24 - wide / 2, wide)
    const map = new T.TextureLoader().load(flowers)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    add(g, new T.MeshStandardMaterial({ map, transparent: true, roughness: 0.4 }), 5.75, 0.98, -0.6).castShadow = false
  }
  // bananagrams letter tiles — a messy scattered pile dumped on the desk (links to Pile On)
  const looseTiles = []
  {
    const G = (gTiles = new T.Group())
    G.position.set(6.25, 0, 1.35)
    S.add(G)
    const tileBodyMat = M('#f6f1e3', { r: 0.34 })
    const tileGeo = box(0.24, 0.055, 0.24, 0.022)
    const faceGeo = new T.PlaneGeometry(0.215, 0.215)
    const tileFace = (ch) =>
      new T.MeshStandardMaterial({
        roughness: 0.32,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        map: tex(256, 256, (g, w, h) => {
          g.fillStyle = '#f8f3e6'
          g.fillRect(0, 0, w, h)
          if (ch) {
            g.fillStyle = '#14161c'
            g.font = '800 176px "Bricolage Grotesque", system-ui, sans-serif'
            g.textAlign = 'center'
            g.textBaseline = 'middle'
            g.fillText(ch, w / 2, h / 2 + 8)
          }
        }),
      })
    // [letter (null = face-down), x, y, z, rx, ry, rz, wiggleOnHover]
    for (const [ch, x, y, z, rx, ry, rz, wiggle] of [
      // dense bottom cluster
      ['P', -0.32, 0.0275, -0.24, 0, 0.42, 0, false],
      ['E', -0.04, 0.0275, -0.28, 0, -0.62, 0, false],
      ['R', 0.25, 0.0275, -0.2, 0, 0.88, 0, false],
      ['L', -0.35, 0.0275, 0.04, 0, -0.28, 0, true],
      ['O', -0.08, 0.0275, 0.0, 0, 0.78, 0, false],
      [null, 0.22, 0.0275, 0.06, 0, 0.34, 0, false],
      [null, -0.22, 0.0275, 0.26, 0, 1.05, 0, false],
      ['N', 0.08, 0.0275, 0.28, 0, -0.46, 0, true],
      ['T', 0.36, 0.0275, 0.24, 0, 0.55, 0, true],
      // second layer stacked & leaning across the pile
      ['A', -0.18, 0.0825, -0.12, 0, 0.52, 0, true],
      [null, 0.1, 0.0825, -0.1, 0.04, -0.78, -0.08, false],
      ['I', -0.16, 0.072, 0.14, -0.16, 0.24, 0.12, true],
      ['G', 0.16, 0.074, 0.14, 0.15, -0.92, -0.13, true],
      // top peak tiles
      ['M', -0.02, 0.136, -0.04, 0.08, 0.36, -0.1, true],
      [null, 0.06, 0.128, 0.1, -0.14, 1.18, 0.12, true],
    ]) {
      const T_G = new T.Group()
      T_G.position.set(x, y, z)
      T_G.rotation.set(rx, ry, rz)
      G.add(T_G)
      add(tileGeo, tileBodyMat, 0, 0, 0, T_G)
      if (ch) {
        add(faceGeo, tileFace(ch), 0, 0.0285, 0, T_G, -Math.PI / 2).castShadow = false
      }
      if (wiggle) looseTiles.push([T_G, y, ry])
    }
  }
  // books (2 kept on the far left; the other 2 replaced by the lantern lamp)
  {
    let x = -5.15
    for (const [w, h, g, t] of [
      [0.3, 1.95, '#c62f4b', 0],
      [0.24, 1.7, '#f4f1e8', 0],
    ]) {
      const G = new T.Group()
      G.position.set(x + w / 2 + (t ? 0.2 : 0), 0, -2.15)
      G.rotation.z = -t
      S.add(G)
      add(box(w, h, 1.35, 0.03), M(g), 0, h / 2, 0, G)
      add(box(w * 0.7, h - 0.1, 0.03, 0.01), M(0.9), 0, h / 2, -0.68, G)
      add(box(w * 0.55, h * 0.42, 0.02, 0.005), M(g == '#f4f1e8' ? '#222' : '#fff'), 0, h * 0.58, 0.685, G)
      add(box(w + 0.004, 0.03, 0.02, 0.005), M('#f2c230'), 0, h * 0.12, 0.685, G)
      x += w + 0.03
    }
  }
  // portable lantern desk lamp (white dome, glass body, full-height wire cradle, blue indicator, arched handle)
  let lanternCoreMat, lanternFilMat, lanternRimGlow, lanternLedMat
  {
    const L = new T.Group()
    L.position.set(-4.05, 0, -1.95)
    L.rotation.y = 0.22
    L.scale.setScalar(0.78)
    S.add(L)
    const noShad = (m) => {
      m.castShadow = false
      m.receiveShadow = false
      return m
    }

    // Wire cradle: lower guard ring + 2 crossed wire hoops rising up to the top of the glass frame (under the cap)
    const wireMat = new T.MeshStandardMaterial({ color: '#d8dde2', roughness: 0.28, metalness: 0.5 })
    noShad(add(new T.TorusGeometry(0.4, 0.015, 10, 44), wireMat, 0, 0.34, 0, L, Math.PI / 2))
    for (const ang of [Math.PI * 0.25, Math.PI * 0.75]) {
      const c = new T.CatmullRomCurve3([
        new T.Vector3(-0.37, 0.95, 0),
        new T.Vector3(-0.4, 0.36, 0),
        new T.Vector3(-0.37, 0.08, 0),
        new T.Vector3(-0.24, 0.018, 0),
        new T.Vector3(0.24, 0.018, 0),
        new T.Vector3(0.37, 0.08, 0),
        new T.Vector3(0.4, 0.36, 0),
        new T.Vector3(0.37, 0.95, 0),
      ])
      noShad(add(new T.TubeGeometry(c, 44, 0.015, 8, false), wireMat, 0, 0, 0, L, 0, ang, 0))
    }

    // Frosted LED diffuser core + central LED column (off in day, glowing warm in evening)
    lanternCoreMat = new T.MeshStandardMaterial({
      color: '#eceae3',
      emissive: '#ffdf9a',
      emissiveIntensity: 0,
      roughness: 0.4,
    })
    add(cyl(0.28, 0.25, 0.8, 36), lanternCoreMat, 0, 0.52, 0, L).receiveShadow = false
    lanternFilMat = new T.MeshStandardMaterial({
      color: '#d8d6ce',
      emissive: '#fff4d2',
      emissiveIntensity: 0,
      roughness: 0.45,
    })
    noShad(add(cyl(0.045, 0.045, 0.72, 16), lanternFilMat, 0, 0.52, 0, L))

    // Clear glass lantern cylinder surrounding the core
    const glassMat = new T.MeshStandardMaterial({
      color: '#fffef8',
      roughness: 0.1,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    })
    noShad(add(cyl(0.34, 0.31, 0.88, 40), glassMat, 0, 0.52, 0, L))
    noShad(add(cyl(0.31, 0.29, 0.05, 32), M('#e9e7e1', { r: 0.4 }), 0, 0.085, 0, L))

    // Matte white domed mushroom cap overhanging the glass body
    const capMat = M('#f3f1eb', { r: 0.45 })
    add(
      lathe(
        [
          [0.33, 0.94],
          [0.46, 0.94],
          [0.48, 0.97],
          [0.47, 1.07],
          [0.42, 1.21],
          [0.32, 1.32],
          [0.18, 1.38],
          [0, 1.4],
        ],
        48,
      ),
      capMat,
      0,
      0,
      0,
      L,
    )

    // Warm golden light spill right under the cap rim (evening only)
    lanternRimGlow = noShad(
      add(
        new T.TorusGeometry(0.42, 0.018, 10, 40),
        new T.MeshStandardMaterial({ color: '#ffe5a8', emissive: '#ffcf70', emissiveIntensity: 1.4 }),
        0,
        0.945,
        0,
        L,
        Math.PI / 2,
      ),
    )
    lanternRimGlow.visible = false

    // Small blue indicator pill on the front-right of the white cap (subtle when off, glowing in evening)
    lanternLedMat = new T.MeshStandardMaterial({
      color: '#4d78b8',
      emissive: '#2563eb',
      emissiveIntensity: 0,
      roughness: 0.35,
    })
    noShad(add(box(0.085, 0.028, 0.02, 0.01), lanternLedMat, 0.14, 1.08, 0.442, L, -0.25, 0.3, 0))

    // Tall curved white arched carrying handle on top
    const handleCurve = new T.CatmullRomCurve3([
      new T.Vector3(-0.24, 1.32, 0),
      new T.Vector3(-0.29, 1.76, 0),
      new T.Vector3(-0.15, 2.08, 0),
      new T.Vector3(0, 2.15, 0),
      new T.Vector3(0.15, 2.08, 0),
      new T.Vector3(0.29, 1.76, 0),
      new T.Vector3(0.24, 1.32, 0),
    ])
    noShad(add(new T.TubeGeometry(handleCurve, 40, 0.026, 12, false), capMat, 0, 0, 0, L))
  }
  // baseball on two books lying flat
  add(box(1.7, 0.26, 1.15, 0.03), M('#7a4fb5'), 3.15, 0.13, -2.05, S, 0, 0.12)
  add(box(1.5, 0.2, 1.05, 0.03), M('#f5d9e2'), 3.2, 0.36, -2.05, S, 0, -0.08)
  {
    const B = new T.Group()
    B.position.set(3.2, 0.84, -2)
    B.rotation.set(0.5, 0.5, 0.3)
    S.add(B)
    add(new T.SphereGeometry(0.38, 48, 32), M(0.9), 0, 0, 0, B)
    const pts = []
    for (let i = 0; i <= 120; i++) {
      const t = (i / 120) * Math.PI * 2,
        a = 0.44
      const v = new T.Vector3(
        Math.cos(t) + a * Math.cos(3 * t) * 0.6,
        Math.sin(t) - a * Math.sin(3 * t) * 0.6,
        1.25 * Math.sin(2 * t),
      )
        .normalize()
        .multiplyScalar(0.384)
      pts.push(v)
    }
    add(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 200, 0.013, 6, true), M('#d02b3f'), 0, 0, 0, B)
  }
  // mouse, cable, power strip
  {
    const g = new T.SphereGeometry(1, 40, 24, 0, 6.29, 0, 1.57)
    g.scale(0.34, 0.3, 0.54)
    add(g, M('#30333b', { r: 0.35 }), 2.85, 0.06, 1.15, S, 0, -0.1)
    add(box(0.03, 0.02, 0.4, 0.01), M('#ff5fa8'), 2.85, 0.33, 0.93, S, -0.28, -0.1)
    const tube = (p, r = 0.035, g = 0.07) =>
      add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q))), 90, r, 10), M(g))
    tube([
      [2.02, 0.13, 0.1],
      [2.5, 0.1, -0.4],
      [2.2, 0.08, -1.1],
      [1.4, 0.08, -1.5],
      [1.7, 0.08, -2.2],
      [2.1, 0.2, -2.6],
    ])
    tube(
      [
        [2.8, 0.12, 0.65],
        [2.7, 0.1, 0.1],
        [3.6, 0.08, -0.6],
        [4.4, 0.08, -1.2],
        [4.3, 0.2, -2.5],
      ],
      0.025,
    )
    tube(
      [
        [4.5, 0.08, 0.55],
        [5, 0.08, -0.2],
        [4.3, 0.08, -1],
        [4.7, 0.2, -2.5],
      ],
      0.025,
      0.75,
    )
    add(box(2, 0.2, 0.42, 0.05), M(0.85), 4.6, 0.1, -2.6)
  }
  // wall things
  const Z = -3.02,
    flutter = []
  function pic(x, y, w, h, rz, f) {
    const G = new T.Group()
    G.position.set(x, y + h / 2, Z + 0.03)
    G.rotation.z = rz
    S.add(G)
    flutter.push([G, rr(0, 6), 0.035])
    const g = new T.PlaneGeometry(w, h, 24, 16),
      p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / w,
        v = p.getY(i) / h
      p.setZ(i, 0.12 * Math.max(0, -v - 0.1) ** 1.5 * (1 + u) + 0.02)
    }
    g.translate(0, -h / 2, 0)
    g.computeVertexNormals()
    add(g, TM(tex(1800, Math.round((1800 * h) / w), f), 0.55), 0, 0, 0, G)
    add(
      box(0.5, 0.17, 0.01, 0.004),
      M(['#ff8fb8', '#8fd3ff', '#ffe066'][flutter.length % 3]),
      0,
      0,
      0.05,
      G,
      0,
      0,
      rr(-0.12, 0.12),
    )
  }
  const frame = (g, w, h, t) => {
    g.fillStyle = '#f6f6f4'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#222'
    g.font = '140px "Nanum Pen Script"'
    g.textAlign = 'center'
    g.fillText(t, w / 2, h - 68)
  }
  const prints = []
  function paint(p) {
    const { g, w, h, cap, img, note } = p
    if (p.id === 'barbara') {
      drawMap(g, w, h, places, true).then(() => p.t && (p.t.needsUpdate = true))
    } else if (!img) {
      g.fillStyle = '#fdfcf7'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#22327a'
      g.font = '236px "Nanum Pen Script"'
      g.textAlign = 'center'
      note.forEach((t, i) => g.fillText(t, w / 2, h / 2 + 72 + (i - (note.length - 1) / 2) * 236))
    } else {
      const a = w - 144,
        b = h - 280
      frame(g, w, h, cap)
      const k = Math.max(a / img.width, b / img.height),
        q = a / k,
        z = b / k
      g.imageSmoothingQuality = 'high'
      g.drawImage(img, (img.width - q) / 2, (img.height - z) * (h > w ? 0.3 : 0.5), q, z, 72, 72, a, b)
    }
    if (p.t) p.t.needsUpdate = true
  }
  for (const [id, x, y, w, h, rz, cap, note] of [
    ['me', -5.6, 3.2, 1.95, 2.45, 0.035, "hi, that's me", ['hello!', "I'm Joel"]],
    ['barbara', -3.05, 3.3, 2.75, 2, -0.03],
  ]) {
    const p = { id, cap, note }
    pic(x, y, w, h, rz, (g, W, H) => {
      Object.assign(p, { g, w: W, h: H })
      paint(p)
    })
    p.G = S.children.at(-1)
    p.m = p.G.children[0]
    p.t = p.m.material.map
    Object.assign(p.m.material, { emissiveMap: p.t, emissive: new T.Color('#fff'), emissiveIntensity: 0.16 })
    p.at = [x, y, w, h]
    prints.push(p)
  }
  // a small disc hung on the wall, with a name inked on it the way players do
  const disc = new T.Group()
  disc.position.set(-0.75, 3.45, Z + 0.1)
  S.add(disc)
  {
    const D = new T.Group()
    disc.add(D)
    discSpin = D
    add(
      lathe(
        [
          [0, 0.1],
          [0.44, 0.1],
          [0.55, 0.09],
          [0.64, 0.04],
          [0.66, -0.05],
          [0.63, -0.07],
          [0.61, 0],
        ],
        90,
      ),
      M('#fbfbf8', { r: 0.35 }),
      0,
      0,
      0,
      D,
      Math.PI / 2,
    )
    const g = new T.CircleGeometry(0.5, 72)
    add(
      g,
      new T.MeshStandardMaterial({
        transparent: true,
        roughness: 0.35,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        map: tex(700, 700, (g, w) => {
          g.clearRect(0, 0, w, w)
          g.translate(350, 350)
          g.lineWidth = 26
          g.strokeStyle = '#2450a8'
          g.beginPath()
          g.arc(0, 0, 318, 0, 7)
          g.stroke()
          g.lineWidth = 9
          g.strokeStyle = '#e0457b'
          g.beginPath()
          g.arc(0, 0, 284, 0, 7)
          g.stroke()
          g.fillStyle = '#2450a8'
          for (let i = 0; i < 3; i++) {
            g.rotate((Math.PI * 2) / 3)
            g.beginPath()
            g.moveTo(-150, -205)
            g.quadraticCurveTo(0, -285, 150, -205)
            g.quadraticCurveTo(0, -245, -150, -205)
            g.fill()
          }
          g.fillStyle = '#16213d'
          g.font = '150px "Nanum Pen Script"'
          g.textAlign = 'center'
          g.rotate(-0.12)
          g.fillText('Joel', 0, 48)
        }),
      }),
      0,
      0,
      0.104,
      D,
    ).castShadow = false
  }
  // a film camera hanging by its strap
  const camr = new T.Group()
  camr.position.set(1.75, 4.38, Z + 0.1)
  S.add(camr)
  {
    const C = new T.Group()
    C.position.set(0, -1.42, 0.22)
    camr.add(C)
    const sil = M('#d3d6da', { r: 0.28 }),
      blk = M('#1f2126', { r: 0.5 }),
      lea = TM(
        tex(512, 256, (g, w, h) => {
          g.fillStyle = '#2b2d33'
          g.fillRect(0, 0, w, h)
          for (let i = 0; i < 5200; i++) {
            g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.28)'
            g.beginPath()
            g.arc(R() * w, R() * h, rr(1, 2.6), 0, 7)
            g.fill()
          }
        }),
        0.75,
      )
    add(box(1.62, 0.6, 0.4, 0.09), lea, 0, -0.08, 0, C)
    add(box(1.62, 0.13, 0.42, 0.05), sil, 0, -0.42, 0, C)
    add(box(1.62, 0.25, 0.42, 0.07), sil, 0, 0.31, 0, C)
    add(box(0.56, 0.26, 0.4, 0.07), sil, 0, 0.48, 0, C)
    add(box(0.3, 0.03, 0.2, 0.01), blk, 0, 0.62, 0, C)
    add(cyl(0.13, 0.13, 0.1), blk, 0.56, 0.48, 0, C)
    add(cyl(0.065, 0.065, 0.09), sil, 0.3, 0.46, 0.06, C)
    add(cyl(0.15, 0.15, 0.09), sil, -0.55, 0.47, 0, C)
    add(cyl(0.05, 0.05, 0.05), M('#d02b3f', { r: 0.3 }), 0.56, 0.55, 0, C)
    const F = (a, l, m, z) => add(cyl(a, a, l), m, 0, -0.05, z, C, Math.PI / 2)
    F(0.36, 0.1, sil, 0.23)
    F(0.32, 0.2, blk, 0.34)
    F(0.34, 0.07, sil, 0.42)
    F(0.29, 0.14, blk, 0.5)
    add(new T.TorusGeometry(0.255, 0.03, 12, 48), sil, 0, -0.05, 0.57, C)
    add(
      new T.CircleGeometry(0.235, 48),
      new T.MeshStandardMaterial({
        roughness: 0.12,
        map: tex(256, 256, (g) => {
          let q = g.createRadialGradient(128, 128, 8, 128, 128, 128)
          q.addColorStop(0, '#05070f')
          q.addColorStop(0.45, '#1b2558')
          q.addColorStop(0.7, '#4b2a78')
          q.addColorStop(1, '#07080d')
          g.fillStyle = q
          g.fillRect(0, 0, 256, 256)
          g.fillStyle = 'rgba(210,230,255,.75)'
          g.beginPath()
          g.ellipse(88, 82, 30, 17, -0.7, 0, 7)
          g.fill()
          g.fillStyle = 'rgba(255,190,220,.4)'
          g.beginPath()
          g.arc(165, 170, 12, 0, 7)
          g.fill()
        }),
      }),
      0,
      -0.05,
      0.575,
      C,
    )
    add(box(0.2, 0.12, 0.02, 0.01), M('#0d1530', { r: 0.1 }), 0, 0.49, 0.2, C)
    add(box(0.16, 0.1, 0.02, 0.01), M('#0d1530', { r: 0.1 }), -0.5, 0.31, 0.215, C)
    for (const s of [-1, 1]) {
      const c = new T.CatmullRomCurve3(
        [
          [s * 0.82, -1.1, 0.2],
          [s * 0.86, -0.8, 0.13],
          [s * 0.5, -0.3, 0.06],
          [s * 0.08, -0.01, 0.05],
          [0, 0.03, 0.05],
        ].map((q) => new T.Vector3(...q)),
      )
      add(new T.TubeGeometry(c, 50, 0.045, 8).scale(1, 1, 0.6), M('#4a3328', { r: 0.8 }), 0, 0, 0, camr)
      add(new T.TorusGeometry(0.05, 0.014, 8, 20), sil, s * 0.82, -1.13, 0.2, camr)
    }
    add(new T.SphereGeometry(0.075, 20, 16), M('#ffe066', { r: 0.35 }), 0, 0, 0.09, camr)
  }
  const things = { ultimate: [-0.75, 3.45, 1.4, 1.4], travel: [1.75, 3.3, 1.75, 1.9] }
  // sticky notes: [x, y, size, tilt, lines, color, fontSize]
  for (const [x, y, z, a, l, co, fs = 74] of [
    [5.45, 4.3, 1.0, 0.06, ['but do so with', 'all your heart!'], '#ffe45c', 55],
    [5.85, 3.25, 0.96, -0.08, ['DBAFF!'], '#ff9cc2', 80],
  ]) {
    const g = new T.PlaneGeometry(z, z, 10, 10),
      p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.16 * Math.max(0, 0.5 - (p.getY(i) / z + 0.5)) ** 1.4)
    g.translate(0, -z / 2, 0)
    g.computeVertexNormals()
    flutter.push([
      add(
        g,
        TM(
          tex(300, 300, (q, w, h) => {
            q.fillStyle = co
            q.fillRect(0, 0, w, h)
            q.fillStyle = '#111'
            q.font = `${fs}px "Nanum Pen Script"`
            q.textAlign = 'center'
            q.textBaseline = 'middle'
            const lh = fs * 1.05
            const startY = h / 2 - ((l.length - 1) * lh) / 2
            l.forEach((t, i) => q.fillText(t, w / 2, startY + i * lh))
          }),
        ),
        x,
        y + z / 2 - 0.3,
        Z + 0.03,
        S,
        0,
        0,
        a,
      ),
      rr(0, 6),
      0.09,
    ])
  }
  // headphones
  {
    const G = new T.Group()
    G.position.set(4.15, 4.35, Z + 0.36)
    phones = G
    G.children.forEach(() => 0)
    S.add(G)
    const m = M('#efe6d8', { r: 0.45 }),
      d = M('#7b7480', { r: 0.9 })
    const c = new T.CatmullRomCurve3(
      [
        [-0.72, -0.5, 0],
        [-0.8, 0.15, 0],
        [-0.55, 0.78, 0],
        [0, 1.02, 0],
        [0.55, 0.78, 0],
        [0.8, 0.15, 0],
        [0.72, -0.5, 0],
      ].map((q) => new T.Vector3(...q)),
    )
    const g = new T.TubeGeometry(c, 80, 0.07, 14)
    add(g, m, 0, 0, 0, G)
    const pad = new T.CatmullRomCurve3(
      [
        [-0.5, 0.76, 0],
        [0, 0.95, 0],
        [0.5, 0.76, 0],
      ].map((q) => new T.Vector3(...q)),
    )
    add(new T.TubeGeometry(pad, 40, 0.13, 14), d, 0, 0, 0, G)
    for (const s of [-1, 1]) {
      const E = new T.Group()
      E.position.set(s * 0.68, -0.72, 0.04)
      E.rotation.set(0, s * -0.55, s * 0.1)
      G.add(E)
      add(cyl(0.42, 0.42, 0.2), m, 0, 0, 0, E, Math.PI / 2)
      add(new T.SphereGeometry(0.42, 36, 20, 0, 6.3, 0, 1.57).scale(1, 0.35, 1), m, 0, 0, 0.1, E, Math.PI / 2)
      add(new T.TorusGeometry(0.33, 0.12, 16, 40), d, 0, 0, -0.13, E)
    }
    add(cyl(0.03, 0.03, 0.5), M(0.6), 0, 0.88, -0.2, G, Math.PI / 2)
    G.children.forEach((o) => (o.position.y -= 1))
  }
  // louvres off to the right, so the sun falls in stripes
  for (let i = 0; i < 14; i++) add(box(0.05, 0.34, 9, 0.02), M(0.5), 12, 1.6 + i * 0.74, 4, S, 0, 0, 0.5)
  add(box(0.1, 30, 20), M(0.5), 12.2, 20 - 3.2 + 12, 4)
  add(box(0.1, 30, 20), M(0.5), 12.2, 3.7, 18.4)
  // ---- plant on the desk
  {
    const G = new T.Group()
    G.position.set(-6.35, 0, -1.35)
    S.add(G)
    add(
      lathe([
        [0, 0],
        [0.46, 0],
        [0.6, 0.85],
        [0.64, 0.85],
        [0.64, 0.95],
        [0.57, 0.95],
        [0.55, 0.8],
        [0, 0.8],
      ]),
      M('#e9e4da', { r: 0.6 }),
      0,
      0,
      0,
      G,
    )
    const leaf = () => {
      const g = new T.PlaneGeometry(1, 1, 10, 16),
        p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const v = p.getY(i) + 0.5,
          u = p.getX(i) * 2,
          w = 0.34 * Math.sin(Math.PI * Math.min(1, v * 0.97 + 0.03)) ** 0.75 * (1 - 0.35 * v)
        p.setXYZ(i, u * w, v * 1.05, -0.55 * v * v + 0.16 * u * u * w * 2)
      }
      g.computeVertexNormals()
      return g
    }
    const LT = ['#2f8a4e', '#3da35d', '#257244', '#57b368'].map((c) =>
      TM(
        tex(128, 256, (g, w, h) => {
          g.fillStyle = c
          g.fillRect(0, 0, w, h)
          g.strokeStyle = 'rgba(235,255,220,.45)'
          g.lineWidth = 3
          g.beginPath()
          g.moveTo(64, 0)
          g.lineTo(64, h)
          g.stroke()
          g.lineWidth = 1.4
          for (let y = 10; y < h; y += 22) {
            g.beginPath()
            g.moveTo(0, y - 18)
            g.lineTo(64, y + 14)
            g.lineTo(128, y - 18)
            g.stroke()
          }
        }),
        0.55,
      ),
    )
    for (let i = 0; i < 19; i++) {
      const Q = new T.Group(),
        a = i * 2.4,
        l = 0.55 + (0.95 * ((i * 7) % 19)) / 19,
        b = 0.25 + 0.55 * (1 - ((i * 7) % 19) / 19) * 1.2
      Q.position.y = 0.8
      Q.rotation.y = a
      G.add(Q)
      const B = new T.Group()
      Q.add(B)
      stems.push([B, i * 0.7, 0.06 + 0.05 * l])
      const c = new T.QuadraticBezierCurve3(new T.Vector3(), new T.Vector3(0, l * 0.8, b * 0.15), new T.Vector3(0, l, b))
      add(new T.TubeGeometry(c, 10, 0.022, 6), M('#5a9a55'), 0, 0, 0, B)
      const m = add(leaf(), LT[i % 4], 0, l, b, B, 0.75 + b * 0.6, 0, 0)
      m.rotation.order = 'YXZ'
      m.scale.setScalar(0.72 + 0.28 * R())
    }
  }
  // ---- screens
  const lines = [
    'Checking tables...',
    '  orders            ok',
    '  customers         ok',
    '  revenue           changed',
    '',
    'amount was renamed to total',
    '1 query depends on it',
    '',
    'Fix drafted. Waiting for a person.',
  ]
  function drawLap(t) {
    const g = lapG,
      w = 1000,
      h = 580,
      c = t % 15
    g.fillStyle = '#fbfcff'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#1b2a52'
    g.fillRect(0, 0, w, 40)
    for (const [i, k] of ['#ff6b81', '#ffd84a', '#5fd38a'].entries()) {
      g.fillStyle = k
      g.beginPath()
      g.arc(24 + i * 24, 20, 7, 0, 7)
      g.fill()
    }
    g.fillStyle = '#fff'
    g.font = '600 20px "Bricolage Grotesque"'
    g.fillText('Projects', 110, 27)
    g.fillStyle = '#10192f'
    g.fillRect(24, 62, 500, 494)
    let n = Math.floor(c * 20)
    g.font = '19px ui-monospace,Menlo,Consolas,monospace'
    let y = 100,
      cx = 44
    for (const l of lines) {
      const q = l.slice(0, Math.max(0, n))
      n -= l.length + 3
      g.fillStyle = /changed|renamed/.test(l) ? '#ff9cc2' : /ok$/.test(l) ? '#7fe3a4' : '#dfe8ff'
      g.fillText(q, 44, y)
      if (n <= 0) {
        cx = 44 + g.measureText(q).width + 4
        break
      }
      y += 34
    }
    if (t % 1 < 0.55) {
      g.fillStyle = '#ffe45c'
      g.fillRect(cx, y - 17, 11, 21)
    }
    g.fillStyle = '#eef3ff'
    g.fillRect(548, 62, 428, 238)
    g.fillRect(548, 318, 428, 238)
    const e = Math.min(1, c / 6)
    g.strokeStyle = '#2450a8'
    g.lineWidth = 5
    g.lineJoin = 'round'
    g.beginPath()
    for (let x = 0; x <= e * 250; x += 5) {
      const Y = 235 - x * 0.3 - Math.sin(x / 17) * 18
      x ? g.lineTo(566 + x, Y) : g.moveTo(566, Y)
    }
    g.stroke()
    if (c > 6) {
      const f = Math.min(1, (c - 6) / 1.4)
      g.fillStyle = 'rgba(224,69,123,.32)'
      g.beginPath()
      g.moveTo(816, 176)
      g.lineTo(816 + 142 * f, 176 - 86 * f)
      g.lineTo(816 + 142 * f, 176 + 22 * f)
      g.fill()
    }
    for (let i = 0; i < 8; i++) {
      const v = 60 + 95 * Math.abs(Math.sin(i * 1.9 + 1)) + 14 * Math.sin(t * 1.3 + i * 1.4)
      g.fillStyle = i == 5 ? '#e0457b' : '#5b8def'
      g.fillRect(568 + i * 50, 538 - v, 34, v)
    }
    lap.needsUpdate = true
  }
  const chat = [
    ['hey, is this Joel?', 0],
    ['yes! hello :)', 1],
    ['we have a role...', 0],
    ["I'm listening", 1],
  ]
  function drawPho(t) {
    const g = phoG,
      c = t % 16,
      w = 400,
      h = 824
    g.fillStyle = '#eef4ff'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#2450a8'
    g.fillRect(0, 0, w, 120)
    g.fillStyle = '#fff'
    g.font = '700 36px "Bricolage Grotesque"'
    g.fillText('Say hi', 28, 92)
    g.font = '500 20px "Bricolage Grotesque"'
    g.fillText('9:41', 28, 38)
    chat.forEach(([m, me], i) => {
      const a = Math.min(1, Math.max(0, (c - 1 - i * 3) * 4))
      if (!a) return
      g.font = '500 28px "Bricolage Grotesque"'
      const q = g.measureText(m).width + 44,
        y = 160 + i * 92 + (1 - a) * 30
      g.globalAlpha = a
      g.fillStyle = me ? '#2fae72' : '#fff'
      g.beginPath()
      g.roundRect(me ? w - q - 20 : 20, y, q, 68, 26)
      g.fill()
      g.fillStyle = me ? '#fff' : '#1b2a52'
      g.fillText(m, (me ? w - q - 20 : 20) + 22, y + 43)
      g.globalAlpha = 1
    })
    g.fillStyle = '#fff'
    g.beginPath()
    g.roundRect(20, h - 90, w - 40, 62, 31)
    g.fill()
    pho.needsUpdate = true
  }
  // ---- dust
  const puffT = tex(128, 128, (g) => {
    const q = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    q.addColorStop(0, 'rgba(255,255,255,.55)')
    q.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = q
    g.fillRect(0, 0, 128, 128)
  })
  const ND = 130,
    dp = new Float32Array(ND * 3),
    ds = Array.from({ length: ND }, () => [rr(-7, 8), rr(0.3, 5), rr(-2.4, 4), R() * 6])
  const dg = new T.BufferGeometry()
  dg.setAttribute('position', new T.BufferAttribute(dp, 3))
  const dust = new T.Points(
    dg,
    new T.PointsMaterial({
      size: 0.05,
      map: puffT,
      transparent: true,
      depthWrite: false,
      color: '#fff6d8',
      opacity: 0.75,
    }),
  )
  dust.layers.set(1)
  S.add(dust)
  // ---- light
  const G = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' })
  G.shadowMap.enabled = true
  G.shadowMap.type = T.PCFShadowMap
  host.prepend(G.domElement)
  const cam = new T.PerspectiveCamera(33, 1, 0.5, 60)
  cam.layers.enable(1)
  const lamp = (n, rad) => {
    const l = new T.DirectionalLight(0xffffff, 1)
    l.castShadow = true
    l.shadow.mapSize.set(n, n)
    Object.assign(l.shadow.camera, { left: -13, right: 13, top: 11, bottom: -9, near: 1, far: 60 })
    l.shadow.bias = -0.0005
    l.shadow.normalBias = 0.04
    l.shadow.radius = rad
    S.add(l, l.target)
    l.target.position.set(0, 2, -1)
    return l
  }
  const sun = lamp(2048, 2),
    sky = lamp(2048, 2.5),
    hemi = new T.HemisphereLight('#dfeeff', '#c9a77c', 1)
  sky.position.set(-8, 14, 6)
  sky.castShadow = false
  S.add(hemi)
  const lapL = new T.PointLight('#a9c8ff', 0, 8, 1.6)
  lapL.position.set(0, 1.0, 2.7)
  S.add(lapL)
  const lanternL = new T.PointLight('#ffe0a3', 0, 10, 1.7)
  lanternL.position.set(-4.05, 0.62, -1.95)
  S.add(lanternL)
  const desk = new T.SpotLight('#ffe2b0', 0, 14, 1.15, 0.8, 1.2)
  desk.position.set(1, 4.45, -1.2)
  desk.target.position.set(0.6, 0, 0.6)
  desk.castShadow = true
  desk.shadow.mapSize.set(1024, 1024)
  desk.shadow.radius = 6
  desk.shadow.bias = -0.002
  S.add(desk, desk.target)
  let night = false
  function light() {
    const n = night
    sun.visible = !n
    sun.color.set('#fff1d6')
    sky.color.set(n ? '#6f8fe0' : '#eaf3ff')
    sky.intensity = n ? 0.22 : 1.25
    hemi.intensity = n ? 0.16 : 1.15
    hemi.color.set(n ? '#6b86d6' : '#e6f1ff')
    hemi.groundColor.set(n ? '#33254a' : '#d8c3a4')
    desk.intensity = n ? 75 : 0
    lapL.intensity = n ? 7 : 0
    lanternL.intensity = n ? 16 : 0
    lanternCoreMat.emissiveIntensity = n ? 3.0 : 0
    lanternFilMat.emissiveIntensity = n ? 2.6 : 0
    lanternRimGlow.visible = n
    lanternLedMat.emissiveIntensity = n ? 2.2 : 0
    strip.material.emissiveIntensity = n ? 3 : 0.25
    S.background = new T.Color(n ? '#1a2140' : '#c9d6d2')
    dust.visible = !n
  }
  // ---- finishing pass: plain, comic ink, or print dots
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 })
  const Q = new T.Scene(),
    qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const pm = new T.ShaderMaterial({
    uniforms: {
      c: { value: rt.texture },
      px: { value: new T.Vector2() },
      b: { value: 0 },
      k: { value: 1 },
      e: { value: 1 },
    },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D c;uniform vec2 px;uniform float b,k,e;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 enc(vec3 x){return mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));}
vec3 sat(vec3 x,float s){return mix(vec3(dot(x,vec3(.3,.59,.11))),x,s);}
void main(){vec2 u=v;
 vec3 x=texture2D(c,u).rgb;vec3 gl=vec3(0);for(int j=0;j<12;j++){float a=float(j)*2.4,r=3.+float(j)*2.2;gl+=max(texture2D(c,u+vec2(cos(a),sin(a))*r*px*k).rgb-1.6,0.);}x+=min(gl*.018,vec3(.35));x=sat(enc(aces(x*e)),1.04);x*=1.-.28*pow(length(v-.5)*1.25,3.);x+=(h(gl_FragCoord.xy+b)-.5)*.018;gl_FragColor=vec4(x,1.);}`,
  })
  Q.add(new T.Mesh(new T.PlaneGeometry(2, 2), pm))
  const V = (...a) => new T.Vector3(...a)
  const spots = []
  let foc = null,
    mix = 0,
    held = { p: V(), l: V() },
    hot = null
  const nar = () => cam.aspect < 1
  // where the camera stands for each object, leaving room for the words beside it (or under it on a phone)
  function view(id) {
    const n = nar(),
      A = things[id] || prints.find((q) => q.id === id)?.at
    if (A) {
      const [x, y, w, h] = A,
        d = n ? ((w * 1.32) / cam.aspect) * 0.94 : id === 'me' ? 5.9 : Math.max(h * 2.15, 3.9)
      if (n) return [V(x, y - d * 0.14, -3 + d), V(x, y - d * 0.14, -3)]
      const cx =
        id === 'me'
          ? x + 0.64 * d * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect
          : x + d * 0.27
      return [V(cx, y, -3 + d), V(cx, y, -3)]
    }
    const k = n ? (1.5 / Math.max(0.45, cam.aspect)) * 0.46 : 1,
      o = n ? 0 : 1
    const f = {
      laptop: [V(1.6 * o, 2.6, 0.1 + 5.6 * k), V(1.6 * o, n ? 0.65 : 1.35, -0.4)],
      notebook: [V(-4.35 + 1.5 * o, 3.6 * k, 1.3 + 3.7 * k), V(-4.35 + 1.5 * o, 0, n ? 1.95 : 1.3)],
      phone: [V(4.3 + 1.1 * o, 3 * k, 1.5 + 2.7 * k), V(4.3 + 1.1 * o, 0, n ? 1.95 : 1.5)],
      coffee: [V(-2.75 + 1.05 * o, n ? 2.0 * k : 1.85, -0.48 + 3.3 * k), V(-2.75 + 1.05 * o, n ? 0.2 : 0.72, -0.48)],
      tiles: [V(6.25 + 0.68 * o, n ? 2.15 * k : 1.85, 1.35 + 1.75 * k), V(6.25 + 0.68 * o, 0.05, n ? 1.68 : 1.35)],
    }[id]
    return f
  }
  const smooth = (x) => x * x * (3 - 2 * x)
  const pan = [0, 0],
    panVel = [0, 0]
  let dragging = false
  function panBounds() {
    const z = Math.min(25, Math.max(17, 10.2 / Math.max(0.42, cam.aspect)))
    const halfW = (z - 0.6) * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect
    return {
      z,
      halfW,
      minX: Math.min(0, -7.4 + halfW),
      maxX: Math.max(0, 9.2 - halfW),
      minY: -1.25,
      maxY: 1.35,
    }
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  let stepT = 0,
    spin = 0,
    swing = 0.02,
    sip = 0,
    shuf = 0
  function aimCam(t) {
    const dt = Math.min(0.06, Math.max(0, t - stepT)) || 0.016
    stepT = t
    const near = hot || foc,
      w = gust(t)
    spin += ((near === 'ultimate' ? 5 : 0) - spin) * (1 - Math.exp(-dt * 2.5))
    discSpin.rotation.z = spin > 0.02 ? discSpin.rotation.z - spin * dt : discSpin.rotation.z
    disc.rotation.y = 0.05 * Math.sin(t * 0.9)
    swing += ((near === 'travel' ? 0.075 : 0.018 * (0.5 + w)) - swing) * (1 - Math.exp(-dt * 3))
    camr.rotation.z = swing * Math.sin(t * 2.1)
    sip += ((near === 'coffee' ? 1 : 0) - sip) * (1 - Math.exp(-dt * 4))
    gCoffee.rotation.y = sip * 0.18 * Math.sin(t * 1.9)
    shuf += ((near === 'tiles' ? 1 : 0) - shuf) * (1 - Math.exp(-dt * 5))
    looseTiles.forEach(([g, y0, ry], i) => {
      g.rotation.y = ry + shuf * 0.11 * Math.sin(t * 3.2 + i * 1.7)
      g.position.y = y0 + shuf * 0.016 * Math.abs(Math.sin(t * 3.2 + i * 1.7))
    })
    mix += ((foc ? 1 : 0) - mix) * (1 - Math.exp(-dt * 5))
    if (foc) {
      const [p, l] = view(foc)
      const e = 1 - Math.exp(-dt * (mix < 0.1 ? 60 : 6))
      held.p.lerp(p, e)
      held.l.lerp(l, e)
    }
    const n = nar()
    const b = n ? panBounds() : null
    if (n && !foc) {
      if (!dragging) {
        pan[0] += panVel[0] * dt
        pan[1] += panVel[1] * dt
        const damp = Math.exp(-dt * 5.5)
        panVel[0] *= damp
        panVel[1] *= damp
        if (Math.abs(panVel[0]) < 0.01) panVel[0] = 0
        if (Math.abs(panVel[1]) < 0.01) panVel[1] = 0
      }
      pan[0] = clamp(pan[0], b.minX, b.maxX)
      pan[1] = clamp(pan[1], b.minY, b.maxY)
    } else if (!n) {
      const decay = Math.exp(-dt * 6)
      pan[0] *= decay
      pan[1] *= decay
      panVel[0] = panVel[1] = 0
    }
    const z = n ? b.z : 13.7 * Math.max(1, 1.6 / cam.aspect),
      hp = V(
        (n ? pan[0] * 1.06 : 0.45) + at[0] * 1.1 + 0.05 * Math.sin(t * 0.3),
        (n ? 4.35 + pan[1] * 0.75 : 4.7) - at[1] * 0.4,
        z - 0.6,
      ),
      hl = V((n ? pan[0] * 0.94 : 0) + at[0] * 0.12, n ? 3.25 + pan[1] * 0.4 : 2.95, -1),
      m = smooth(Math.min(1, mix * 1.005))
    cam.position.lerpVectors(hp, held.p, m)
    cam.lookAt(hl.lerp(held.l, m))
    cam.updateMatrixWorld()
    place()
  }
  function place() {
    for (const s of spots) {
      const q = s.a.clone().project(cam)
      s.b.style.transform = `translate(${(((q.x + 1) / 2) * vw).toFixed(1)}px,${(((1 - q.y) / 2) * vh).toFixed(1)}px) translate(-50%,-100%)`
    }
  }
  function go(id) {
    if (id === foc) return
    foc = id
    if (id && mix < 0.05) {
      const [u, l] = view(id)
      held.p.copy(u)
      held.l.copy(l)
    }
  }
  const stop = new AbortController(),
    on = (el, type, f) => el.addEventListener(type, f, { signal: stop.signal })
  function setHot(id) {
    if (id === hot) return
    hot = id
    onHover(id)
  }
  function wire() {
    const own = new Map()
    for (const p of prints) own.set(p.G, p.id)
    own.set(disc, 'ultimate')
    own.set(camr, 'travel')
    own.set(gLap, 'laptop')
    own.set(gNote, 'notebook')
    own.set(phone, 'phone')
    own.set(gCoffee, 'coffee')
    own.set(gTiles, 'tiles')
    const A = {
      laptop: V(0, 0.2, 2.05),
      notebook: V(-4.35, 0.75, 0.6),
      phone: V(4.3, 0.45, 0.6),
      coffee: V(-2.75, 1.55, -0.48),
      tiles: V(6.25, 0.28, 1.2),
    }
    for (const [i, q] of [...prints.map((p) => [p.id, p.at]), ...Object.entries(things)])
      A[i] = V(q[0], q[1] - q[3] / 2 + 0.1, -2.8)
    for (const b of labels.querySelectorAll('[data-id]')) spots.push({ a: A[b.dataset.id], b })
    const ray = new T.Raycaster(),
      hit = (e) => {
        ray.setFromCamera(new T.Vector2((e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2), cam)
        for (let o = ray.intersectObjects(S.children, true).find((h) => h.object.isMesh)?.object; o; o = o.parent)
          if (own.has(o)) return own.get(o)
        return null
      }
    let was = 0,
      dragId = null,
      startX = 0,
      startY = 0,
      lastX = 0,
      lastY = 0,
      lastMoveT = 0,
      moved = false,
      suppressClick = false,
      notifiedPan = false
    const C = G.domElement
    on(C, 'pointerdown', (e) => {
      if (foc || !e.isPrimary) return
      if (e.pointerType === 'mouse' && !nar()) return
      dragId = e.pointerId
      dragging = true
      moved = false
      startX = lastX = e.clientX
      startY = lastY = e.clientY
      lastMoveT = performance.now()
      panVel[0] = panVel[1] = 0
      C.setPointerCapture?.(dragId)
    })
    on(C, 'pointermove', (e) => {
      if (dragging && e.pointerId === dragId && !foc) {
        const dx = e.clientX - lastX,
          dy = e.clientY - lastY,
          now = performance.now(),
          dt = Math.max(0.008, (now - lastMoveT) / 1000)
        if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) > 8) {
          moved = true
          if (!notifiedPan) {
            notifiedPan = true
            onPan?.()
          }
        }
        if (moved && nar()) {
          const b = panBounds()
          const worldPerPx = (2 * b.halfW) / Math.max(1, vw)
          const mx = -dx * worldPerPx * 1.08
          const my = dy * worldPerPx * 0.65
          pan[0] = clamp(pan[0] + mx, b.minX, b.maxX)
          pan[1] = clamp(pan[1] + my, b.minY, b.maxY)
          panVel[0] = panVel[0] * 0.4 + (mx / dt) * 0.6
          panVel[1] = panVel[1] * 0.4 + (my / dt) * 0.6
        }
        lastX = e.clientX
        lastY = e.clientY
        lastMoveT = now
        return
      }
      const n = performance.now()
      if (foc || n - was < 50 || e.pointerType !== 'mouse') return
      was = n
      setHot(hit(e))
      C.style.cursor = hot ? 'pointer' : ''
    })
    const endDrag = (e) => {
      if (!dragging || e.pointerId !== dragId) return
      dragging = false
      dragId = null
      if (moved) {
        suppressClick = true
        setTimeout(() => (suppressClick = false), 80)
      }
    }
    on(C, 'pointerup', endDrag)
    on(C, 'pointercancel', endDrag)
    on(C, 'pointerleave', () => setHot(null))
    on(C, 'click', (e) => {
      if (suppressClick) return
      onPick(foc ? null : hit(e))
    })
    for (const p of prints)
      if (photos[p.id]) {
        const m = new Image()
        m.onload = () => {
          p.img = m
          paint(p)
        }
        m.src = photos[p.id]
      }
  }

  let vw,
    vh,
    aim = [0, 0],
    at = [0, 0]
  let cap = 1.5
  function size() {
    vw = innerWidth
    vh = innerHeight
    const pr = Math.min(devicePixelRatio || 1, cap)
    G.setPixelRatio(pr)
    G.setSize(vw, vh)
    const w = Math.round(vw * pr),
      h = Math.round(vh * pr)
    rt.setSize(w, h)
    pm.uniforms.px.value.set(1 / w, 1 / h)
    pm.uniforms.k.value = pr * Math.max(0.8, Math.min(1.3, vh / 900))
    cam.aspect = vw / vh
    cam.fov = cam.aspect < 1 ? 46 : 40
    cam.updateProjectionMatrix()
  }
  let last = -1
  const gust = (t) => 0.5 + 0.5 * Math.sin(t * 0.55) + 0.45 * Math.sin(t * 1.27 + 1) * Math.sin(t * 0.31)
  function tick(t) {
    const w = gust(t)
    for (const [g, o, a] of stems) {
      g.rotation.x = a * (0.35 + w) * Math.sin(t * 1.7 + o) * 0.8
      g.rotation.z = -a * (w * 1.5 + 0.3) + a * 0.9 * Math.sin(t * 2.1 + o * 1.3)
    }
    for (const [g, o, a] of flutter)
      g.rotation.x = -a * Math.max(0, w - 0.25) * (1 + 0.6 * Math.sin(t * 5 + o) + 0.3 * Math.sin(t * 9.3 + o))
    phones.rotation.z = 0.022 * Math.sin(t * 1.3) * (0.4 + w)
    {
      const [m, b] = page,
        p = m.geometry.attributes.position
      for (let i = 0; i < p.count; i++) {
        const u = Math.max(0, (b[i * 3] + 0.84) / 1.68 - 0.45)
        p.setY(i, b[i * 3 + 1] + u * u * Math.max(0, w - 0.3) * (0.5 + 0.22 * Math.sin(t * 6 + b[i * 3 + 2] * 2)))
      }
      p.needsUpdate = true
      m.geometry.computeVertexNormals()
    }
    const c = t % 16
    let bz = 0
    for (const q of [1, 7]) if (c > q && c < q + 0.55) bz = 1
    phone.rotation.y = -0.22 + bz * 0.018 * Math.sin(t * 95)
    phone.position.x = 4.3 + bz * 0.012 * Math.sin(t * 120)
    ds.forEach(([x, y, z, o], i) => {
      dp[i * 3] = x + Math.sin(t * 0.2 + o) * 0.7 - w * 0.3
      dp[i * 3 + 1] = y + Math.sin(t * 0.27 + o * 2) * 0.45
      dp[i * 3 + 2] = z + Math.cos(t * 0.17 + o) * 0.5
    })
    dg.attributes.position.needsUpdate = true
    sun.position.set(16, 8.2 + 0.25 * Math.sin(t * 0.11), 11.5 + 0.5 * Math.sin(t * 0.09))
    sun.intensity = 4.1 * (0.93 + 0.07 * Math.sin(t * 0.37))
    if (Math.floor(t * 12) !== last) {
      last = Math.floor(t * 12)
      drawLap(t)
      drawPho(t)
    }
    at[0] += (aim[0] - at[0]) * 0.05
    at[1] += (aim[1] - at[1]) * 0.05
    aimCam(t)
    pm.uniforms.b.value = Math.floor(t * 5) % 7
    pm.uniforms.e.value = night ? 1.2 : 1.04
    G.setRenderTarget(rt)
    G.render(S, cam)
    G.setRenderTarget(null)
    G.render(Q, qc)
  }

  let run = true,
    T0 = 0,
    prev = 0,
    raf = 0
  on(window, 'pointermove', (e) => {
    if (e.pointerType === 'mouse' && run) aim = [(e.clientX / vw) * 2 - 1, (e.clientY / vh) * 2 - 1]
  })
  on(window, 'resize', size)
  size()
  light()
  wire()
  // Drop the resolution on slower machines, rather than the frame rate.
  let slow = 0,
    seen = 0
  raf = requestAnimationFrame(function loop(n) {
    raf = requestAnimationFrame(loop)
    if (prev && n - prev < 400) {
      seen++
      slow += n - prev
      if (seen === 45) {
        if (slow / 45 > 25 && cap > 0.6) {
          cap = cap > 1 ? 1 : cap * 0.75
          size()
        }
        seen = slow = 0
      }
    }
    const d = Math.min(0.05, (n - prev) / 1000)
    prev = n
    if (run) T0 += d
    tick(T0 + 2)
  })
  return {
    go,
    setNight(v) {
      night = v
      light()
    },
    setRunning(v) {
      run = v
      if (!v) aim = [0, 0]
    },
    dispose() {
      cancelAnimationFrame(raf)
      stop.abort()
      S.traverse((o) => {
        o.geometry?.dispose()
        for (const m of [o.material].flat())
          if (m) {
            m.map?.dispose()
            m.dispose()
          }
      })
      rt.dispose()
      G.dispose()
      G.domElement.remove()
    },
  }
}
