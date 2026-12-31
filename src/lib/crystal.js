/**
 * Vibrational energy in a model molecular crystal.
 *
 * Every molecule has a fast internal stretch q and moves as a whole by u, which
 * neighbours share as lattice waves. The two are coupled by anharmonicity:
 *
 *   V = ½Ω²q² + ½ω₀²u² − g·q·u² + ¼λu⁴ + neighbour springs
 *
 * One quantum of the stretch can split into two lattice waves of half its
 * frequency, which is how a real molecular vibration relaxes. Run backwards, a
 * hard knock on the lattice pumps energy up into the molecules. Units are
 * reduced and slowed down by a factor of about a trillion.
 */
const OMEGA = 22 // internal stretch
const OMEGA_0 = 7.5 // lattice wave at zero wavenumber
const SPRING_Q = 6
const SPRING_U = 250
const COUPLING = 170
const QUARTIC = (2 * COUPLING * COUPLING) / (OMEGA * OMEGA) // keeps V bounded below
const LOSS_Q = 0.25
const LOSS_U = 0.6
const WARMTH = 0.22 // random thermal kicks that keep the lattice faintly alive
export const STEP = 1 / 120

export class Crystal {
  constructor(nx, ny, { lossless = false } = {}) {
    this.nx = nx
    this.ny = ny
    this.n = nx * ny
    this.time = 0
    this.lossless = lossless
    this.q = new Float32Array(this.n)
    this.u = new Float32Array(this.n)
    this.vq = new Float32Array(this.n)
    this.vu = new Float32Array(this.n)
    this.rim = new Float32Array(this.n)
    /** Light currently in the crystal: { x, y, width, strength } in lattice units. */
    this.lights = []
    /** Per molecule, for drawing: u, q, stretch energy, lattice energy. */
    this.state = new Float32Array(this.n * 4)

    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const i = y * nx + x
        // Faint thermal motion: relaxation needs something to start from.
        this.u[i] = (Math.random() - 0.5) * 0.05
        const edge = Math.min(x, y, nx - 1 - x, ny - 1 - y)
        this.rim[i] = 9 * Math.max(0, 1 - edge / 6) ** 2
      }
    }
  }

  step(dt = STEP) {
    const { nx, ny, q, u, vq, vu, rim, lights, lossless } = this
    const carrier = Math.cos(OMEGA * this.time)
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const i = y * nx + x
        const l = x > 0 ? i - 1 : i
        const r = x < nx - 1 ? i + 1 : i
        const a = y > 0 ? i - nx : i
        const b = y < ny - 1 ? i + nx : i
        const qi = q[i]
        const ui = u[i]
        let fq = -OMEGA * OMEGA * qi + SPRING_Q * (q[l] + q[r] + q[a] + q[b] - 4 * qi) + COUPLING * ui * ui
        let fu =
          -OMEGA_0 * OMEGA_0 * ui +
          SPRING_U * (u[l] + u[r] + u[a] + u[b] - 4 * ui) +
          2 * COUPLING * qi * ui -
          QUARTIC * ui * ui * ui
        if (!lossless) {
          fq -= (LOSS_Q + rim[i]) * vq[i]
          fu -= (LOSS_U + rim[i]) * vu[i]
        }
        for (const light of lights) {
          const d = ((x - light.x) ** 2 + (y - light.y) ** 2) / (light.width * light.width)
          if (d < 6) fq += light.strength * carrier * Math.exp(-d)
        }
        vq[i] += dt * fq
        vu[i] += dt * fu + (lossless ? 0 : (Math.random() - 0.5) * WARMTH)
      }
    }
    // Positions move after all forces are known (symplectic Euler).
    for (let i = 0; i < this.n; i++) {
      q[i] += dt * vq[i]
      u[i] += dt * vu[i]
    }
    this.time += dt
  }

  /** A mechanical blow: energy enters the lattice, not the molecules. */
  strike(cx, cy, speed = 36, radius = 3) {
    for (let y = 0; y < this.ny; y++) {
      for (let x = 0; x < this.nx; x++) {
        const d = ((x - cx) ** 2 + (y - cy) ** 2) / (radius * radius)
        if (d < 8) this.vu[y * this.nx + x] -= speed * Math.exp(-d)
      }
    }
  }

  /** Mean stretch near a point, which sets how strongly a probe pulse scatters. */
  coherence(cx, cy) {
    let sum = 0
    let count = 0
    for (let y = Math.max(0, Math.round(cy) - 2); y <= Math.min(this.ny - 1, Math.round(cy) + 2); y++) {
      for (let x = Math.max(0, Math.round(cx) - 2); x <= Math.min(this.nx - 1, Math.round(cx) + 2); x++) {
        const i = y * this.nx + x
        sum += this.q[i] ** 2 + (this.vq[i] / OMEGA) ** 2
        count++
      }
    }
    return count ? Math.sqrt(sum / count) : 0
  }

  /** Refresh and return the per-molecule drawing data. */
  sample() {
    const { q, u, vq, vu, state } = this
    for (let i = 0; i < this.n; i++) {
      const o = i * 4
      state[o] = u[i]
      state[o + 1] = q[i]
      state[o + 2] = q[i] ** 2 + (vq[i] / OMEGA) ** 2
      state[o + 3] = u[i] ** 2 + (vu[i] / (OMEGA / 2)) ** 2
    }
    return state
  }

  /** Total energy split into internal stretch and everything in the lattice. */
  energy() {
    const { nx, ny, q, u, vq, vu } = this
    let stretch = 0
    let lattice = 0
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        const i = y * nx + x
        stretch += 0.5 * vq[i] ** 2 + 0.5 * OMEGA ** 2 * q[i] ** 2
        lattice += 0.5 * vu[i] ** 2 + 0.5 * OMEGA_0 ** 2 * u[i] ** 2 + 0.25 * QUARTIC * u[i] ** 4 - COUPLING * q[i] * u[i] ** 2
        for (const j of [x < nx - 1 ? i + 1 : -1, y < ny - 1 ? i + nx : -1]) {
          if (j < 0) continue
          stretch += 0.5 * SPRING_Q * (q[i] - q[j]) ** 2
          lattice += 0.5 * SPRING_U * (u[i] - u[j]) ** 2
        }
      }
    }
    return { stretch, lattice }
  }
}
