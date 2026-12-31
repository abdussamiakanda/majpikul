import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Lightbox } from '../components/Lightbox.jsx'
import { PageHeader } from '../components/PageHeader.jsx'
import { Photo } from '../components/Photo.jsx'
import { Tabs } from '../components/Tabs.jsx'
import gallery from '../../content/gallery.yml'
import { justify } from '../lib/justify.js'

const photos = (gallery.photos ?? []).filter((photo) => photo.image)
const inCategory = (category) => photos.filter((photo) => photo.category === category)

const tabs = [
  { id: 'all', label: 'Everything', count: photos.length },
  ...(gallery.categories ?? [])
    .filter((category) => inCategory(category).length)
    .map((category) => ({ id: category, label: category, count: inCategory(category).length })),
]

function useWidth() {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const measure = () => setWidth(ref.current.clientWidth)
    measure()
    const sizes = new ResizeObserver(measure)
    sizes.observe(ref.current)
    return () => sizes.disconnect()
  }, [])
  return [ref, width]
}

export function Gallery() {
  const [filter, setFilter] = useState('all')
  const [open, setOpen] = useState(null)
  const [wall, width] = useWidth()

  const shown = useMemo(() => (filter === 'all' ? photos : inCategory(filter)), [filter])
  const { boxes, height } = useMemo(
    () => justify(shown.map(({ image }) => image.w / image.h), width, width < 620 ? 200 : 320, width < 620 ? 8 : 12),
    [shown, width],
  )

  return (
    <>
      <PageHeader title="Gallery" intro={gallery.intro} />
      <div className="section">
        <Tabs items={tabs} value={filter} onChange={setFilter} label="Filter photos" />
        <div className="wall-of-photos" ref={wall} style={{ height }}>
          {width > 0 &&
            shown.map((photo, i) => {
              const { x, y, w, h } = boxes[i]
              return (
                <button
                  key={photo.image.src}
                  type="button"
                  style={{ transform: `translate(${x}px, ${y}px)`, width: w, height: h }}
                  onClick={() => setOpen(i)}
                  aria-label={`Open photo: ${photo.title}. ${photo.description ?? ''}`}
                >
                  <Photo image={photo.image} alt="" sizes={`${Math.round(w)}px`} />
                  <span>{photo.title}</span>
                </button>
              )
            })}
        </div>
      </div>
      <Lightbox items={shown} index={open} onChange={setOpen} />
    </>
  )
}
