/**
 * Turns the files in content/ into data the pages can import.
 *
 * Text comes from the .yml files. Any `image:` in them names a file in
 * content/images, of any size or common format. It is resized, turned upright
 * and converted here, and reaches the page as { src, small, w, h }.
 */
import { createHash } from 'node:crypto'
import { copyFile, mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { parse } from 'yaml'
import { pages } from './src/lib/pages.js'
import { fill } from './src/lib/text.js'

const LARGE = 1760
const SMALL = 820
const posix = (file) => file.replaceAll('\\', '/')

/** Contents of one .yml file, or an error that says where to look. */
async function readYaml(root, name) {
  try {
    return parse(await readFile(`${root}/${name}`, 'utf8')) ?? {}
  } catch (error) {
    const line = error.linePos?.[0].line
    throw new Error(`${name} has a typing mistake${line ? ` near line ${line}` : ''}. ${error.message}`, { cause: error })
  }
}

export function content() {
  let root
  let cache
  const pending = new Map()
  const contentFile = (id) => id.startsWith(`${root}/content/`) && id.endsWith('.yml')

  async function convert(source, key) {
    const record = `${cache}/${key}.json`
    const image = { src: `${cache}/${key}.webp`, small: `${cache}/${key}-small.webp` }
    try {
      return { ...image, ...JSON.parse(await readFile(record, 'utf8')) }
    } catch {
      // Not converted yet.
    }
    const { format, width, height, orientation = 1 } = await sharp(source).metadata()
    const ready = format === 'webp' && orientation === 1 && Math.max(width, height) <= LARGE
    const resized = (size, quality) =>
      sharp(source).rotate().resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true }).webp({ quality })

    // Finished files get their final name last, so an interrupted run never leaves half a picture.
    if (ready) await copyFile(source, `${image.src}.part`)
    else await resized(LARGE, 84).toFile(`${image.src}.part`)
    await rename(`${image.src}.part`, image.src)
    await sharp(source).rotate().resize({ width: SMALL, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`${image.small}.part`)
    await rename(`${image.small}.part`, image.small)

    const { width: w, height: h } = await sharp(image.src).metadata()
    await writeFile(record, JSON.stringify({ w, h }))
    return { ...image, w, h }
  }

  /** Converted picture for a file name from the content, or null with a warning. */
  async function picture(name, usedIn, warn) {
    const file = path.posix.basename(name)
    const source = `${root}/content/images/${file}`
    try {
      const { size, mtimeMs } = await stat(source)
      const label = path.parse(file).name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      const key = `${label}-${createHash('sha1').update(`${file} ${size} ${mtimeMs}`).digest('hex').slice(0, 8)}`
      if (!pending.has(key)) pending.set(key, convert(source, key).finally(() => pending.delete(key)))
      return await pending.get(key)
    } catch (error) {
      const reason = error.code === 'ENOENT' ? 'there is no such file in content/images' : 'it could not be read; save it as JPG or PNG'
      warn(`${usedIn} uses the picture "${file}", but ${reason}. The page is shown without it.`)
      return null
    }
  }

  return {
    name: 'site-content',

    async configResolved(config) {
      root = posix(config.root)
      cache = `${root}/node_modules/.cache/pictures`
      await mkdir(cache, { recursive: true })
    },

    async load(id) {
      if (!contentFile(id)) return
      const name = id.slice(root.length + 1)
      const data = await readYaml(root, name)

      const imports = []
      const link = (file) => `@@${imports.push(`import p${imports.length} from ${JSON.stringify(`${file}?url&no-inline`)}`) - 1}@@`
      const resolve = async (value) => {
        if (Array.isArray(value)) return Promise.all(value.map(resolve))
        if (!value || typeof value !== 'object') return value
        const entries = Object.entries(value).map(async ([key, inner]) => {
          if (key !== 'image' || typeof inner !== 'string') return [key, await resolve(inner)]
          const found = inner && (await picture(inner, name, (message) => this.warn(message)))
          return [key, found ? { ...found, src: link(found.src), small: link(found.small) } : null]
        })
        return Object.fromEntries(await Promise.all(entries))
      }
      const code = JSON.stringify(await resolve(data)).replace(/"@@(\d+)@@"/g, 'p$1')
      return { code: `${imports.join('\n')}\nexport default ${code}`, map: null, moduleType: 'js' }
    },

    // Search engines and link previews read these before any script runs.
    transformIndexHtml: {
      order: 'pre',
      async handler(html, { filename }) {
        if (posix(filename) !== `${root}/index.html`) return
        const site = await readYaml(root, 'content/site.yml')
        const { timeline = [] } = await readYaml(root, 'content/home.yml')
        const schools = timeline.map((stop) => stop.school)
        const person = {
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: site.name,
          description: site.search_description,
          affiliation: { '@type': 'CollegeOrUniversity', name: schools.at(-1) },
          alumniOf: schools.slice(0, -1),
          sameAs: Object.values(site.links ?? {}).filter(Boolean),
        }
        const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' })
        return [
          { tag: 'title', children: site.name, injectTo: 'head' },
          meta({ name: 'description', content: site.search_description }),
          meta({ property: 'og:title', content: site.name }),
          meta({ property: 'og:description', content: site.search_description }),
          meta({ property: 'og:type', content: 'profile' }),
          { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(person).replaceAll('<', '\\u003c'), injectTo: 'head' },
        ]
      },
    },

    /**
     * Give every page a file of its own, with its own title and description. Static hosts such as
     * GitHub Pages then answer /research with a real page, and unknown addresses with 404.html.
     */
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const home = bundle['index.html']?.source.toString()
        if (!home) return
        const site = await readYaml(root, 'content/site.yml')
        const emit = (name, title, description) => {
          const safe = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
          const source = home
            .replace(/<title>[^<]*/, () => `<title>${safe(title)} · ${safe(site.name)}`)
            .replace(/(property="og:title" content=")[^"]*/, (_, start) => `${start}${safe(title)} · ${safe(site.name)}`)
            .replace(/((?:name|property)="(?:og:)?description" content=")[^"]*/g, (_, start) => start + safe(description))
          this.emitFile({ type: 'asset', fileName: `${name}.html`, source })
        }
        for (const [name, title] of pages) {
          const { intro = `${title}: ${site.name}, ${site.affiliation}`, publications = [] } =
            name === 'contact' ? {} : await readYaml(root, `content/${name}.yml`)
          const counts = Object.fromEntries(publications.map(({ type }) => [type, publications.filter((item) => item.type === type).length]))
          emit(name, title, fill(intro, counts))
        }
        emit('404', 'Page not found', site.search_description)
      },
    },

    configureServer(server) {
      // A picture that is added or replaced under the same name has to reach the open page too.
      server.watcher.on('all', (event, file) => {
        if (!posix(file).startsWith(`${root}/content/images/`)) return
        for (const [id, module] of server.moduleGraph.idToModuleMap) {
          if (contentFile(id)) server.moduleGraph.invalidateModule(module)
        }
        server.ws.send({ type: 'full-reload' })
      })
      server.middlewares.use((request, response, next) => {
        if (request.url !== '/admin') return next()
        response.writeHead(302, { Location: '/admin/' }).end()
      })
    },
  }
}
