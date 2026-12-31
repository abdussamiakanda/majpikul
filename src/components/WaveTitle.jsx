import { Fragment, useEffect, useRef } from 'react'

const NARROW = 58
const REST = 100
const WIDE = 150

/**
 * Page title whose letters stretch as a wave packet passes through, once on
 * arrival and again under the pointer. Each word keeps its resting width: when
 * one letter widens the others in that word give way, so nothing else moves.
 */
export function WaveTitle({ text }) {
  const ref = useRef(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const title = ref.current
    let words = []
    let start = 0
    let pointer = null
    let frame = 0
    let cancelled = false

    /** Advance gained per unit of width axis, below and above rest, in em. */
    const measure = () => {
      const size = parseFloat(getComputedStyle(title).fontSize)
      words = [...title.querySelectorAll('b')].map((word) => [...word.children].map((el) => ({ el, now: NARROW })))
      const letters = words.flat()
      const widths = [NARROW, REST, WIDE].map((width) => {
        letters.forEach(({ el }) => (el.style.fontStretch = `${width}%`))
        return letters.map(({ el }) => el.getBoundingClientRect().width / size)
      })
      letters.forEach((letter, i) => {
        letter.index = i
        letter.below = (widths[1][i] - widths[0][i]) / (REST - NARROW)
        letter.above = (widths[2][i] - widths[1][i]) / (WIDE - REST)
      })
    }

    /** Lower every target in a word by the same amount until the word fits its slot. */
    const fit = (word, targets) => {
      const at = (i, cut) => Math.max(50, Math.min(WIDE, targets[i] - cut))
      const excess = (cut) =>
        word.reduce((sum, { below, above }, i) => {
          const d = at(i, cut) - REST
          return sum + d * (d > 0 ? above : below)
        }, 0)
      if (excess(0) <= 0) return targets.map((_, i) => at(i, 0))
      let low = 0
      let high = 100
      for (let n = 0; n < 12; n++) {
        const middle = (low + high) / 2
        if (excess(middle) > 0) low = middle
        else high = middle
      }
      return targets.map((_, i) => at(i, high))
    }

    const loop = (now) => {
      const t = (now - start) / 1000
      let moving = t < 2.6
      for (const word of words) {
        const targets = word.map(({ el, index }) => {
          const d = index - (t * 11 - 2)
          let target = d > 1.5 ? NARROW : REST + 50 * Math.exp(-(d * d) / 3)
          if (pointer !== null) {
            const box = el.getBoundingClientRect()
            const gap = (pointer - (box.left + box.width / 2)) / (parseFloat(getComputedStyle(title).fontSize) * 0.7)
            target += 60 * Math.exp(-gap * gap)
          }
          return target
        })
        // Ease first, then fit, so a word is never too wide even mid-motion.
        const eased = word.map((letter, i) => letter.now + (targets[i] - letter.now) * 0.16)
        fit(word, eased).forEach((width, i) => {
          if (Math.abs(width - word[i].now) > 0.05) moving = true
          word[i].now = width
          word[i].el.style.fontStretch = `${width.toFixed(1)}%`
        })
      }
      frame = moving ? requestAnimationFrame(loop) : 0
    }
    const wake = () => {
      if (!frame && words.length) frame = requestAnimationFrame(loop)
    }
    const onMove = (event) => {
      if (event.pointerType !== 'mouse') return
      pointer = event.clientX
      wake()
    }
    const onLeave = () => {
      pointer = null
      wake()
    }

    document.fonts.load('800 1em "Anybody Variable"', text).finally(() => {
      if (cancelled) return
      measure()
      start = performance.now()
      wake()
    })
    title.addEventListener('pointermove', onMove)
    title.addEventListener('pointerleave', onLeave)
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      title.removeEventListener('pointermove', onMove)
      title.removeEventListener('pointerleave', onLeave)
    }
  }, [text])

  return (
    <h1 ref={ref} className="wave-title" aria-label={text}>
      {text.split(' ').map((word, w) => (
        <Fragment key={w}>
          {w > 0 && ' '}
          <span className="stretch" data-text={word} aria-hidden="true">
            <b>
              {[...word].map((letter, i) => (
                <i key={i}>{letter}</i>
              ))}
            </b>
          </span>
        </Fragment>
      ))}
    </h1>
  )
}
