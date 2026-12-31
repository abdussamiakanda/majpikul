import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { PiListBold, PiMoonBold, PiSunBold, PiXBold } from 'react-icons/pi'
import site from '../../content/site.yml'
import { pages } from '../lib/pages.js'
import { flipTheme, useTheme } from '../lib/theme.js'
import { Socials } from './Socials.jsx'
import { Stretch } from './Stretch.jsx'

function ThemeToggle() {
  const theme = useTheme()
  const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
  return (
    <button type="button" className="icon-button" onClick={flipTheme} aria-label={label} title={label}>
      <motion.span
        initial={false}
        animate={{ rotate: theme === 'dark' ? 360 : 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 9 }}
      >
        {theme === 'dark' ? <PiMoonBold /> : <PiSunBold />}
      </motion.span>
    </button>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    document.body.style.overflow = 'hidden'
    addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header className="site-header">
      <Link to="/" viewTransition className="site-name">
        {site.name}
      </Link>
      <nav className="site-nav" aria-label="Main">
        {pages.map(([to, label]) => (
          <NavLink key={to} to={`/${to}`} viewTransition>
            {({ isActive }) => (
              <>
                {label}
                {isActive && <motion.i layoutId="nav-mark" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <ThemeToggle />
      <button
        type="button"
        className="icon-button menu-button"
        aria-expanded={open}
        aria-controls="menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen(!open)}
      >
        {open ? <PiXBold /> : <PiListBold />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu"
            className="menu"
            aria-label="Main"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.45, ease: [0.7, 0, 0.2, 1] }}
          >
            {[['', 'Home'], ...pages].map(([to, label]) => (
              <NavLink key={to} to={`/${to}`} onClick={() => setOpen(false)}>
                {label}
              </NavLink>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

function Footer() {
  const { pathname } = useLocation()
  const email = site.emails?.[0]
  return (
    <footer className="site-footer">
      {email && pathname !== '/contact' && (
        <a className="footer-mail" href={`mailto:${email}`}>
          <Stretch from={80} to={100}>
            {email}
          </Stretch>
        </a>
      )}
      <div className="footer-row">
        <p>
          {site.name}
          <br />
          {site.affiliation}
        </p>
        <Socials />
        <p>© {new Date().getFullYear()}</p>
      </div>
    </footer>
  )
}

export function Layout() {
  const { pathname } = useLocation()
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" key={pathname}>
        <Outlet />
      </main>
      <Footer />
      <div className="light-sweep" aria-hidden="true" />
      <ScrollRestoration />
    </MotionConfig>
  )
}
