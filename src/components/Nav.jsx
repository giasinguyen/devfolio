import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { snap } from './ease'
import { profile } from '../data/profile'

const items = [
  ['work', 'Work'],
  ['lab', 'Lab'],
  ['experience', 'Experience'],
  ['skills', 'Skills'],
  ['profile', 'Profile'],
  ['contact', 'Contact'],
]

function useCurrentSection(pathname) {
  const [current, setCurrent] = useState(null)
  useEffect(() => {
    setCurrent(null)
    if (pathname !== '/') return
    // A section is current while it crosses a thin band just below the header.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setCurrent(e.target.id)
        else setCurrent((id) => (id === e.target.id ? null : id))
      }),
      { rootMargin: '-25% 0px -70% 0px' },
    )
    items.forEach(([id]) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [pathname])
  return current
}

// While the hero is behind the bar, the bar takes its colour.
function useOverHero(pathname) {
  const [over, setOver] = useState(pathname === '/')
  useEffect(() => {
    const hero = document.getElementById('top')
    setOver(Boolean(hero))
    if (!hero) return
    const observer = new IntersectionObserver(([e]) => setOver(e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [pathname])
  return over
}

export default function Nav() {
  const { pathname } = useLocation()
  const overHero = useOverHero(pathname)
  const current = useCurrentSection(pathname)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const close = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])

  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 })

  const link = (id, label, extra, slides) => (
    <Link
      to={`/#${id}`}
      onClick={() => setOpen(false)}
      aria-current={current === id ? 'location' : undefined}
      className={`${extra} relative font-medium transition-colors ${overHero && slides ? 'hover:underline hover:decoration-2 hover:underline-offset-8' : 'text-ink hover:text-orange-deep'} aria-[current]:text-orange-deep`}
    >
      {label}
      {slides && current === id && <motion.span layoutId="nav-mark" aria-hidden="true" className="absolute inset-x-3 bottom-1 h-[3px] rounded-full bg-orange" transition={snap} />}
    </Link>
  )

  return (
    <header className={`sticky top-0 z-40 transition-colors duration-300 ${overHero ? 'bg-orange text-white' : 'bg-white shadow-[0_1px_0_var(--color-line)]'}`}>
      <nav aria-label="Main" className="wrap flex h-16 items-center justify-between">
        <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
          <img src="/media/logos/giasi.webp" alt="" width="40" height="40" className="rounded-full bg-white p-0.5" />
          {profile.shortName}
        </Link>
        <div className="hidden items-center gap-1 md:flex">
          {items.map(([id, label]) => <span key={id}>{link(id, label, 'inline-flex min-h-11 items-center px-3 text-[0.9375rem]', true)}</span>)}
        </div>
        <button type="button" className="-mr-2 grid size-11 place-items-center md:hidden" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
          {open ? <X strokeWidth={1.75} /> : <Menu strokeWidth={1.75} />}
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </nav>
      <motion.span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-orange" style={{ scaleX: progress, opacity: overHero ? 0 : 1 }} />
      <div id="mobile-menu" hidden={!open} className="absolute inset-x-0 top-full border-b border-line bg-white shadow-lg shadow-ink/10 md:hidden">
        <ul className="wrap py-3">
          {items.map(([id, label], i) => <li key={id} className="rise" style={{ '--at': `${i * 40}ms`, '--from': '0.75rem' }}>{link(id, label, 'flex min-h-12 items-center text-xl')}</li>)}
        </ul>
      </div>
    </header>
  )
}
