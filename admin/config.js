/**
 * The forms shown at /admin. Each entry of `singletons` edits one file in
 * content/. A new field needs a line here and a place on the page that shows it.
 * Reference: https://sveltiacms.app/docs
 */
const optional = { required: false }
const line = (name, label, more) => ({ name, label, widget: 'string', ...more })
const box = (name, label, more) => ({ name, label, widget: 'text', ...more })
const choice = (name, label, options, more) => ({ name, label, widget: 'select', options, ...more })
const photo = (name, label, more) => ({ name, label, widget: 'image', ...more })
const group = (name, label, fields, more) => ({ name, label, widget: 'object', fields, ...more })
const list = (name, label, label_singular, fields, more) => ({
  name,
  label,
  label_singular,
  widget: 'list',
  collapsed: true,
  fields,
  ...more,
})
/** A list of single lines, stored without field names. */
const plainList = (name, label, label_singular, more) => ({
  name,
  label,
  label_singular,
  widget: 'list',
  field: { name: 'item', label: label_singular, widget: 'string' },
  ...more,
})
/** A choice whose options are taken from another part of the content. */
const pick = (name, label, file, path, more) => ({
  name,
  label,
  widget: 'relation',
  collection: '_singletons',
  file,
  value_field: path,
  display_fields: [path],
  search_fields: [path],
  ...more,
})
const link = group(
  'link',
  'Link',
  [line('label', 'Words to click'), line('url', 'Web address', { type: 'url', hint: 'Starts with https://' })],
  { ...optional, collapsed: true },
)
const intro = box('intro', 'Sentence beside the page title')
const page = (name, label, icon, fields) => ({ name, label, icon, file: `content/${name}.yml`, format: 'yaml', fields })

const entry = [
  line('title', 'Title'),
  line('place', 'Place or organisation', optional),
  line('link', 'Web address', { ...optional, type: 'url' }),
  line('dates', 'Dates', { hint: 'For example: Sep 2024 – Present' }),
  box('details', 'Details', { ...optional, hint: 'Each new line is shown as its own line.' }),
]

export const config = {
  load_config_file: false,
  app_title: 'Edit the website',
  logo: { src: '/favicon.png' },
  // Signing in with a button needs a separate sign-in service, so only access tokens are offered.
  // https://sveltiacms.app/docs/backends/github explains how to add one.
  backend: { name: 'github', repo: __REPOSITORY__ || 'owner/repository', auth_methods: ['token'] },
  media_folder: 'content/images',
  public_folder: '/images',
  media_libraries: {
    default: {
      config: {
        max_file_size: 30_000_000,
        slugify_filename: true,
        transformations: { raster_image: { format: 'webp', quality: 90, width: 2400, height: 2400 } },
      },
    },
    stock_assets: { providers: [] },
  },
  output: { omit_empty_optional_fields: true },
  editor: { preview: false },
  singletons: [
    page('home', 'Home page', 'home', [
      box('intro', 'Introduction under the name'),
      box('crystal_note', 'Note under the moving crystal', { hint: 'Leave {molecules} as it is: the site puts the number there.' }),
      group('portrait', 'Portrait', [photo('image', 'Photo'), line('description', 'Describe the photo for people who cannot see it')]),
      line('greeting', 'Greeting'),
      box('summary', 'First paragraph, in large type'),
      box('about', 'About', { hint: 'Leave an empty line between paragraphs.' }),
      list(
        'research',
        'Research panels',
        'Panel',
        [
          line('title', 'Title'),
          box('text', 'Text'),
          line('label', 'Small line below', { hint: 'For example: Current research, University of Rhode Island' }),
          choice('drawing', 'Moving drawing', [
            { label: 'Laser pulses (orange)', value: 'crystal pulses' },
            { label: 'Spin wave (dark)', value: 'spin wave' },
            { label: 'Nanomagnet (blue)', value: 'nanomagnet' },
          ]),
          pick('project', 'Opens this project on the Research page', 'research', 'projects.*.menu_name'),
        ],
        { summary: '{{title}}' },
      ),
      line('timeline_heading', 'Heading of the timeline'),
      list(
        'timeline',
        'Timeline',
        'Stop',
        [
          line('year', 'Year'),
          line('school', 'University'),
          line('place', 'Town'),
          box('text', 'Text'),
          choice('drawing', 'Moving drawing', [
            { label: 'Spins turning over', value: 'spins' },
            { label: 'Spin wave', value: 'spin wave' },
            { label: 'Vibrating molecules', value: 'molecules' },
          ]),
        ],
        { summary: '{{year}} {{school}}', hint: 'Oldest first. The last one is the current university.' },
      ),
      line('papers_heading', 'Heading of the recent papers', { hint: 'The papers below it are chosen automatically: one under review and the three newest articles.' }),
    ]),
    page('research', 'Research', 'science', [
      intro,
      list(
        'projects',
        'Projects',
        'Project',
        [
          line('menu_name', 'Short name for the side menu'),
          line('title', 'Title'),
          line('authors', 'Authors'),
          box('places', 'Universities', { ...optional, hint: 'One per line.' }),
          box('text', 'Text', { hint: 'Leave an empty line between paragraphs.' }),
          list(
            'figures',
            'Figures',
            'Figure',
            [
              photo('image', 'Picture'),
              box('caption', 'Caption'),
              { name: 'photograph', label: 'This is a photograph, not a diagram', widget: 'boolean', ...optional },
            ],
            { ...optional, summary: '{{caption}}', thumbnail: 'image' },
          ),
          link,
          choice(
            'animation',
            'Built-in animation',
            [
              { label: 'Laser pulses', value: 'laser pulses' },
              { label: 'Dispersion with a dial', value: 'dispersion dial' },
              { label: 'Linear and cosine chirp side by side', value: 'chirp comparison' },
              { label: 'Two films at 300 K', value: 'thermal films' },
            ],
            { ...optional, hint: 'These were made for particular projects. Leave empty for a new project.' },
          ),
          box('animation_captions', 'Captions of the animation', { ...optional, hint: 'One per line. The last two animations have two captions.' }),
        ],
        { summary: '{{menu_name}}' },
      ),
    ]),
    page('publications', 'Publications', 'article', [
      box('intro', 'Sentence beside the page title', { hint: 'Leave {journal}, {review} and {preparation} as they are: the site counts the papers itself.' }),
      list(
        'publications',
        'Papers, talks and posters',
        'Publication',
        [
          choice('type', 'Kind', [
            { label: 'Journal article', value: 'journal' },
            { label: 'Under review', value: 'review' },
            { label: 'In preparation', value: 'preparation' },
            { label: 'Conference proceeding or talk', value: 'talk' },
            { label: 'Poster', value: 'poster' },
          ]),
          line('year', 'Year', { pattern: ['^\\d{4}$', 'Four digits, such as 2026'] }),
          box('title', 'Title'),
          box('authors', 'Authors', { hint: 'As printed on the paper, with commas between the names.' }),
          line('venue', 'Journal or conference', optional),
          line('details', 'Volume and pages, or place and date', optional),
          line('award', 'Award', optional),
          line('doi', 'DOI', { ...optional, hint: 'For example: 10.1088/1402-4896/ad1706' }),
          line('arxiv', 'arXiv number', { ...optional, hint: 'For example: 2607.12347' }),
          line('pdf', 'Link to the PDF', { ...optional, type: 'url' }),
          line('event', 'Link to the event', { ...optional, type: 'url' }),
        ],
        { summary: '{{year}} {{title}}', add_to_top: true, hint: 'The site sorts these by year, newest first.' },
      ),
      plainList('my_names', 'Ways your name is printed on papers', 'Name', { hint: 'These are shown in bold in the author lists.' }),
      group(
        'headings',
        'Headings on the page',
        [
          line('journal', 'Journal articles'),
          line('review', 'Under review'),
          line('preparation', 'In preparation'),
          line('talk', 'Conferences'),
          line('poster', 'Posters'),
        ],
        { collapsed: true },
      ),
    ]),
    page('academia', 'Academia', 'school', [
      intro,
      {
        name: 'sections',
        label: 'Sections',
        label_singular: 'Section',
        widget: 'list',
        collapsed: true,
        summary: '{{title}}',
        types: [
          {
            name: 'entries',
            label: 'Dated list',
            description: 'Education, jobs, workshops, awards',
            summary: '{{title}}',
            fields: [line('title', 'Heading'), list('entries', 'Entries', 'Entry', entry, { summary: '{{title}}, {{dates}}', add_to_top: true })],
          },
          {
            name: 'table',
            label: 'Simple table',
            description: 'Software, languages',
            summary: '{{title}}',
            fields: [line('title', 'Heading'), list('rows', 'Rows', 'Row', [line('label', 'Left side'), line('text', 'Right side')], { summary: '{{label}}: {{text}}' })],
          },
          {
            name: 'skills',
            label: 'Large abbreviations',
            description: 'Laboratory methods',
            summary: '{{title}}',
            fields: [line('title', 'Heading'), list('skills', 'Skills', 'Skill', [line('short', 'Abbreviation'), line('name', 'Full name')], { summary: '{{short}}' })],
          },
        ],
      },
    ]),
    page('gallery', 'Gallery', 'photo_library', [
      intro,
      list(
        'photos',
        'Photos',
        'Photo',
        [
          photo('image', 'Photo', { hint: 'Any size. It is made smaller for the site automatically.' }),
          line('title', 'Title'),
          box('text', 'Text', optional),
          pick('category', 'Group', 'gallery', 'categories.*'),
          line('description', 'Describe the photo for people who cannot see it'),
          link,
        ],
        { summary: '{{title}}', thumbnail: 'image', add_to_top: true },
      ),
      plainList('categories', 'Groups', 'Group', { hint: 'The buttons above the photos. Save a new group before you use it for a photo.' }),
    ]),
    page('site', 'Contact and site details', 'badge', [
      line('name', 'Name'),
      line('role', 'Position'),
      line('affiliation', 'Department and university', { hint: 'Shown at the bottom of every page.' }),
      plainList('emails', 'Email addresses', 'Email', { hint: 'The first one is shown large at the bottom of every page.' }),
      line('phone', 'Phone', { ...optional, hint: 'Start with + for a number outside the USA. Leave empty to hide it.' }),
      box('address', 'Office address', { hint: 'One line per line of the address.' }),
      group('links', 'Profile links', [
        line('scholar', 'Google Scholar', { ...optional, type: 'url' }),
        line('researchgate', 'ResearchGate', { ...optional, type: 'url' }),
        line('linkedin', 'LinkedIn', { ...optional, type: 'url' }),
        line('orcid', 'ORCID', { ...optional, type: 'url' }),
      ]),
      box('search_description', 'Description for Google and link previews', { hint: 'One or two sentences.' }),
    ]),
  ],
}
