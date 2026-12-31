import { SiGooglescholar, SiOrcid, SiResearchgate } from 'react-icons/si'
import { FaLinkedinIn } from 'react-icons/fa6'
import site from '../../content/site.yml'

const items = [
  ['scholar', 'Google Scholar', SiGooglescholar],
  ['researchgate', 'ResearchGate', SiResearchgate],
  ['orcid', 'ORCID', SiOrcid],
  ['linkedin', 'LinkedIn', FaLinkedinIn],
]

export function Socials({ labels = false }) {
  return (
    <ul className={labels ? 'socials socials-labelled' : 'socials'}>
      {items.filter(([key]) => site.links?.[key]).map(([key, label, Icon]) => (
        <li key={key}>
          <a href={site.links[key]} target="_blank" rel="noreferrer" aria-label={labels ? undefined : label} title={label}>
            <Icon aria-hidden="true" />
            {labels && label}
          </a>
        </li>
      ))}
    </ul>
  )
}
