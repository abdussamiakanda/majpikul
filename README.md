# Md Abu Jafar Pikul's website

React site built with Vite, React Router, and Motion.

```bash
npm install
npm run dev      # local preview with live reload
npm run build    # production files in dist/
```

## Editing content

All text, links and photos are in `content/`. [HOW-TO-EDIT.md](HOW-TO-EDIT.md) explains it for people who do not write
code. There are two ways to edit:

- **The editing page at `/admin`**, a set of forms made with [Sveltia CMS](https://sveltiacms.app/docs/start).
  `admin/config.js` lists the fields.
- **The files**, in any text editor. With `npm run dev` running, the page updates as soon as a file is saved.

### Using the editing page

Every Save becomes a commit on the `main` branch, and GitHub then publishes the site again (see Publishing below).

Each editor signs in at `/admin` with a GitHub access token. The sign-in window links to the page that creates one with
the right permission filled in. The owner of the repository can use that kind of token. A collaborator on someone else's
repository needs a [classic token](https://github.com/settings/tokens/new) with the `public_repo` scope instead, because
GitHub does not let the newer kind reach other people's repositories.

To use the editor on your own computer, run `npm run dev`, open `http://localhost:5173/admin/` in Chrome or Edge, choose
"Work with Local Repository", and pick this folder. It has to be a Git repository.

### How content reaches the pages

`content-plugin.js` reads the files. Any `image:` names a file in `content/images`: it is turned upright, limited to
1760 px, given a small version for phones, and converted to WebP. A missing picture is left out with a warning. A typing
mistake stops the build and names the file and line, so the live site keeps its last good version.

### Adding a page

Add the page to `src/lib/pages.js`, which feeds the menu and gives the page its own file in the build, and add its route in
`src/main.jsx`.

## How the moving parts work

The opening screen shows the current research, and the two panels below it show the earlier work.

- `src/lib/crystal.js` models a layer of molecules whose fast internal vibration leaks into slow lattice waves. It is
  a simplified classical model, not a simulation of a particular material.
- `src/lib/pumpProbe.js` runs the time-domain CARS sequence over that crystal: pump and Stokes pulses, then a probe
  after a longer delay each time. `src/lib/crystalRenderer.js` draws both with WebGL2.
- `src/components/ThreadFigures.jsx` draws the three research panels. The nanoparticle's path comes from
  `src/lib/llg.js`, which solves the Landau–Lifshitz–Gilbert equation for it.
- `src/components/ResearchTrail.jsx` is the career strip: spins, then spin waves, then vibrating molecules.
- Animations stop for visitors who ask their device for reduced motion.

## Publishing

The site is made for GitHub Pages. `.github/workflows/publish.yml` builds and publishes it after every push to `main`.

To set it up once:

1. Create a **public** repository named exactly `<account>.github.io`, where `<account>` is the name of the GitHub account
   that owns it. Any other name puts the site in a subfolder, and its links to pictures and films would break.
2. In the repository, open Settings, then Pages, and set Source to **GitHub Actions**.
3. Push this folder to the `main` branch. The Actions tab shows the progress, and the site appears at
   `https://<account>.github.io`.

The repository is public, and so are the name and email address in each commit. GitHub offers a private "noreply" address
under Settings, Emails.

For an own domain, enter it under Settings, Pages. Nothing in the code has to change.

`npm run build` puts the finished site in `dist/`, with one file for each page and a `404.html`, so other static hosts
work too.
