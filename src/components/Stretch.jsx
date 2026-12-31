/**
 * Text that changes width when its container is hovered or seen. An invisible
 * copy at the widest setting holds the space, so nothing around it ever moves.
 */
export function Stretch({ children, from, to }) {
  return (
    <span className="stretch" data-text={children} style={{ '--from': `${from}%`, '--to': `${to}%` }}>
      <span>{children}</span>
    </span>
  )
}
