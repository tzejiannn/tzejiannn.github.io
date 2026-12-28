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
  const thing = THINGS.find(t => t.id === open)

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
          onPick: setOpen,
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
    const close = e => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])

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
            onClick={() => setOpen(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {thing && (
        <section className="card" aria-live="polite">
          <h2>{thing.title}</h2>
          <p>{thing.text}</p>
          {thing.more && <p>{thing.more}</p>}
          <div className="card-actions">
            {thing.to && <Link className="pill solid" to={thing.to}>{thing.action}</Link>}
            <button className="pill" ref={back} onClick={() => setOpen(null)}>Back to the desk</button>
          </div>
        </section>
      )}

      {status === 'ready' && !open && (
        <div className="desk-controls">
          <button className="pill" onClick={() => setNight(n => !n)}>{night ? 'Daytime' : 'Evening'}</button>
          <button className="pill" onClick={() => setMoving(m => !m)}>{moving ? 'Pause' : 'Play'}</button>
        </div>
      )}
    </div>
  )
}
