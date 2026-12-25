import { useNavigate } from 'react-router-dom'

const NAME = 'project-picture'
const heroOf = (slug) => document.querySelector(`[data-hero-picture="${slug}"]`)

function visiblePicture(slug) {
  return [...document.querySelectorAll(`[data-picture="${slug}"]`)].find((el) => {
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.bottom > 80 && r.top < window.innerHeight
  })
}

// The router renders a moment after navigate(). The browser holds the old page until the new one is there.
const arrived = (slug) => new Promise((resolve) => {
  const deadline = performance.now() + 600
  const look = () => (heroOf(slug) || performance.now() > deadline ? resolve() : setTimeout(look, 4))
  look()
})

export function useOpenProject() {
  const navigate = useNavigate()
  return (slug) => {
    const go = () => navigate(`/work/${slug}`)
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { go(); return }
    const from = visiblePicture(slug)
    if (from) from.style.viewTransitionName = NAME
    const move = document.startViewTransition(async () => {
      go()
      await arrived(slug)
      if (from) from.style.viewTransitionName = ''
      if (from && heroOf(slug)) heroOf(slug).style.viewTransitionName = NAME
    })
    move.finished.finally(() => { if (heroOf(slug)) heroOf(slug).style.viewTransitionName = '' })
  }
}
