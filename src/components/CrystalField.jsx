import { useCallback, useEffect, useImperativeHandle } from 'react'
import { Crystal, STEP } from '../lib/crystal.js'
import { createCrystalRenderer } from '../lib/crystalRenderer.js'
import { PumpProbe } from '../lib/pumpProbe.js'
import { cssColor, useTheme } from '../lib/theme.js'
import { toScreen, useSimulation } from '../lib/useSimulation.js'

const DESKTOP = { grid: [76, 38], eye: [0, 13, 33], target: [0, 0, 4], fov: 34, fog: [27, 53] }
const PHONE = { grid: [36, 38], eye: [0, 17, 34], target: [0, 0, 6], fov: 40, fog: [28, 52] }

const isPhone = () => matchMedia('(max-width: 720px)').matches
export const moleculeCount = () => (isPhone() ? PHONE : DESKTOP).grid.reduce((a, b) => a * b)

/**
 * Live model of the current research: laser pulses excite a molecular crystal
 * and the energy drains into its lattice. The parent element receives pointer
 * events, and the crystal is framed to start just below the element in `below`.
 */
export function CrystalField({ paused, below, ref }) {
  const theme = useTheme()

  const create = useCallback(
    (canvas) => {
      const view = isPhone() ? PHONE : DESKTOP
      const crystal = new Crystal(...view.grid)
      const renderer = createCrystalRenderer(canvas, crystal)
      if (!renderer) return null
      const experiment = new PumpProbe(crystal)
      const host = canvas.parentElement
      const touch = { x: 0, y: 0, width: 2, strength: 0, held: true }
      crystal.lights.push(touch)

      const tick = () => {
        touch.strength *= 0.95
        for (let i = 0; i < 2; i++) {
          experiment.step(STEP)
          crystal.step()
        }
      }
      // Start with a pulse already crossing, so that even a still frame shows the idea.
      for (let t = 0; t < experiment.arrival; t += 2 * STEP) tick()

      const onMove = (event) => {
        const spot = renderer.pick(...toScreen(canvas, event))
        if (spot) Object.assign(touch, spot, { strength: 200 })
      }
      const onClick = (event) => {
        if (event.target.closest('a, button')) return
        const spot = renderer.pick(...toScreen(canvas, event))
        if (spot) crystal.strike(spot.x, spot.y)
      }
      host.addEventListener('pointermove', onMove)
      host.addEventListener('click', onClick)

      return {
        tick,
        draw: () => renderer.draw(experiment.beams),
        resize: () => renderer.resize(view, below.current.offsetTop + below.current.offsetHeight),
        setColors: renderer.setColors,
        strike: () => crystal.strike(crystal.nx * 0.5, crystal.ny * 0.66),
        dispose() {
          host.removeEventListener('pointermove', onMove)
          host.removeEventListener('click', onClick)
          renderer.dispose()
        },
      }
    },
    [below],
  )
  const [canvas, engine] = useSimulation(create, { paused, watch: below })

  useEffect(() => {
    if (!engine.current) return
    engine.current.setColors({
      core: cssColor('--atom-core'),
      outer: cssColor('--atom-outer'),
      hot: cssColor('--field-hot'),
      cold: cssColor('--atom-cold'),
      page: cssColor('--bg'),
      ambient: theme === 'dark' ? 0.34 : 0.5,
      pump: cssColor('--pulse-pump'),
      stokes: cssColor('--pulse-stokes'),
      probe: cssColor('--pulse-probe'),
      signal: cssColor('--pulse-signal'),
    })
    engine.current.refresh()
  }, [theme, engine])

  useImperativeHandle(ref, () => ({ strike: () => engine.current?.strike() }), [engine])

  return <canvas ref={canvas} className="crystal-field" aria-hidden="true" />
}
