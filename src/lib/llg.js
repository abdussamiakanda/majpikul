/**
 * Landau–Lifshitz–Gilbert dynamics of one uniaxial nanoparticle, in reduced units:
 *
 *   dm/dt = -1/(1+α²) · [ m × H + α m × (m × H) ],   H = m_z ẑ + h_pulse(t)
 *
 * A circularly polarised pulse whose frequency sweeps from +f0 to -f0 turns it over.
 * Returns the path of m.
 */
export function chirpReversal({ h = 0.05, duration = 150, dt = 0.05, alpha = 0.01, every = 3 } = {}) {
  const path = []
  let m = [0.02, 0, Math.sqrt(1 - 0.0004)]
  let phase = 0
  const omega = (t) => 1.05 * Math.cos((Math.PI * Math.min(t, duration)) / duration)
  const rate = ([x, y, z], p) => {
    const hx = h * Math.cos(p)
    const hy = h * Math.sin(p)
    const hz = z
    const tx = y * hz - z * hy
    const ty = z * hx - x * hz
    const tz = x * hy - y * hx
    const f = -1 / (1 + alpha * alpha)
    return [
      f * (tx + alpha * (y * tz - z * ty)),
      f * (ty + alpha * (z * tx - x * tz)),
      f * (tz + alpha * (x * ty - y * tx)),
    ]
  }
  const steps = Math.round(duration / dt)
  for (let s = 0; s <= steps; s++) {
    const t = s * dt
    if (s % every === 0) path.push({ m, f: omega(t) / 1.05, t: t / duration })
    const next = phase + omega(t + dt / 2) * dt
    const mid = (phase + next) / 2
    const k1 = rate(m, phase)
    const k2 = rate(m.map((v, i) => v + 0.5 * dt * k1[i]), mid)
    const k3 = rate(m.map((v, i) => v + 0.5 * dt * k2[i]), mid)
    const k4 = rate(m.map((v, i) => v + dt * k3[i]), next)
    m = m.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]))
    const len = Math.hypot(...m)
    m = m.map((v) => v / len)
    phase = next
  }
  return path
}
