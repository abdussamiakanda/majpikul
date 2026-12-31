import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react'
import home from '../../content/home.yml'
import { useCanvas } from '../lib/useCanvas.js'
import { Stretch } from './Stretch.jsx'

const stops = home.timeline ?? []

const HOT = [255, 74, 28]
const COLD = [118, 128, 170]
const mix = (t) => `rgb(${HOT.map((h, i) => Math.round(COLD[i] + (h - COLD[i]) * t)).join()})`
const clamp = (v) => Math.max(0, Math.min(1, v))

function arrow(ctx, size, angle) {
  ctx.rotate(angle)
  ctx.lineWidth = size * 0.17
  ctx.beginPath()
  ctx.moveTo(0, size / 2)
  ctx.lineTo(0, -size * 0.12)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(0, -size / 2)
  ctx.lineTo(size * 0.27, -size * 0.04)
  ctx.lineTo(-size * 0.27, -size * 0.04)
  ctx.fill()
}

function molecule(ctx, size, stretch) {
  for (const [x, r] of [[-0.36 - stretch, 0.17], [0.36 + stretch, 0.17], [0, 0.26]]) {
    ctx.beginPath()
    ctx.arc(x * size, 0, r * size, 0, Math.PI * 2)
    ctx.fill()
  }
}

/** What a light pulse sets going at each stop: spins reversing, a spin wave, a molecular vibration. */
const glyphs = {
  spins: (ctx, size, { passed }) => arrow(ctx, size, Math.PI * (1 - passed)),
  'spin wave': (ctx, size, { passed, t, i }) => arrow(ctx, size, 0.55 * passed * Math.sin(t * 3 - i * 0.85)),
  molecules: (ctx, size, { passed, t, since }) => molecule(ctx, size, 0.15 * passed * (0.3 + 0.7 * Math.exp(-since * 0.22)) * Math.sin(t * 13 - since)),
}

/** The path from spins to vibrations. Scrolling sends a light pulse along the strip. */
export function ResearchTrail() {
  const section = useRef(null)
  const still = useReducedMotion()
  const front = useRef(0)
  const [reached, setReached] = useState(-1)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start 0.75', 'end 0.7'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })

  const advance = useCallback((value) => {
    front.current = value
    setReached(Math.floor(value * stops.length - 0.3))
  }, [])
  useMotionValueEvent(smooth, 'change', (value) => !still && advance(value))
  useEffect(() => {
    if (still) advance(1.2)
  }, [still, advance])

  const draw = useCallback((ctx, width, height, t) => {
    const vertical = height > width
    const length = vertical ? height : width
    const thick = vertical ? width : height
    const count = stops.length * Math.max(4, Math.round(length / (44 * stops.length)))
    const gap = length / count
    const size = Math.min(gap * 0.74, thick * 0.6)
    const at = (front.current * 1.16 - 0.08) * count

    ctx.lineCap = 'round'
    for (let i = 0; i < count; i++) {
      const since = at - (i + 0.5)
      const passed = clamp(since / 1.6 + 0.5)
      ctx.save()
      ctx.translate(...(vertical ? [thick / 2, (i + 0.5) * gap] : [(i + 0.5) * gap, thick / 2]))
      ctx.strokeStyle = ctx.fillStyle = mix(passed)
      const draw = glyphs[stops[Math.floor((i / count) * stops.length)].drawing] ?? glyphs.molecules
      draw(ctx, size, { passed, t, i, since: Math.max(0, since) })
      ctx.restore()
    }

    // The pulse itself: a short wave packet.
    ctx.beginPath()
    for (let d = -2.2; d <= 2.2; d += 0.04) {
      const y = thick * 0.42 * Math.exp(-d * d * 1.3) * Math.cos(d * 9 - t * 8)
      if (vertical) ctx.lineTo(thick / 2 + y, (at + d) * gap)
      else ctx.lineTo((at + d) * gap, thick / 2 + y)
    }
    ctx.strokeStyle = '#ff4a1c'
    ctx.lineWidth = 2.5
    ctx.stroke()
  }, [])
  const canvas = useCanvas(draw)

  return (
    <div className="trail" ref={section} style={{ '--stops': stops.length }}>
      <canvas ref={canvas} aria-hidden="true" />
      <ol>
        {stops.map((stop, i) => (
          <li key={i} className={i <= reached ? 'is-wide' : ''}>
            <strong>
              <Stretch from={50} to={100}>
                {String(stop.year)}
              </Stretch>
            </strong>
            <h3>{stop.school}</h3>
            <p className="muted">{stop.place}</p>
            <p>{stop.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
