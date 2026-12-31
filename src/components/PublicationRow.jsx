import { Fragment, useState } from 'react'
import { PiArrowUpRightBold, PiCheckBold, PiFilePdfBold, PiQuotesBold, PiTrophyBold } from 'react-icons/pi'
import { Stretch } from './Stretch.jsx'
import { arxivLink, citation, doiLink, myNames } from '../lib/publications.js'

export function PublicationRow({ item }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(citation(item))
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  const out = { target: '_blank', rel: 'noreferrer' }

  return (
    <article className="publication">
      <time dateTime={String(item.year)}>
        <Stretch from={66} to={100}>
          {String(item.year)}
        </Stretch>
      </time>
      <div>
        <h3>{item.title}</h3>
        <p className="authors">
          {item.authors.map((name, i) => (
            <Fragment key={name}>
              {myNames.includes(name) ? <strong>{name}</strong> : <span>{name}</span>}
              {i < item.authors.length - 1 && ', '}
            </Fragment>
          ))}
        </p>
        {item.venue && (
          <p className="muted">
            {item.type === 'review' && 'Under review at '}
            <em>{item.venue}</em>
            {item.details && `, ${item.details}`}
          </p>
        )}
        {item.award && (
          <p className="award">
            <PiTrophyBold aria-hidden="true" /> {item.award}
          </p>
        )}
      </div>
      <ul className="publication-links">
        {item.doi && (
          <li>
            <a href={doiLink(item)} {...out}>
              <PiArrowUpRightBold aria-hidden="true" /> DOI
            </a>
          </li>
        )}
        {item.arxiv && (
          <li>
            <a href={arxivLink(item)} {...out}>
              <PiArrowUpRightBold aria-hidden="true" /> arXiv
            </a>
          </li>
        )}
        {item.pdf && (
          <li>
            <a href={item.pdf} {...out}>
              <PiFilePdfBold aria-hidden="true" /> PDF
            </a>
          </li>
        )}
        {item.event && (
          <li>
            <a href={item.event} {...out}>
              <PiArrowUpRightBold aria-hidden="true" /> Event
            </a>
          </li>
        )}
        <li>
          <button type="button" onClick={copy}>
            {copied ? <PiCheckBold aria-hidden="true" /> : <PiQuotesBold aria-hidden="true" />}
            <span aria-live="polite">{copied ? 'Copied' : 'Cite'}</span>
          </button>
        </li>
      </ul>
    </article>
  )
}
