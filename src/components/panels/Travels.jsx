// The full-screen interactive map with smooth damped zoom, drag momentum, and counter-scaled icons.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BOX, HOME_SIZE, ICON_SIZE, drawMap } from '../map/usMap'
import { iconURL } from '../map/icons'
import { PARKS, PLACES } from '../../data/places'

const MIN_ZOOM = 1
const MAX_ZOOM = 2.4

const percent = ([x, y]) => ({
  left: `${((x + BOX.left) / BOX.w) * 100}%`,
  top: `${((y + BOX.top) / BOX.h) * 100}%`,
})

const HOME = PLACES.find(p => p.home)

// A curve from Santa Barbara to a stop, bending upwards.
function route(to) {
  const [[x1, y1], [x2, y2]] = [HOME.at, to.at]
  const far = Math.hypot(x2 - x1, y2 - y1)
  const lift = Math.min(150, far * 0.32)
  return `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - lift} ${x2} ${y2}`
}

// Normalise a stop's `photo` (string) or `photos` (array of strings or { src, caption }) into a list.
function getPhotos(place) {
  if (!place) return []
  if (Array.isArray(place.photos) && place.photos.length) {
    return place.photos.map(item => (typeof item === 'string' ? { src: item } : item))
  }
  return place.photo ? [{ src: place.photo }] : []
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

export default function Travels() {
  const canvas = useRef(null)
  const viewport = useRef(null)
  const mapEl = useRef(null)
  const [params, setParams] = useSearchParams()
  const [hover, setHover] = useState(null)
  const [broken, setBroken] = useState({})
  const [photoIdx, setPhotoIdx] = useState(0)
  const [zoomed, setZoomed] = useState(false)

  // Minimal UI state for buttons/cursor; continuous animation runs directly on DOM at 60fps.
  const [zoomUi, setZoomUi] = useState({ in: false, atMax: false })
  const [dragging, setDragging] = useState(false)

  const curRef = useRef({ scale: 1, x: 0, y: 0 })
  const tgtRef = useRef({ scale: 1, x: 0, y: 0 })
  const velRef = useRef({ x: 0, y: 0 })
  const rafRef = useRef(0)
  const lastFrameRef = useRef(0)
  const pointers = useRef(new Map())
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    suppressClick: false,
  })
  const pinchRef = useRef({ dist: 0, midX: 0, midY: 0 })

  const i = PLACES.findIndex(p => p.id === params.get('stop'))
  const place = PLACES[i]
  const to = PLACES.find(p => p.id === hover) ?? place

  const photos = getPhotos(place)
  const activeIdx = photos.length ? Math.min(photoIdx, photos.length - 1) : 0
  const activePhoto = photos[activeIdx] ?? null
  const photoKey = place && activePhoto ? `${place.id}:${activePhoto.src}` : ''

  const clampPose = useCallback((scale, x, y) => {
    const s = clamp(scale, MIN_ZOOM, MAX_ZOOM)
    const m = mapEl.current
    if (!m || s <= 1.001) return { scale: 1, x: 0, y: 0 }
    const maxX = (m.offsetWidth * (s - 1)) / 2
    const maxY = (m.offsetHeight * (s - 1)) / 2
    return { scale: s, x: clamp(x, -maxX, maxX), y: clamp(y, -maxY, maxY) }
  }, [])

  const paintDom = useCallback((pose) => {
    const m = mapEl.current
    if (!m) return
    const iconScale = Math.pow(pose.scale, -0.62)
    const labelScale = Math.pow(pose.scale, -0.82)
    m.style.transform = `translate3d(${pose.x.toFixed(2)}px, ${pose.y.toFixed(2)}px, 0) scale(${pose.scale.toFixed(4)})`
    m.style.setProperty('--icon-scale', iconScale.toFixed(4))
    m.style.setProperty('--label-scale', labelScale.toFixed(4))
  }, [])

  const syncUi = useCallback((scale) => {
    const isIn = scale > 1.01
    const atMax = scale >= MAX_ZOOM - 0.02
    setZoomUi(prev => (prev.in === isIn && prev.atMax === atMax ? prev : { in: isIn, atMax }))
  }, [])

  const kickAnim = useCallback(() => {
    if (rafRef.current) return
    lastFrameRef.current = performance.now()

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastFrameRef.current) / 1000))
      lastFrameRef.current = now

      // Apply inertial coasting velocity after drag release
      const v = velRef.current
      if (!dragRef.current.active && pointers.current.size < 2 && (Math.abs(v.x) > 4 || Math.abs(v.y) > 4)) {
        const nextTgt = clampPose(tgtRef.current.scale, tgtRef.current.x + v.x * dt, tgtRef.current.y + v.y * dt)
        tgtRef.current = nextTgt
        const friction = Math.exp(-dt * 7.5)
        v.x *= friction
        v.y *= friction
        if (Math.abs(v.x) < 4) v.x = 0
        if (Math.abs(v.y) < 4) v.y = 0
      }

      const cur = curRef.current
      const tgt = tgtRef.current
      // Snappy during active drag/pinch, silky smooth glide during wheel/button/reset
      const rate = dragRef.current.active || pointers.current.size === 2 ? 28 : 11
      const alpha = 1 - Math.exp(-dt * rate)

      cur.scale += (tgt.scale - cur.scale) * alpha
      cur.x += (tgt.x - cur.x) * alpha
      cur.y += (tgt.y - cur.y) * alpha

      const settled =
        Math.abs(tgt.scale - cur.scale) < 0.0004 &&
        Math.abs(tgt.x - cur.x) < 0.08 &&
        Math.abs(tgt.y - cur.y) < 0.08 &&
        Math.abs(v.x) === 0 &&
        Math.abs(v.y) === 0

      if (settled) {
        cur.scale = tgt.scale
        cur.x = tgt.x
        cur.y = tgt.y
        paintDom(cur)
        rafRef.current = 0
        return
      }

      paintDom(cur)
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [clampPose, paintDom])

  const zoomAt = useCallback((factor, clientX, clientY) => {
    const vp = viewport.current
    const t = tgtRef.current
    const nextScale = clamp(t.scale * factor, MIN_ZOOM, MAX_ZOOM)
    velRef.current = { x: 0, y: 0 }
    if (!vp) {
      tgtRef.current = clampPose(nextScale, 0, 0)
    } else {
      const rect = vp.getBoundingClientRect()
      const px = clientX - (rect.left + rect.width / 2)
      const py = clientY - (rect.top + rect.height / 2)
      const r = nextScale / t.scale
      const nx = px - (px - t.x) * r
      const ny = py - (py - t.y) * r
      tgtRef.current = clampPose(nextScale, nx, ny)
    }
    syncUi(tgtRef.current.scale)
    kickAnim()
  }, [clampPose, kickAnim, syncUi])

  const zoomByButton = useCallback((factor) => {
    const vp = viewport.current
    if (!vp) return
    const rect = vp.getBoundingClientRect()
    zoomAt(factor, rect.left + rect.width / 2, rect.top + rect.height / 2)
  }, [zoomAt])

  const resetZoom = useCallback(() => {
    velRef.current = { x: 0, y: 0 }
    tgtRef.current = { scale: 1, x: 0, y: 0 }
    syncUi(1)
    kickAnim()
  }, [kickAnim, syncUi])

  const show = id => {
    setPhotoIdx(0)
    setZoomed(false)
    setParams(id ? { stop: id } : {}, { replace: true })
  }
  const step = by => show(PLACES[(i + by + PLACES.length) % PLACES.length].id)
  const stepPhoto = by => photos.length > 1 && setPhotoIdx(idx => (idx + by + photos.length) % photos.length)

  useEffect(() => {
    const c = canvas.current
    drawMap(c.getContext('2d'), c.width, c.height, PLACES)
    paintDom(curRef.current)
    return () => cancelAnimationFrame(rafRef.current)
  }, [paintDom])

  // Match the top bar paper background while on the full-screen map.
  useEffect(() => {
    const root = document.documentElement.classList
    root.add('at-travels')
    return () => root.remove('at-travels')
  }, [])

  // Re-clamp pan bounds when the window resizes.
  useEffect(() => {
    const onResize = () => {
      tgtRef.current = clampPose(tgtRef.current.scale, tgtRef.current.x, tgtRef.current.y)
      curRef.current = clampPose(curRef.current.scale, curRef.current.x, curRef.current.y)
      paintDom(curRef.current)
      syncUi(tgtRef.current.scale)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [clampPose, paintDom, syncUi])

  // Wheel / trackpad pinch zoom toward cursor.
  useEffect(() => {
    const vp = viewport.current
    if (!vp) return
    const onWheel = e => {
      e.preventDefault()
      const sensitivity = e.ctrlKey ? 0.009 : 0.0024
      const factor = Math.exp(-clamp(e.deltaY, -140, 140) * sensitivity)
      zoomAt(factor, e.clientX, e.clientY)
    }
    vp.addEventListener('wheel', onWheel, { passive: false })
    return () => vp.removeEventListener('wheel', onWheel)
  }, [zoomAt])

  // Keyboard shortcuts: Escape closes lightbox/polaroid, +/- zooms, 0 resets, arrows step stops.
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        if (zoomed) setZoomed(false)
        else setParams({}, { replace: true })
      } else if (e.key === '=' || e.key === '+') {
        zoomByButton(1.35)
      } else if (e.key === '-') {
        zoomByButton(1 / 1.35)
      } else if (e.key === '0') {
        resetZoom()
      } else if (place && !zoomed) {
        if (e.key === 'ArrowRight') setParams({ stop: PLACES[(i + 1) % PLACES.length].id }, { replace: true })
        if (e.key === 'ArrowLeft') setParams({ stop: PLACES[(i - 1 + PLACES.length) % PLACES.length].id }, { replace: true })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [i, place, zoomed, setParams, zoomByButton, resetZoom])

  // Pointer drag-to-pan (when zoomed in) + two-finger pinch-to-zoom on touchscreens.
  const onPointerDown = e => {
    if (e.button && e.button !== 0) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    velRef.current = { x: 0, y: 0 }

    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinchRef.current = {
        dist: Math.hypot(b.x - a.x, b.y - a.y) || 1,
        midX: (a.x + b.x) / 2,
        midY: (a.y + b.y) / 2,
      }
      dragRef.current.active = false
      dragRef.current.moved = true
      setDragging(false)
      return
    }

    if (tgtRef.current.scale > 1.001) {
      dragRef.current = {
        active: true,
        moved: false,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        lastT: performance.now(),
        suppressClick: false,
      }
      setDragging(true)
    }
  }

  const onPointerMove = e => {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })

    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      const dist = Math.hypot(b.x - a.x, b.y - a.y) || 1
      const midX = (a.x + b.x) / 2
      const midY = (a.y + b.y) / 2
      const factor = dist / pinchRef.current.dist
      const dx = midX - pinchRef.current.midX
      const dy = midY - pinchRef.current.midY
      pinchRef.current = { dist, midX, midY }

      const vp = viewport.current
      const t = tgtRef.current
      const nextScale = clamp(t.scale * factor, MIN_ZOOM, MAX_ZOOM)
      const rect = vp.getBoundingClientRect()
      const px = midX - (rect.left + rect.width / 2)
      const py = midY - (rect.top + rect.height / 2)
      const r = nextScale / t.scale
      const nx = px - (px - t.x) * r + dx
      const ny = py - (py - t.y) * r + dy
      tgtRef.current = clampPose(nextScale, nx, ny)
      syncUi(tgtRef.current.scale)
      kickAnim()
      return
    }

    const d = dragRef.current
    if (!d.active) return
    if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 6) {
      d.moved = true
    }
    const now = performance.now()
    const dt = Math.max(0.008, (now - d.lastT) / 1000)
    if (d.moved) {
      const dx = e.clientX - d.lastX
      const dy = e.clientY - d.lastY
      const t = tgtRef.current
      tgtRef.current = clampPose(t.scale, t.x + dx, t.y + dy)
      velRef.current = {
        x: velRef.current.x * 0.45 + (dx / dt) * 0.55,
        y: velRef.current.y * 0.45 + (dy / dt) * 0.55,
      }
      kickAnim()
    }
    d.lastX = e.clientX
    d.lastY = e.clientY
    d.lastT = now
  }

  const endPointer = e => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinchRef.current.dist = 0
    if (dragRef.current.active) {
      const wasMoved = dragRef.current.moved
      dragRef.current.active = false
      setDragging(false)
      if (wasMoved) {
        dragRef.current.suppressClick = true
        kickAnim()
        setTimeout(() => { dragRef.current.suppressClick = false }, 80)
      }
    }
  }

  const onDoubleClick = e => {
    if (e.target.closest('.stop')) return
    if (tgtRef.current.scale > 1.3) resetZoom()
    else zoomAt(1.85, e.clientX, e.clientY)
  }

  const onStopClick = id => {
    if (dragRef.current.suppressClick) return
    show(id === place?.id ? null : id)
  }

  const onBlankClick = e => {
    if (dragRef.current.suppressClick) return
    if (e.target === e.currentTarget && place) show(null)
  }

  return (
    <div className="travels-full">
      <div className="travels-badge" aria-hidden="true">
        <h1>Around the Americas</h1>
        <p>{PARKS} national parks · scroll to zoom · pick any stop</p>
      </div>

      <div className="map-zoom-controls" aria-label="Map zoom controls">
        <button
          type="button"
          className="pill"
          onClick={() => zoomByButton(1.4)}
          disabled={zoomUi.atMax}
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          className="pill"
          onClick={() => zoomByButton(1 / 1.4)}
          disabled={!zoomUi.in}
          aria-label="Zoom out"
        >
          −
        </button>
        {zoomUi.in && (
          <button type="button" className="pill map-reset" onClick={resetZoom}>
            Reset
          </button>
        )}
      </div>

      <div
        className={`map-viewport${zoomUi.in ? ' zoomed' : ''}${dragging ? ' dragging' : ''}`}
        ref={viewport}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onDoubleClick={onDoubleClick}
        onClick={onBlankClick}
      >
        <div
          className="map"
          ref={mapEl}
          style={{ aspectRatio: `${BOX.w} / ${BOX.h}` }}
          onClick={onBlankClick}
        >
          <canvas
            ref={canvas}
            width={Math.round(BOX.w * 2.5)}
            height={Math.round(BOX.h * 2.5)}
            aria-hidden="true"
            onClick={() => !dragRef.current.suppressClick && place && show(null)}
          />
          {to && !to.home && (
            <svg key={to.id} viewBox={`${-BOX.left} ${-BOX.top} ${BOX.w} ${BOX.h}`} aria-hidden="true">
              <mask id="so-far" maskUnits="userSpaceOnUse" x={-BOX.left} y={-BOX.top} width={BOX.w} height={BOX.h}>
                <path className="route-reveal" d={route(to)} pathLength="1" />
              </mask>
              <g mask="url(#so-far)">
                <path className="route route-edge" d={route(to)} />
                <path className="route" d={route(to)} />
              </g>
            </svg>
          )}
          {PLACES.map(p => (
            <button
              key={p.id}
              className={`stop${p.home ? ' home-stop' : ''}`}
              style={{ ...percent(p.at), width: `${((p.home ? HOME_SIZE : ICON_SIZE) / BOX.w) * 100}%` }}
              aria-label={p.name}
              aria-pressed={p === place}
              onClick={() => onStopClick(p.id)}
              onPointerEnter={e => e.pointerType === 'mouse' && setHover(p.id)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(p.id)}
              onBlur={() => setHover(null)}
            >
              <img src={iconURL(p.icon, p.home ? 260 : 160)} alt="" draggable={false} />
              <span className={p === to ? 'on' : ''}>{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      {place && (
        <figure className="polaroid" key={place.id} aria-live="polite">
          {activePhoto && !broken[photoKey] ? (
            <button
              type="button"
              className="polaroid-photo-btn"
              onClick={() => setZoomed(true)}
              aria-label={`View ${place.name} photo larger`}
            >
              <img
                className="polaroid-photo"
                src={activePhoto.src}
                alt={activePhoto.caption || place.name}
                onError={() => setBroken(b => ({ ...b, [photoKey]: true }))}
              />
            </button>
          ) : (
            <div className="polaroid-photo empty"><img src={iconURL(place.icon, 320)} alt="" /></div>
          )}
          <figcaption>
            <strong>{place.name}</strong>
            {place.park && <span>National park</span>}
            {(activePhoto?.caption || place.note) && <p>{activePhoto?.caption || place.note}</p>}
          </figcaption>
          {photos.length > 1 && (
            <div className="polaroid-photos">
              <button type="button" onClick={() => stepPhoto(-1)}>‹ Photo</button>
              <span>{activeIdx + 1} / {photos.length}</span>
              <button type="button" onClick={() => stepPhoto(1)}>Photo ›</button>
            </div>
          )}
          <div className="polaroid-nav">
            <button type="button" onClick={() => step(-1)}>Previous</button>
            <button type="button" onClick={() => step(1)}>Next</button>
            <button type="button" onClick={() => show(null)}>Close</button>
          </div>
        </figure>
      )}

      {zoomed && activePhoto && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setZoomed(false)}>
          <div className="lightbox-inner" onClick={e => e.stopPropagation()}>
            <img src={activePhoto.src} alt={activePhoto.caption || place.name} />
            <div className="lightbox-bar">
              <span>{place.name}{activePhoto.caption ? ` — ${activePhoto.caption}` : ''}</span>
              <div className="lightbox-actions">
                {photos.length > 1 && (
                  <>
                    <button type="button" className="pill" onClick={() => stepPhoto(-1)}>Prev</button>
                    <button type="button" className="pill" onClick={() => stepPhoto(1)}>Next</button>
                  </>
                )}
                <button type="button" className="pill" onClick={() => setZoomed(false)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
