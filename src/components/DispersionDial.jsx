import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { dispersion } from '../lib/dispersion.js'

const nearest = (angle) =>
  dispersion.reduce((best, panel, i) => (Math.abs(panel.angle - angle) < Math.abs(dispersion[best].angle - angle) ? i : best), 0)

/** Turn the static field and see the computed spin wave dispersion for that angle. */
export function DispersionDial() {
  const [index, setIndex] = useState(5)
  const dial = useRef(null)
  const panel = dispersion[index]
  const at = (value) => `${((value - panel.min) / (panel.max - panel.min)) * 100}%`

  const turn = (event) => {
    const box = dial.current.getBoundingClientRect()
    const x = event.clientX - box.left - box.width * 0.12
    const y = box.bottom - box.height * 0.12 - event.clientY
    setIndex(nearest((Math.atan2(Math.max(0, y), Math.max(0, x)) * 180) / Math.PI))
  }
  const point = (angle, r) => {
    const a = (angle * Math.PI) / 180
    return [24 + Math.cos(a) * r, 176 - Math.sin(a) * r]
  }

  return (
    <div className="dispersion">
      <div className="dispersion-control">
        <svg
          ref={dial}
          viewBox="0 0 200 200"
          aria-hidden="true"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            turn(event)
          }}
          onPointerMove={(event) => event.buttons && turn(event)}
        >
          <path d={`M ${point(0, 128)} A 128 128 0 0 0 ${point(90, 128)}`} className="dial-arc" />
          <path d="M 24 176 H 186" className="dial-arc" />
          {dispersion.map(({ angle }, i) => {
            const [x, y] = point(angle, 128)
            return <circle key={angle} cx={x} cy={y} r={i === index ? 7 : 4} className={i === index ? 'is-on' : ''} />
          })}
          <g className="dial-field" style={{ transform: `rotate(${-panel.angle}deg)` }}>
            <path d="M 24 176 H 104" className="dial-needle" />
            <path d="M 122 176 L 100 166 V 186 Z" className="dial-head" />
          </g>
        </svg>
        <label>
          <span>
            Static field angle{' '}
            <b>
              <i className="math">φ</i> = {panel.angle}°
            </b>
          </span>
          <input
            type="range"
            min="0"
            max={dispersion.length - 1}
            value={index}
            aria-valuetext={`${panel.angle} degrees`}
            onChange={(event) => setIndex(Number(event.target.value))}
          />
        </label>
      </div>
      <div className="dispersion-plot">
        <div className="plot-y" aria-hidden="true">
          {[6, 5, 4, 3].map((f) => (
            <span key={f}>{f}</span>
          ))}
          <em>
            <i className="math">f</i> (GHz)
          </em>
        </div>
        <div className="plot-image">
          <AnimatePresence initial={false}>
            <motion.img
              key={panel.angle}
              src={`/figures/dispersion-${panel.angle}.webp`}
              width="1092"
              height="591"
              alt={`Computed YIG spin wave dispersion at a field angle of ${panel.angle} degrees: a bright curve with its minimum near 4.2 GHz.`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            />
          </AnimatePresence>
        </div>
        <div className="plot-x" aria-hidden="true">
          {panel.ticks.map((tick) => (
            <span key={tick} style={{ left: at(tick) }}>
              {String(tick).replace('-', '−')}
            </span>
          ))}
          <em>
            <i className="math">k</i> × <i className="math">dz</i> {panel.scale}
          </em>
        </div>
      </div>
    </div>
  )
}
