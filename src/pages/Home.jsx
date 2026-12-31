import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { PiArrowRightBold, PiHammerBold, PiPauseBold, PiPlayBold } from 'react-icons/pi'
import { CrystalField, moleculeCount } from '../components/CrystalField.jsx'
import { Heading } from '../components/Heading.jsx'
import { Photo } from '../components/Photo.jsx'
import { PublicationRow } from '../components/PublicationRow.jsx'
import { ResearchTrail } from '../components/ResearchTrail.jsx'
import { Socials } from '../components/Socials.jsx'
import { CarsFigure, ChainFigure, ReversalFigure } from '../components/ThreadFigures.jsx'
import { WaveTitle } from '../components/WaveTitle.jsx'
import home from '../../content/home.yml'
import site from '../../content/site.yml'
import { projectId } from '../lib/projects.js'
import { publications } from '../lib/publications.js'
import { fill, paragraphs } from '../lib/text.js'

/** The three built-in drawings, each with its own panel colour, by the name used in the content file. */
const drawings = {
  'crystal pulses': { tone: 'hot', Figure: CarsFigure },
  'spin wave': { tone: 'dark', Figure: ChainFigure },
  nanomagnet: { tone: 'cold', Figure: ReversalFigure },
}

const latest = [...publications.filter((p) => p.type === 'review').slice(0, 1), ...publications.filter((p) => p.type === 'journal').slice(0, 3)]

function Hero() {
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const field = useRef(null)
  const text = useRef(null)
  const strike = () => {
    setPaused(false)
    field.current.strike()
  }
  return (
    <section className="hero">
      <title>{site.name}</title>
      <CrystalField ref={field} paused={paused} below={text} />
      <div className="hero-text" ref={text}>
        <WaveTitle text={site.name} />
        <div className="hero-intro">
          <p>{home.intro}</p>
          <Socials />
        </div>
      </div>
      <div className="hero-note">
        <p>
          <span className="math equation">
            <i>ω</i>
            <sub>aS</sub> = <i>ω</i>
            <sub>p</sub> − <i>ω</i>
            <sub>S</sub> + <i>ω</i>
            <sub>pr</sub>
          </span>
          {fill(home.crystal_note, { molecules: moleculeCount().toLocaleString('en-US') })}
        </p>
        <button type="button" className="button" onClick={strike}>
          <PiHammerBold aria-hidden="true" /> Strike the crystal
        </button>
        <button type="button" className="icon-button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play simulation' : 'Pause simulation'}>
          {paused ? <PiPlayBold /> : <PiPauseBold />}
        </button>
      </div>
    </section>
  )
}

export function Home() {
  return (
    <>
      <Hero />

      <section className="about section">
        {home.portrait?.image && (
          <Photo image={home.portrait.image} alt={home.portrait.description} sizes="(max-width: 800px) 100vw, 34vw" />
        )}
        <div>
          <Heading>{home.greeting}</Heading>
          <p className="lead">{home.summary}</p>
          <div className="about-columns">
            {paragraphs(home.about).map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="threads" aria-label="Research">
        {(home.research ?? []).map(({ title, text, label, drawing, project }) => {
          const { tone, Figure } = drawings[drawing] ?? drawings['crystal pulses']
          return (
            <article key={title} className={`thread thread-${tone}`}>
              <div className="thread-text">
                <Heading>{title}</Heading>
                <p>{text}</p>
                <p className="thread-where">{label}</p>
                <Link to={`/research#${projectId(project)}`} viewTransition className="arrow-link">
                  Read about this work <PiArrowRightBold aria-hidden="true" />
                </Link>
              </div>
              <div className="thread-figure">
                <Figure />
              </div>
            </article>
          )
        })}
      </section>

      <section className="section">
        <Heading>{home.timeline_heading}</Heading>
        <ResearchTrail />
        <Link to="/academia" viewTransition className="arrow-link">
          Full academic record <PiArrowRightBold aria-hidden="true" />
        </Link>
      </section>

      <section className="section">
        <Heading>{home.papers_heading}</Heading>
        <div className="publication-list">
          {latest.map((item) => (
            <PublicationRow key={item.title} item={item} />
          ))}
        </div>
        <Link to="/publications" viewTransition className="arrow-link">
          All publications, talks, and posters <PiArrowRightBold aria-hidden="true" />
        </Link>
      </section>
    </>
  )
}
