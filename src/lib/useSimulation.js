import { useEffect, useRef } from 'react'

const TICK = 1 / 60

/**
 * Run a WebGL simulation on a canvas while it is on screen. `create(canvas)`
 * returns { resize, tick, draw, dispose } or null when WebGL is unavailable, and
 * must keep the same identity between renders. `watch` is an optional ref whose
 * size also affects the framing.
 */
export function useSimulation(create, { paused = false, watch } = {}) {
  const canvasRef = useRef(null)
  const engine = useRef(null)
  const pausedRef = useRef(paused)

  useEffect(() => {
    pausedRef.current = paused
    engine.current?.refresh()
  }, [paused])

  useEffect(() => {
    const canvas = canvasRef.current
    const simulation = create(canvas)
    if (!simulation) return
    let frame = 0
    let visible = false
    let last = 0
    let owed = 0
    const running = () => visible && !pausedRef.current

    const loop = (now) => {
      owed = Math.min(owed + (now - last) / 1000, 0.05)
      last = now
      while (owed >= TICK) {
        simulation.tick()
        owed -= TICK
      }
      simulation.draw()
      frame = running() ? requestAnimationFrame(loop) : 0
    }
    const refresh = () => {
      cancelAnimationFrame(frame)
      if (!running()) return simulation.draw()
      last = performance.now()
      frame = requestAnimationFrame(loop)
    }

    const sizes = new ResizeObserver(() => {
      simulation.resize()
      simulation.draw()
    })
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      refresh()
    })
    sizes.observe(canvas)
    if (watch?.current) sizes.observe(watch.current)
    visibility.observe(canvas)

    engine.current = { ...simulation, refresh }
    return () => {
      engine.current = null
      cancelAnimationFrame(frame)
      sizes.disconnect()
      visibility.disconnect()
      simulation.dispose()
    }
  }, [create, watch])

  return [canvasRef, engine]
}

/** Pointer position over an element, in the -1..1 coordinates WebGL uses. */
export function toScreen(element, event) {
  const box = element.getBoundingClientRect()
  return [((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2]
}
