import { Fragment, useRef } from 'react'
import { useInView } from 'motion/react'
import { Stretch } from './Stretch.jsx'

/** Section heading whose words widen in place as it scrolls in. Takes plain text. */
export function Heading({ children }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -12% 0px' })
  return (
    <h2 ref={ref} className={seen ? 'heading is-wide' : 'heading'}>
      {children.split(' ').map((word, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <Stretch from={62} to={100}>
            {word}
          </Stretch>
        </Fragment>
      ))}
    </h2>
  )
}
