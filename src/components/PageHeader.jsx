import site from '../../content/site.yml'
import { WaveTitle } from './WaveTitle.jsx'

export function PageHeader({ title, intro }) {
  return (
    <div className="page-header">
      <title>{`${title} · ${site.name}`}</title>
      <WaveTitle text={title} />
      <p>{intro}</p>
    </div>
  )
}
