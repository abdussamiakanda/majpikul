import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { PiCaretLeftBold, PiCaretRightBold, PiXBold } from 'react-icons/pi'

/** Full-screen viewer. `items` come from the content files: { image, title, text, description, link } or { image, caption }; `index` null means closed. */
export function Lightbox({ items, index, onChange }) {
  const ref = useRef(null)
  const open = index !== null
  const item = open ? items[index] : null
  const many = items.length > 1
  const go = (step) => onChange((index + step + items.length) % items.length)

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) {
      dialog.showModal()
      dialog.focus()
    }
    if (!open && dialog.open) dialog.close()
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const onKeyDown = (event) => {
    if (!many) return
    if (event.key === 'ArrowRight') go(1)
    if (event.key === 'ArrowLeft') go(-1)
  }

  return (
    <dialog
      ref={ref}
      className="lightbox"
      tabIndex={-1}
      aria-label="Image viewer"
      onClose={() => onChange(null)}
      onKeyDown={onKeyDown}
      onClick={(event) => event.target === event.currentTarget && onChange(null)}
    >
      {item && (
        <>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.img
              key={index}
              src={item.image.src}
              width={item.image.w}
              height={item.image.h}
              alt={item.description ?? item.caption}
              className={item.caption ? 'is-figure' : ''}
              drag={many ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.5}
              onDragEnd={(_, { offset }) => Math.abs(offset.x) > 80 && go(offset.x < 0 ? 1 : -1)}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            />
          </AnimatePresence>
          <div className="lightbox-bar">
            <p>
              {item.title && <strong>{item.title}</strong>}
              {item.text ?? item.caption}{' '}
              {item.link?.url && (
                <a href={item.link.url} target="_blank" rel="noreferrer">
                  {item.link.label}
                </a>
              )}
            </p>
            {many && (
              <>
                <span>
                  {index + 1} / {items.length}
                </span>
                <button type="button" className="icon-button" onClick={() => go(-1)} aria-label="Previous image">
                  <PiCaretLeftBold />
                </button>
                <button type="button" className="icon-button" onClick={() => go(1)} aria-label="Next image">
                  <PiCaretRightBold />
                </button>
              </>
            )}
            <button type="button" className="icon-button" onClick={() => onChange(null)} aria-label="Close">
              <PiXBold />
            </button>
          </div>
        </>
      )}
    </dialog>
  )
}
