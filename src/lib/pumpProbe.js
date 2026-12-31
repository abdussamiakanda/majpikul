/**
 * The time-domain CARS experiment as a repeating sequence. Pump and Stokes
 * pulses arrive together and set the molecules vibrating. A probe follows after
 * a delay that grows from run to run, and the anti-Stokes signal it creates is
 * as strong as the vibration that is left.
 */
const SPEED = 40 // molecules per second
const REST = 3.1 // seconds from one probe to the next pump
const SLOPE = 0.07
const RUNS = [
  { delay: 0.7, row: 0.7 },
  { delay: 1.3, row: 0.76 },
  { delay: 2, row: 0.66 },
  { delay: 2.8, row: 0.82 },
]

export class PumpProbe {
  constructor(crystal) {
    this.crystal = crystal
    this.clock = 0
    /** Seconds until the first pulses are well inside the crystal. */
    this.arrival = (crystal.nx * 0.62 + 10) / SPEED
    this.run = 0
    this.signal = 0
    this.beams = []
  }

  step(dt) {
    const { crystal } = this
    this.clock += dt
    if (this.clock > RUNS[this.run].delay + REST) {
      this.clock = 0
      this.run = (this.run + 1) % RUNS.length
      this.signal = 0
    }
    const { delay, row } = RUNS[this.run]

    const place = (since) => {
      const x = -10 + since * SPEED
      return { x, y: crystal.ny * row + (x - crystal.nx / 2) * SLOPE }
    }
    const inside = ({ x }) => x > -9 && x < crystal.nx + 10
    const common = { dx: Math.cos(Math.atan(SLOPE)), dy: Math.sin(Math.atan(SLOPE)) }
    this.beams = []
    crystal.lights = crystal.lights.filter((light) => light.held)

    const pump = place(this.clock)
    if (inside(pump)) {
      this.beams.push({ ...common, ...pump, kind: 'pump', height: 3.1, waves: 19, strength: 1 })
      this.beams.push({ ...common, ...pump, kind: 'stokes', height: 1.7, waves: 14, strength: 1 })
      crystal.lights.push({ ...pump, width: 5, strength: 205 })
    }

    const probe = place(this.clock - delay)
    if (inside(probe)) {
      const middle = crystal.nx * 0.42
      if (probe.x < middle) this.signal = Math.min(1, crystal.coherence(probe.x, probe.y))
      this.beams.push({ ...common, ...probe, kind: 'probe', height: 3.1, waves: 19, strength: 1 })
      const grown = Math.min(1, Math.max(0, (probe.x - middle) / 10))
      this.beams.push({ ...common, ...probe, kind: 'signal', height: 1.7, waves: 26, strength: grown * Math.min(1, this.signal * 1.3) })
    }
  }
}
