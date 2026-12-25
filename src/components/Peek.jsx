import { useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { picture } from '../data/projects'

// With a mouse, the picture of the row under the pointer floats next to it. The row itself does not move.
export default function Peek({ projects, off, children }) {
  const [slug, setSlug] = useState(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const smooth = { stiffness: 260, damping: 28 }
  const left = useSpring(x, smooth)
  const top = useSpring(y, smooth)
  const project = projects.find((p) => p.slug === slug)

  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const row = e.target.closest('[data-slug]')
    // It sits in the other column, so it never covers the row it belongs to.
    const beside = Math.max(16, e.currentTarget.getBoundingClientRect().left - 356 + (e.clientX - e.currentTarget.getBoundingClientRect().left) * 0.06)
    if (!slug && row) { left.jump(beside + 40); top.jump(e.clientY - 120) }
    x.set(beside)
    y.set(Math.min(window.innerHeight - 240, Math.max(76, e.clientY - 120)))
    setSlug(row?.dataset.slug ?? null)
  }

  return (
    <div onPointerMove={move} onPointerLeave={() => setSlug(null)}>
      {children}
      <motion.div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-30 hidden w-80 lg:block" style={{ x: left, y: top }}>
        <AnimatePresence>
          {project && !off && (
            <motion.div key="frame" initial={{ opacity: 0, scale: 0.8, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ duration: 0.28, delay: 0.06 }} className="relative aspect-[16/10] overflow-hidden rounded-xl shadow-xl shadow-ink/25">
              <AnimatePresence initial={false}>
                <motion.img key={slug} src={picture(project).srcSet.split(' ')[0]} alt="" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-0 size-full object-cover object-top" />
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
