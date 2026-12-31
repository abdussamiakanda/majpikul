import { motion } from 'motion/react'

/** Filter buttons. `items` are { id, label, count }. */
export function Tabs({ items, value, onChange, label }) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {items.map((item) => (
        <button key={item.id} type="button" aria-pressed={value === item.id} onClick={() => onChange(item.id)}>
          {value === item.id && <motion.i layoutId="tab" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
          <span>
            {item.label} <small>{item.count}</small>
          </span>
        </button>
      ))}
    </div>
  )
}
