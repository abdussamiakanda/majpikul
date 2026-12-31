import { Link } from 'react-router'
import { PiArrowRightBold } from 'react-icons/pi'
import site from '../../content/site.yml'
import { WaveTitle } from '../components/WaveTitle.jsx'

export function NotFound() {
  return (
    <div className="section not-found">
      <title>{`Page not found · ${site.name}`}</title>
      <WaveTitle text="Page not found" />
      <p className="lead">There is nothing at this address. The page may have moved.</p>
      <Link to="/" viewTransition className="arrow-link">
        Go to the home page <PiArrowRightBold aria-hidden="true" />
      </Link>
    </div>
  )
}
