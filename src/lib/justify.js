/**
 * Lay out images in full-width rows without cropping. Picks the row breaks whose
 * heights stay closest to `target` overall, so there is no ragged last row.
 * Returns { boxes: [{ x, y, w, h }], height }.
 */
export function justify(ratios, width, target, gap) {
  const n = ratios.length
  if (!width) return { boxes: [], height: 0 }
  const best = [{ cost: 0, from: 0, h: 0 }]
  for (let end = 1; end <= n; end++) {
    best[end] = { cost: Infinity }
    let sum = 0
    for (let from = end - 1; from >= 0; from--) {
      sum += ratios[from]
      const h = (width - gap * (end - from - 1)) / sum
      const cost = best[from].cost + Math.log(h / target) ** 2
      if (cost < best[end].cost) best[end] = { cost, from, h }
      if (h < target / 3) break
    }
  }

  const rows = []
  for (let end = n; end > 0; end = best[end].from) rows.unshift([best[end].from, end, best[end].h])
  const boxes = []
  let y = 0
  for (const [from, end, fullHeight] of rows) {
    const h = Math.min(fullHeight, target * 1.7)
    let x = 0
    for (let i = from; i < end; i++) {
      boxes.push({ x, y, w: ratios[i] * h, h })
      x += ratios[i] * h + gap
    }
    y += h + gap
  }
  return { boxes, height: Math.max(0, y - gap) }
}
