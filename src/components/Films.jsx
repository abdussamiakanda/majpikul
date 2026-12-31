import { useEffect, useRef, useState } from 'react'
import { useInView } from 'motion/react'
import { PiArrowClockwiseBold, PiPauseBold, PiPlayBold } from 'react-icons/pi'

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const Film = ({ name, label, ...rest }) => (
  <video src={`/video/${name}.mp4`} poster={`/video/${name}.jpg`} muted playsInline preload="none" aria-label={label} {...rest} />
)

/** The two single-particle simulations, started together so the faster one shows. */
export function ReversalRace({ captions }) {
  const group = useRef(null)
  const seen = useInView(group, { once: true, amount: 0.5 })
  const [done, setDone] = useState({})

  const start = () => {
    setDone({})
    group.current.querySelectorAll('video').forEach((video) => {
      video.currentTime = 0
      video.play().catch(() => {})
    })
  }
  useEffect(() => {
    if (seen && !still()) start()
  }, [seen])

  const lanes = [
    ['linear-chirp', 'Linear chirp', captions[0]],
    ['cosine-chirp', 'Cosine chirp', captions[1]],
  ]
  return (
    <div className="films" ref={group}>
      {lanes.map(([name, title, text]) => (
        <figure key={name}>
          <div className="film film-light">
            <Film name={name} label={`Simulation: ${title}`} onEnded={() => setDone((d) => ({ ...d, [name]: true }))} />
            <span className={done[name] ? 'film-tag is-done' : 'film-tag'}>{done[name] ? 'Finished' : title}</span>
          </div>
          <figcaption>{text}</figcaption>
        </figure>
      ))}
      <button type="button" className="button" onClick={start}>
        <PiArrowClockwiseBold aria-hidden="true" /> Run both again
      </button>
    </div>
  )
}

function Loop({ name, caption }) {
  const box = useRef(null)
  const visible = useInView(box, { amount: 0.3 })
  const [playing, setPlaying] = useState(() => !still())

  useEffect(() => {
    const video = box.current.querySelector('video')
    if (visible && playing) video.play().catch(() => {})
    else video.pause()
  }, [visible, playing])

  return (
    <figure>
      <div className="film" ref={box}>
        <Film name={name} label={`Simulation: ${caption}`} loop />
        <button type="button" className="icon-button" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <PiPauseBold /> : <PiPlayBold />}
        </button>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

export function ThermalFilms({ captions }) {
  return (
    <div className="films">
      <Loop name="thermal" caption={captions[0]} />
      <Loop name="thermal-microwave" caption={captions[1]} />
    </div>
  )
}
