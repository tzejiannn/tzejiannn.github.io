import { useLayoutEffect, useRef } from 'react'
import { Routes, Route, Outlet, Navigate, NavLink, Link, useLocation } from 'react-router-dom'

import Home        from './components/panels/home'
import Projects    from './components/panels/Projects'
import Resume      from './components/panels/resume'
import Blog        from './components/panels/Blog'
import Contact     from './components/panels/Contact'
import Travels     from './components/panels/Travels'
import ProjectPage from './pages/projects/ProjectPage'
import BlogPost    from './pages/blog/BlogPost'
import { SECTIONS } from './data/sections'

function Layout() {
  const { pathname } = useLocation()
  const main = useRef(null)

  useLayoutEffect(() => {
    main.current.scrollTop = 0
  }, [pathname])

  return (
    <>
      <header className="bar">
        <Link to="/" className="bar-name">Joel Ang</Link>
        <nav aria-label="Main">
          {SECTIONS.map(s => <NavLink key={s.id} to={s.path}>{s.label}</NavLink>)}
        </nav>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        <Outlet />
      </main>
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:slug" element={<ProjectPage />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/travels" element={<Travels />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
