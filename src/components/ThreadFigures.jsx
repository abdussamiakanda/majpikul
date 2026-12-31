import { useCallback, useMemo } from 'react'
import { chirpReversal } from '../lib/llg.js'
import { useCanvas } from '../lib/useCanvas.js'

const TAU = Math.PI * 2
const gauss = (x, s) => Math.exp(-(x * x) / (2 * s * s))
const font = (px, style = '') => `${style} ${px}px "STIX Two Text Variable", serif`

/** Time-domain CARS: two pulses start a vibration, a delayed probe reads its decay. */
export function CarsFigure({ ink = '#10121c', accent = '#ffffff' }) {
  const draw = useCallback(
    (ctx, w, h, t) => {
      const left = w * 0.08
      const right = w * 0.94
      const zero = left + (right - left) * 0.16
      const span = right - zero
      const pulseY = h * 0.36
      const pulseH = h * 0.24
      const base = h * 0.86
      const signalH = h * 0.36
      const cycle = (t % 9) / 9
      const delay = Math.min(1, cycle / 0.82) * 0.94
      const probe = zero + delay * span
      const signal = (d) => Math.exp(-3.4 * d) * (0.56 + 0.44 * Math.cos(d * 44))
      const size = Math.max(14, Math.min(19, w * 0.03))

      ctx.strokeStyle = ink
      ctx.fillStyle = ink
      ctx.lineWidth = 1
      for (const y of [pulseY, base]) {
        ctx.beginPath()
        ctx.moveTo(left, y + 0.5)
        ctx.lineTo(right, y + 0.5)
        ctx.stroke()
      }

      const pulse = (centre, color, height) => {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.moveTo(centre - w * 0.05, pulseY)
        for (let x = -w * 0.05; x <= w * 0.05; x += 2) ctx.lineTo(centre + x, pulseY - height * gauss(x, w * 0.012))
        ctx.lineTo(centre + w * 0.05, pulseY)
        ctx.fill()
      }
      pulse(zero - w * 0.007, ink, pulseH)
      pulse(zero + w * 0.007, 'rgba(16, 18, 28, 0.45)', pulseH * 0.78)
      pulse(probe, accent, pulseH * 0.9)

      const trace = (to, color, width) => {
        ctx.beginPath()
        for (let d = 0; d <= to; d += 0.0025) ctx.lineTo(zero + d * span, base - signalH * signal(d))
        ctx.strokeStyle = color
        ctx.lineWidth = width
        ctx.stroke()
      }
      trace(0.94, 'rgba(16, 18, 28, 0.28)', 1.5)
      trace(delay, ink, 3)

      ctx.setLineDash([3, 5])
      ctx.strokeStyle = accent
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(probe, pulseY)
      ctx.lineTo(probe, base - signalH * signal(delay))
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.arc(probe, base - signalH * signal(delay), 6, 0, TAU)
      ctx.fill()

      ctx.fillStyle = ink
      ctx.font = font(size)
      ctx.textAlign = 'center'
      ctx.fillText('pump + Stokes', Math.max(zero, left + size * 3), pulseY - pulseH - 10)
      if (delay > 0.24) ctx.fillText('probe', Math.min(probe, right - size), pulseY - pulseH * 0.9 - 10)
      ctx.textAlign = 'right'
      ctx.fillText('probe delay', right, base + size * 1.4)
    },
    [ink, accent],
  )
  return <canvas ref={useCanvas(draw, 4.2)} role="img" aria-label="Schematic: two pulses start a vibration and a delayed probe pulse reads out its decay." />
}

/** A chain of precessing spins seen from the side: one travelling spin wave. */
export function ChainFigure() {
  const draw = useCallback((ctx, w, h, t) => {
    const count = Math.max(7, Math.round(w / 64))
    const margin = w * 0.07
    const gap = (w - margin * 2) / count
    const length = Math.min(h * 0.52, gap * 4)
    const cone = Math.min(gap * 0.95, length * 0.42)
    const y0 = h * 0.5 + length * 0.5
    const phaseAt = (i) => t * 2.6 - (i * TAU) / 9
    const tip = (i) => {
      const p = phaseAt(i)
      return { x: margin + (i + 0.5) * gap + Math.cos(p) * cone, y: y0 - length + Math.sin(p) * cone * 0.32, front: Math.sin(p) }
    }

    ctx.strokeStyle = 'rgba(252, 165, 80, 0.35)'
    ctx.lineWidth = 1
    for (let i = 0; i < count; i++) {
      ctx.beginPath()
      ctx.ellipse(margin + (i + 0.5) * gap, y0 - length, cone, cone * 0.32, 0, 0, TAU)
      ctx.stroke()
    }

    ctx.beginPath()
    for (let i = -0.5; i <= count - 0.5; i += 0.05) {
      const p = tip(i)
      ctx.lineTo(p.x, p.y)
    }
    ctx.strokeStyle = '#fcffa4'
    ctx.lineWidth = 2.5
    ctx.stroke()

    for (let i = 0; i < count; i++) {
      const p = tip(i)
      const x = margin + (i + 0.5) * gap
      const heat = 0.5 + 0.5 * p.front
      const color = `rgb(${Math.round(150 + 102 * heat)}, ${Math.round(38 + 130 * heat)}, ${Math.round(103 - 60 * heat)})`
      const angle = Math.atan2(p.y - y0, p.x - x)
      const head = length * 0.2
      ctx.strokeStyle = ctx.fillStyle = color
      ctx.lineWidth = length * 0.055
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(x, y0)
      ctx.lineTo(p.x - Math.cos(angle) * head, p.y - Math.sin(angle) * head)
      ctx.stroke()
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(angle)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(-head, -head * 0.42)
      ctx.lineTo(-head, head * 0.42)
      ctx.fill()
      ctx.restore()
      ctx.beginPath()
      ctx.arc(x, y0, length * 0.06, 0, TAU)
      ctx.fill()
    }
  }, [])
  return <canvas ref={useCanvas(draw)} role="img" aria-label="A row of precessing spins, each slightly behind its neighbour, forming a travelling wave." />
}

/** A nanoparticle's magnetization spiralling from up to down under a chirped pulse. */
export function ReversalFigure() {
  const route = useMemo(() => chirpReversal(), [])
  const draw = useCallback(
    (ctx, w, h, t) => {
      const wide = w > h * 1.15
      const r = Math.min(h * 0.4, w * (wide ? 0.3 : 0.38))
      const cx = wide ? w * 0.36 : w * 0.5
      const cy = h * 0.5
      const tiltView = 0.38
      const spin = t * 0.12
      const project = ([x, y, z]) => {
        const u = x * Math.cos(spin) - y * Math.sin(spin)
        const v = x * Math.sin(spin) + y * Math.cos(spin)
        return [cx + u * r, cy - z * r * Math.cos(tiltView) + v * r * Math.sin(tiltView), v * Math.cos(tiltView) + z * Math.sin(tiltView)]
      }

      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, TAU)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)'
      for (const z of [-0.7, 0, 0.7]) {
        const c = Math.sqrt(1 - z * z)
        ctx.beginPath()
        ctx.ellipse(cx, cy - z * r * Math.cos(tiltView), c * r, c * r * Math.sin(tiltView), 0, 0, TAU)
        ctx.stroke()
      }

      const progress = Math.min(1, (t % 13) / 11)
      const head = Math.max(1, Math.floor(progress * (route.length - 1)))
      ctx.lineWidth = 2
      ctx.lineJoin = 'round'
      const front = new Path2D()
      const back = new Path2D()
      let [px, py] = project(route[0].m)
      let side = null
      for (let i = 1; i <= head; i++) {
        const [x, y, depth] = project(route[i].m)
        const line = depth > 0 ? front : back
        if (line !== side) line.moveTo(px, py)
        line.lineTo(x, y)
        side = line
        px = x
        py = y
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.stroke(back)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'
      ctx.stroke(front)

      const [mx, my] = project(route[head].m)
      const angle = Math.atan2(my - cy, mx - cx)
      const reach = Math.hypot(mx - cx, my - cy)
      const size = r * 0.17
      ctx.strokeStyle = ctx.fillStyle = '#ff8a5c'
      ctx.lineWidth = r * 0.05
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + Math.cos(angle) * Math.max(0, reach - size), cy + Math.sin(angle) * Math.max(0, reach - size))
      ctx.stroke()
      ctx.save()
      ctx.translate(mx, my)
      ctx.rotate(angle)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(-size, -size * 0.45)
      ctx.lineTo(-size, size * 0.45)
      ctx.fill()
      ctx.restore()

      if (!wide) return
      const x0 = w * 0.74
      const x1 = w * 0.95
      const y = (f) => h * 0.5 - f * h * 0.26
      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
      ctx.beginPath()
      ctx.moveTo(x0, y(1.15))
      ctx.lineTo(x0, y(-1.15))
      ctx.moveTo(x0, y(0))
      ctx.lineTo(x1, y(0))
      ctx.stroke()
      ctx.beginPath()
      for (const p of route) ctx.lineTo(x0 + p.t * (x1 - x0), y(p.f))
      ctx.stroke()
      ctx.lineWidth = 3
      ctx.strokeStyle = '#fff'
      ctx.beginPath()
      for (let i = 0; i <= head; i++) ctx.lineTo(x0 + route[i].t * (x1 - x0), y(route[i].f))
      ctx.stroke()
      ctx.fillStyle = '#fff'
      ctx.font = font(18, 'italic')
      ctx.textAlign = 'right'
      ctx.fillText('+f₀', x0 - 8, y(1) + 6)
      ctx.fillText('−f₀', x0 - 8, y(-1) + 6)
      ctx.fillText('t', x1, y(0) + 20)
    },
    [route],
  )
  return <canvas ref={useCanvas(draw, 10.8)} role="img" aria-label="Path of a nanoparticle's magnetization spiralling from up to down on a sphere while the pulse frequency sweeps from plus f-zero to minus f-zero." />
}
