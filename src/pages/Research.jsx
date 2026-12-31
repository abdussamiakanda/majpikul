import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { motion } from 'motion/react'
import { PiArrowUpRightBold, PiArrowsOutSimpleBold } from 'react-icons/pi'
import { DispersionDial } from '../components/DispersionDial.jsx'
import { ReversalRace, ThermalFilms } from '../components/Films.jsx'
import { Heading } from '../components/Heading.jsx'
import { Lightbox } from '../components/Lightbox.jsx'
import { PageHeader } from '../components/PageHeader.jsx'
import { CarsFigure } from '../components/ThreadFigures.jsx'
import content from '../../content/research.yml'
import { projectId } from '../lib/projects.js'
import { lines, paragraphs } from '../lib/text.js'

const projects = (content.projects ?? []).map((project) => ({
  ...project,
  id: projectId(project.menu_name),
  figures: (project.figures ?? []).filter((figure) => figure.image),
}))
const figures = projects.flatMap((project) => project.figures)

/** The built-in animations a project can show, by the name used in the content file. */
const animations = {
  'laser pulses': ({ captions }) => (
    <figure>
      <div className="cars-plate">
        <CarsFigure />
      </div>
      <figcaption>{captions[0]}</figcaption>
    </figure>
  ),
  'dispersion dial': ({ captions }) => (
    <figure>
      <DispersionDial />
      <figcaption>{captions[0]}</figcaption>
    </figure>
  ),
  'chirp comparison': ReversalRace,
  'thermal films': ThermalFilms,
}

/** Id of the project currently crossing the upper part of the screen. */
function useCurrentProject() {
  const [current, setCurrent] = useState(projects[0]?.id)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setCurrent(entry.target.id)),
      { rootMargin: '-25% 0px -70% 0px' },
    )
    projects.forEach(({ id }) => observer.observe(document.getElementById(id)))
    return () => observer.disconnect()
  }, [])
  return current
}

export function Research() {
  const [zoomed, setZoomed] = useState(null)
  const current = useCurrentProject()
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  return (
    <>
      <PageHeader title="Research" intro={content.intro} />
      <div className="section research">
        <nav className="side-index" aria-label="Projects">
          {projects.map(({ id, menu_name }) => (
            <a key={id} href={`#${id}`} aria-current={current === id ? 'true' : undefined}>
              {current === id && <motion.i layoutId="project-mark" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
              {menu_name}
            </a>
          ))}
        </nav>
        <div>
          {projects.map((project) => {
            const Animation = animations[project.animation]
            return (
              <article key={project.id} id={project.id} className="project">
                <Heading>{project.title}</Heading>
                <p className="project-authors">{project.authors}</p>
                <p className="muted">{lines(project.places).join('; ')}</p>
                {Animation && <Animation captions={lines(project.animation_captions)} />}
                <div className="prose">
                  {paragraphs(project.text).map((paragraph) => (
                    <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                  ))}
                  {project.link?.url && (
                    <a className="arrow-link" href={project.link.url} target="_blank" rel="noreferrer">
                      {project.link.label} <PiArrowUpRightBold aria-hidden="true" />
                    </a>
                  )}
                </div>
                {project.figures.length > 0 && (
                  <div className={project.figures.length > 1 ? 'figures figures-pair' : 'figures'}>
                    {project.figures.map((figure) => (
                      <figure key={figure.image.src}>
                        <button
                          type="button"
                          className={figure.photograph ? 'plate plate-photo' : 'plate'}
                          onClick={() => setZoomed(figures.indexOf(figure))}
                          aria-label={`Enlarge figure: ${figure.caption}`}
                        >
                          <img
                            src={figure.image.src}
                            width={figure.image.w}
                            height={figure.image.h}
                            style={{ '--fit': `${Math.min(figure.image.w, (560 * figure.image.w) / figure.image.h)}px` }}
                            alt={figure.caption}
                            loading="lazy"
                          />
                          <PiArrowsOutSimpleBold aria-hidden="true" />
                        </button>
                        <figcaption>{figure.caption}</figcaption>
                      </figure>
                    ))}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </div>
      <Lightbox items={figures} index={zoomed} onChange={setZoomed} />
    </>
  )
}
