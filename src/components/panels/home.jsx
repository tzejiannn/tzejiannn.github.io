// The Home page is a desk. Hover to see what something is, click to pick it up.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { THINGS } from '../../data/desk'
import { PLACES } from '../../data/places'

const PHOTOS = Object.fromEntries(THINGS.map(t => [t.id, t.photo]))
const PAGES = ['laptop', 'notebook', 'phone']
const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Home() {
  const host = useRef(null)
  const labels = useRef(null)
  const back = useRef(null)
  const scene = useRef(null)
  const [open, setOpen] = useState(null)
  const [hover, setHover] = useState(null)
  const [night, setNight] = useState(false)
  const [moving, setMoving] = useState(() => !prefersStill())
  const [status, setStatus] = useState('loading')
  const [photoIdx, setPhotoIdx] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const [panned, setPanned] = useState(false)
  const swipeX = useRef(null)

  const thing = THINGS.find(t => t.id === open)
  const gallery = thing?.photos?.length ? thing.photos : null
  const activeIdx = gallery ? Math.min(photoIdx, gallery.length - 1) : 0
  const activePhoto = gallery ? gallery[activeIdx] : null

  const pick = id => {
    setOpen(id)
    setPhotoIdx(0)
    setZoomed(false)
  }

  useEffect(() => {
    let gone = false
    import('../desk/scene')
      .then(async ({ mountDesk }) => {
        if (gone) return
        const desk = await mountDesk({
          host: host.current,
          labels: labels.current,
          photos: PHOTOS,
          places: PLACES,
          onHover: setHover,
          onPick: pick,
          onPan: () => setPanned(true),
        })
        if (gone) return desk.dispose()
        scene.current = desk
        setStatus('ready')
      })
      .catch(() => !gone && setStatus('failed')) // no WebGL, or the file didn't load
    return () => {
      gone = true
      scene.current?.dispose()
      scene.current = null
    }
  }, [])

  useEffect(() => {
    if (status !== 'ready') return
    scene.current.go(open)
    if (open) back.current.focus({ preventScroll: true })
  }, [open, status])
  useEffect(() => { scene.current?.setNight(night) }, [night, status])
  useEffect(() => { scene.current?.setRunning(moving) }, [moving, status])

  // The header sits outside this page, so its colours follow classes on the root element.
  useEffect(() => {
    const root = document.documentElement.classList
    root.add('at-desk')
    root.toggle('night', night && status !== 'failed')
    root.toggle('picked', Boolean(open))
    return () => root.remove('at-desk', 'night', 'picked')
  }, [night, open, status])

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        if (zoomed) setZoomed(false)
        else pick(null)
      } else if (gallery && gallery.length > 1) {
        if (e.key === 'ArrowRight') setPhotoIdx(i => (i + 1) % gallery.length)
        if (e.key === 'ArrowLeft') setPhotoIdx(i => (i - 1 + gallery.length) % gallery.length)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [gallery, zoomed])

  const stepPhoto = by => gallery && setPhotoIdx(i => (i + by + gallery.length) % gallery.length)
  const onTouchStart = e => {
    if (gallery && gallery.length > 1) swipeX.current = e.touches[0].clientX
  }
  const onTouchEnd = e => {
    if (swipeX.current == null) return
    const dx = e.changedTouches[0].clientX - swipeX.current
    swipeX.current = null
    if (Math.abs(dx) > 40) stepPhoto(dx < 0 ? 1 : -1)
  }

  return (
    <div className={`home ${status}`}>
      <div className="desk" ref={host} />
      <div className="hello">
        <h1>Hi, I'm Joel</h1>
        <p>{status === 'failed' ? 'I enjoy working with data to build reliable systems.' : 'This is my desk. Have a look around.'}</p>
      </div>

      <div className="labels" ref={labels}>
        {THINGS.map(t => (
          <button
            key={t.id}
            data-id={t.id}
            className={`${PAGES.includes(t.id) ? 'goes ' : ''}${hover === t.id ? 'on' : ''}`}
            onClick={() => pick(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {thing && (
        <section
          className={`card${gallery ? ' card-has-photos' : ''}${gallery && thing.layout === 'split' ? ' card-split' : ''}`}
          aria-live="polite"
        >
          <div className="card-copy">
            <div className="card-top">
              <h2>{thing.title}</h2>
              <p>{thing.text}</p>
              {thing.more && <p>{thing.more}</p>}
            </div>

            {thing.summary && (
              <div className="card-summary">
                {Array.isArray(thing.summary) ? (
                  thing.summary.map((line, idx) => <p key={idx}>{line}</p>)
                ) : (
                  <p>{thing.summary}</p>
                )}
              </div>
            )}

            {!(gallery && thing.layout === 'split') && activePhoto && (
              <figure className="card-gallery" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                <button
                  type="button"
                  className="card-photo-btn"
                  onClick={() => setZoomed(true)}
                  aria-label="View larger photo"
                >
                  <img src={activePhoto.src} alt={activePhoto.caption || thing.title} />
                </button>
                <div className="card-gallery-bar">
                  <figcaption>{activePhoto.caption || ''}</figcaption>
                  {gallery.length > 1 && (
                    <div className="card-gallery-nav">
                      <button type="button" onClick={() => stepPhoto(-1)} aria-label="Previous photo">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                          <path d="M8.75 3.25L5 7l3.75 3.75" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      <span className="card-gallery-count">{activeIdx + 1} / {gallery.length}</span>
                      <button type="button" onClick={() => stepPhoto(1)} aria-label="Next photo">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                          <path d="M5.25 3.25L9 7l-3.75 3.75" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              </figure>
            )}
            <div className="card-actions">
              {thing.to && <Link className="pill solid" to={thing.to}>{thing.action}</Link>}
              {thing.href && (
                <a className="pill solid" href={thing.href} target="_blank" rel="noreferrer">
                  {thing.action} ↗
                </a>
              )}
              <button className="pill" ref={back} onClick={() => pick(null)}>Back to the desk</button>
            </div>
          </div>

          {gallery && thing.layout === 'split' && activePhoto && (
            <figure className="card-gallery card-gallery-side" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <button
                type="button"
                className="card-photo-btn"
                onClick={() => setZoomed(true)}
                aria-label="View larger photo"
              >
                <img src={activePhoto.src} alt={activePhoto.caption || thing.title} />
              </button>
              {(activePhoto.caption || gallery.length > 1) && (
                <div className="card-gallery-bar">
                  <figcaption>{activePhoto.caption || ''}</figcaption>
                  {gallery.length > 1 && (
                    <div className="card-gallery-nav">
                      <button type="button" onClick={() => stepPhoto(-1)} aria-label="Previous photo">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                          <path d="M8.75 3.25L5 7l3.75 3.75" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      <span className="card-gallery-count">{activeIdx + 1} / {gallery.length}</span>
                      <button type="button" onClick={() => stepPhoto(1)} aria-label="Next photo">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                          <path d="M5.25 3.25L9 7l-3.75 3.75" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </figure>
          )}
        </section>
      )}

      {zoomed && activePhoto && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setZoomed(false)}>
          <div className="lightbox-inner" onClick={e => e.stopPropagation()} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <img src={activePhoto.src} alt={activePhoto.caption || thing.title} />
            <div className="lightbox-bar">
              <span>{activePhoto.caption || ''}</span>
              <div className="lightbox-actions">
                {gallery.length > 1 && (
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

      {status === 'ready' && !open && (
        <>
          {!panned && (
            <div className="pan-hint" aria-hidden="true">
              <span>← Drag to look around · Tap to pick up →</span>
            </div>
          )}
          <div className="desk-controls">
            <button className="pill" onClick={() => setNight(n => !n)}>{night ? 'Daytime' : 'Evening'}</button>
            <button className="pill" onClick={() => setMoving(m => !m)}>{moving ? 'Pause' : 'Play'}</button>
          </div>
        </>
      )}
    </div>
  )
}
