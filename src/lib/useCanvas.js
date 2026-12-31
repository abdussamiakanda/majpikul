import { useEffect, useRef } from 'react'

/**
 * Animate a 2D canvas with draw(ctx, width, height, seconds). It runs only while
 * on screen, and shows the single frame at `still` seconds under reduced motion.
 */
export function useCanvas(draw, still = 3) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let width = 0
    let height = 0
    let elapsed = 0
    let last = 0

    const paint = (seconds) => {
      const ratio = Math.min(devicePixelRatio, 2)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.clearRect(0, 0, width, height)
      draw(ctx, width, height, seconds)
    }
    const loop = (now) => {
      elapsed += Math.min((now - last) / 1000, 0.05)
      last = now
      paint(elapsed)
      frame = requestAnimationFrame(loop)
    }

    const sizes = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      paint(reduced ? still : elapsed)
    })
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting && !reduced) {
        last = performance.now()
        frame = requestAnimationFrame(loop)
      }
    })
    sizes.observe(canvas)
    visibility.observe(canvas)

    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      visibility.disconnect()
    }
  }, [draw, still])

  return ref
}
