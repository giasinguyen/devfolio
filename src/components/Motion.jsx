import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { arrive, once } from './ease'

// Each word rises from behind its own line. The mask leaves room for Vietnamese accents.
export function Words({ children, delay = 0 }) {
  return children.split(' ').map((word, i) => (
    <span key={i}>
      {i > 0 && ' '}
      {/* The mask is what gets watched. The word starts fully clipped, so the browser would never call it visible. */}
      <motion.span className="word-mask" initial="below" whileInView="shown" viewport={once}>
        <motion.span className="inline-block" variants={{ below: { y: '125%' }, shown: { y: 0 } }} transition={{ duration: 0.75, ease: arrive, delay: delay + i * 0.045 }}>
          {word}
        </motion.span>
      </motion.span>
    </span>
  ))
}

// A picture that is uncovered from the bottom edge while it settles into its frame.
export function Uncover({ children, className = '', from = 'bottom' }) {
  const calm = useReducedMotion()
  const hidden = { bottom: 'inset(100% 0% 0% 0% round 16px)', left: 'inset(0% 100% 0% 0% round 16px)' }[from]
  return (
    <motion.div
      className={`overflow-hidden rounded-2xl ${className}`}
      variants={{ covered: { clipPath: hidden }, shown: { clipPath: 'inset(0% 0% 0% 0% round 16px)' } }}
      initial={calm ? 'shown' : 'covered'} whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.95, ease: arrive }}
    >
      <motion.div className="h-full" variants={{ covered: { scale: 1.14 }, shown: { scale: 1 } }} transition={{ duration: 1.3, ease: arrive }}>
        {children}
      </motion.div>
    </motion.div>
  )
}

// A tall picture that pans inside its window as the page scrolls past.
export function Pan({ children, className = '', amount = 14 }) {
  const ref = useRef(null)
  const calm = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [`${amount / 2}%`, `-${amount / 2}%`])
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div className="absolute inset-x-0" style={calm ? { top: 0, bottom: 0 } : { y, top: `-${amount / 2}%`, bottom: `-${amount / 2}%` }}>{children}</motion.div>
    </div>
  )
}
