// The full-size map. Every icon opens its photo.
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BOX, HOME_SIZE, ICON_SIZE, drawMap } from '../map/usMap'
import { iconURL } from '../map/icons'
import { PARKS, PLACES } from '../../data/places'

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

export default function Travels() {
  const canvas = useRef(null)
  const scroller = useRef(null)
  const [params, setParams] = useSearchParams()
  const [hover, setHover] = useState(null)
  const [broken, setBroken] = useState({})
  const i = PLACES.findIndex(p => p.id === params.get('stop'))
  const place = PLACES[i]

  const to = PLACES.find(p => p.id === hover) ?? place

  const show = id => setParams(id ? { stop: id } : {}, { replace: true })
  const step = by => show(PLACES[(i + by + PLACES.length) % PLACES.length].id)

  useEffect(() => {
    const c = canvas.current
    drawMap(c.getContext('2d'), c.width, c.height, PLACES)
  }, [])

  // On a phone the map is wider than the screen, so bring the stop into view.
  useEffect(() => {
    const el = scroller.current
    if (!place || el.scrollWidth <= el.clientWidth) return
    const x = ((place.at[0] + BOX.left) / BOX.w) * el.scrollWidth - el.clientWidth / 2
    el.scrollTo({ left: x, behavior: 'smooth' })
  }, [place])

  useEffect(() => {
    const close = e => e.key === 'Escape' && setParams({}, { replace: true })
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [setParams])

  return (
    <div className="wrap page travels">
      <h1 className="big">Around the Americas</h1>
      <p className="travels-lead">
        I spent a semester in Santa Barbara, and this is everywhere I got to on that side of the world, including {PARKS} national parks. Pick a stop.
      </p>
      <div className="map-area">
        <div className="map-scroll" ref={scroller}>
          <div className="map" style={{ aspectRatio: `${BOX.w} / ${BOX.h}` }}>
            <canvas ref={canvas} width={BOX.w * 2} height={BOX.h * 2} aria-hidden="true" />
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
                onClick={() => show(p === place ? null : p.id)}
                onPointerEnter={e => e.pointerType === 'mouse' && setHover(p.id)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(p.id)}
                onBlur={() => setHover(null)}
              >
                <img src={iconURL(p.icon, p.home ? 260 : 160)} alt="" />
                <span className={p === to ? 'on' : ''}>{p.name}</span>
              </button>
            ))}
          </div>
        </div>
        {place && (
          <figure className="polaroid" key={place.id} aria-live="polite">
            {place.photo && !broken[place.id] ? (
              <img
                className="polaroid-photo"
                src={place.photo}
                alt={place.name}
                onError={() => setBroken(b => ({ ...b, [place.id]: true }))}
              />
            ) : (
              <div className="polaroid-photo empty"><img src={iconURL(place.icon, 320)} alt="" /></div>
            )}
            <figcaption>
              <strong>{place.name}</strong>
              {place.park && <span>National park</span>}
              {place.note && <p>{place.note}</p>}
            </figcaption>
            <div className="polaroid-nav">
              <button onClick={() => step(-1)}>Previous</button>
              <button onClick={() => step(1)}>Next</button>
              <button onClick={() => show(null)}>Close</button>
            </div>
          </figure>
        )}
      </div>
    </div>
  )
}
