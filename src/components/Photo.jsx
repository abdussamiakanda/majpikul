import { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'

/**
 * A picture from the content files that is uncovered from left to right. The outer
 * box is what gets observed: a fully clipped element never counts as in view.
 */
export function Photo({ image, alt = '', sizes = '100vw' }) {
  const { src, small, w, h } = image
  const box = useRef(null)
  const still = useReducedMotion()
  const seen = useInView(box, { once: true, amount: 0.1 })
  return (
    <div ref={box} className="photo" style={{ aspectRatio: `${w} / ${h}` }}>
      <motion.img
        src={src}
        srcSet={w > 820 ? `${small} 820w, ${src} ${w}w` : undefined}
        sizes={sizes}
        width={w}
        height={h}
        alt={alt}
        loading="lazy"
        initial={{ clipPath: 'inset(0 100% 0 0)' }}
        animate={{ clipPath: seen ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }}
        transition={{ duration: still ? 0 : 0.9, ease: [0.7, 0, 0.2, 1] }}
      />
    </div>
  )
}
