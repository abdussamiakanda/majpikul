import { Heading } from '../components/Heading.jsx'
import { PageHeader } from '../components/PageHeader.jsx'
import { Stretch } from '../components/Stretch.jsx'
import academia from '../../content/academia.yml'
import { lines } from '../lib/text.js'

function Entry({ title, place, link, dates, details }) {
  const linked = (text) => (link ? <a href={link} target="_blank" rel="noreferrer">{text}</a> : text)
  return (
    <li className="entry">
      <div>
        <h3>{place ? title : linked(title)}</h3>
        {place && <p>{linked(place)}</p>}
        {lines(details).map((line) => (
          <p key={line} className="muted">
            {line}
          </p>
        ))}
      </div>
      <p className="entry-date">{dates}</p>
    </li>
  )
}

/** One layout for each `type` of section in the content file. */
const layouts = {
  entries: ({ entries = [] }) => (
    <ul>
      {entries.map((entry, i) => (
        <Entry key={i} {...entry} />
      ))}
    </ul>
  ),
  skills: ({ skills = [] }) => (
    <ul className="lab-skills">
      {skills.map(({ short, name }) => (
        <li key={short}>
          <strong>
            <Stretch from={64} to={100}>
              {short}
            </Stretch>
          </strong>
          {name}
        </li>
      ))}
    </ul>
  ),
  table: ({ rows = [] }) => (
    <dl className="software">
      {rows.map(({ label, text }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  ),
}

export function Academia() {
  return (
    <>
      <PageHeader title="Academia" intro={academia.intro} />
      <div className="section cv">
        {(academia.sections ?? []).map((section) => {
          const Layout = layouts[section.type]
          return (
            Layout && (
              <section key={section.title} className="cv-block">
                <Heading>{section.title}</Heading>
                <Layout {...section} />
              </section>
            )
          )
        })}
      </div>
    </>
  )
}
