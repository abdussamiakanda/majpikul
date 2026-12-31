import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import '@fontsource-variable/anybody/standard.css'
import '@fontsource-variable/instrument-sans/wght.css'
import '@fontsource-variable/stix-two-text/wght.css'
import '@fontsource-variable/stix-two-text/wght-italic.css'
import './styles/base.css'
import './styles/components.css'
import './styles/pages.css'
import { Layout } from './components/Layout.jsx'
import { Home } from './pages/Home.jsx'

const page = (load, name) => async () => ({ Component: (await load())[name] })

const router = createBrowserRouter([
  {
    Component: Layout,
    HydrateFallback: () => null,
    children: [
      { index: true, Component: Home },
      { path: 'home', Component: Home },
      { path: 'research', lazy: page(() => import('./pages/Research.jsx'), 'Research') },
      { path: 'publications', lazy: page(() => import('./pages/Publications.jsx'), 'Publications') },
      { path: 'academia', lazy: page(() => import('./pages/Academia.jsx'), 'Academia') },
      { path: 'gallery', lazy: page(() => import('./pages/Gallery.jsx'), 'Gallery') },
      { path: 'contact', lazy: page(() => import('./pages/Contact.jsx'), 'Contact') },
      { path: '*', lazy: page(() => import('./pages/NotFound.jsx'), 'NotFound') },
    ],
  },
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
