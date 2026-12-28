// MdMedia.jsx
// Lets Markdown pages embed short looping videos with image syntax:
//   ![Description of the animation](/viz/name.mp4)
// A poster image with the same name (/viz/name.png) must sit beside the video.

import { useRef, useState } from 'react'

export default function MdMedia({ src, alt }) {
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)

  if (!src?.endsWith('.mp4')) return <img src={src} alt={alt} />

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function toggle() {
    if (ref.current.paused) ref.current.play()
    else ref.current.pause()
  }

  return (
    <span className="md-video">
      <video
        ref={ref}
        src={src}
        poster={src.replace(/\.mp4$/, '.png')}
        aria-label={alt}
        autoPlay={!reduceMotion}
        loop
        muted
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button type="button" className="md-video-toggle" onClick={toggle}>
        {playing ? 'Pause' : 'Play'}
      </button>
    </span>
  )
}
