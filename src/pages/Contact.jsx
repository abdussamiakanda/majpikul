import { useState } from 'react'
import { PiCheckBold, PiCopyBold, PiEnvelopeSimpleBold, PiMapPinBold, PiPhoneBold } from 'react-icons/pi'
import { PageHeader } from '../components/PageHeader.jsx'
import { Socials } from '../components/Socials.jsx'
import site from '../../content/site.yml'
import { lines } from '../lib/text.js'

/** Dialling link for a phone number as written; ten digits alone are a US number. */
const dial = (phone) => {
  const digits = phone.replace(/\D/g, '')
  return `tel:+${!phone.trim().startsWith('+') && digits.length === 10 ? '1' : ''}${digits}`
}

function Email({ address }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  const [user, domain] = address.split('@')
  return (
    <li>
      <a href={`mailto:${address}`}>
        {user}
        <wbr />@{domain}
      </a>
      <button type="button" className="icon-button" onClick={copy} aria-label={copied ? 'Copied' : `Copy ${address}`}>
        {copied ? <PiCheckBold /> : <PiCopyBold />}
      </button>
    </li>
  )
}

export function Contact() {
  return (
    <>
      <PageHeader title="Contact" intro={site.affiliation} />
      <div className="section contact">
        <section>
          <h2>
            <PiEnvelopeSimpleBold aria-hidden="true" /> Email
          </h2>
          <ul className="emails">
            {(site.emails ?? []).map((address) => (
              <Email key={address} address={address} />
            ))}
          </ul>
        </section>
        <section>
          <h2>
            <PiMapPinBold aria-hidden="true" /> Office
          </h2>
          <address>
            {site.name}
            <br />
            {site.role}
            {lines(site.address).map((line) => (
              <span key={line}>
                <br />
                {line}
              </span>
            ))}
          </address>
        </section>
        {site.phone && (
          <section>
            <h2>
              <PiPhoneBold aria-hidden="true" /> Cell
            </h2>
            <a href={dial(site.phone)}>{site.phone}</a>
          </section>
        )}
        <section>
          <h2>Elsewhere</h2>
          <Socials labels />
        </section>
      </div>
    </>
  )
}
