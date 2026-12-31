import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

const root = document.documentElement
const listeners = new Set()
const read = () => root.dataset.theme

function apply(theme) {
  root.dataset.theme = theme
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // Private windows can refuse storage; the theme still applies for this visit.
  }
  listeners.forEach((notify) => notify())
}

export function useTheme() {
  return useSyncExternalStore((notify) => {
    listeners.add(notify)
    return () => listeners.delete(notify)
  }, read)
}

/** The current value of a CSS colour variable, as [r, g, b]. */
export const cssColor = (name) => toRgb(getComputedStyle(root).getPropertyValue(name).trim())

/** Flip the theme. A pulse of light sweeps the page where the browser supports it. */
export function flipTheme() {
  const next = read() === 'dark' ? 'light' : 'dark'
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || still) return apply(next)

  root.classList.add('theme-wipe')
  const transition = document.startViewTransition(() => flushSync(() => apply(next)))
  transition.finished.finally(() => root.classList.remove('theme-wipe'))
}

const swatch = document.createElement('canvas').getContext('2d', { willReadFrequently: true })

/**
 * Turn any CSS colour into [r, g, b] in 0..1 for WebGL. The browser does the
 * parsing, because the build rewrites colours (#ffffff becomes #fff).
 */
export function toRgb(color) {
  swatch.fillStyle = color
  swatch.fillRect(0, 0, 1, 1)
  return [...swatch.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v / 255)
}
