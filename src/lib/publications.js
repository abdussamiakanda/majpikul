import content from '../../content/publications.yml'
import { fill } from './text.js'

export const kinds = Object.entries(content.headings).map(([id, label]) => ({ id, label }))

/** Any of these spellings is the site's owner and gets emphasised in author lists. */
export const myNames = content.my_names ?? []

/** Newest first; papers from the same year keep the order of the content file. */
export const publications = (content.publications ?? [])
  .map((item) => ({
    ...item,
    authors: (item.authors ?? '').split(/,\s*(?:and\s+)?|\s+and\s+/).map((name) => name.trim()).filter(Boolean),
  }))
  .sort((a, b) => b.year - a.year)

export const count = (type) => publications.filter((item) => item.type === type).length
export const intro = fill(content.intro, Object.fromEntries(kinds.map(({ id }) => [id, count(id)])))

/** The bare identifier, whether it was entered alone or as a link. */
const bare = (id, prefix) => (id ? String(id).trim().replace(prefix, '') : '')
export const doiLink = (item) => item.doi && `https://doi.org/${bare(item.doi, /^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)/i)}`
export const arxivLink = (item) => item.arxiv && `https://arxiv.org/abs/${bare(item.arxiv, /^(https?:\/\/arxiv\.org\/(abs|pdf)\/|arxiv:\s*)/i)}`

export function citation(item) {
  const venue = item.type === 'review' ? `Submitted to ${item.venue}` : item.venue
  const where = [venue, item.details].filter(Boolean).join(', ')
  const link = doiLink(item) || arxivLink(item)
  return `${item.authors.join(', ')}. “${item.title}.” ${where ? `${where} ` : ''}(${item.year}).${link ? ` ${link}` : ''}`
}
