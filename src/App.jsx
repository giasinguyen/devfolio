import { useLayoutEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Home from './pages/Home'
import CaseStudy from './pages/CaseStudy'
import NotFound from './pages/NotFound'

// Section names used by the previous version of the site. Old links keep working.
const OLD_ANCHORS = { about: 'profile', projects: 'work', 'tech-stack': 'skills', resume: 'experience' }

function ScrollToTarget() {
  const { pathname, hash, key } = useLocation()
  const type = useNavigationType()
  useLayoutEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      const target = document.getElementById(OLD_ANCHORS[id] ?? id)
      // Back and Forward keep the position the browser remembers. A first visit has no position yet.
      if (target && (type !== 'POP' || key === 'default')) target.scrollIntoView()
    } else if (type !== 'POP') {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [pathname, hash, key, type])
  return null
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50">
        Skip to content
      </a>
      <ScrollToTarget />
      <Nav />
      <main id="main" tabIndex={-1} className="overflow-x-clip outline-none">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work/:slug" element={<CaseStudy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </MotionConfig>
  )
}
