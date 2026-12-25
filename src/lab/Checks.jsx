import { motion } from 'framer-motion'
import { Check, X } from '../components/icons'
import { arrive, snap } from '../components/ease'

// Shared by the two demos that run checks in order. A failed check shakes its mark once.
export default function Checks({ label, items, finished, idle = 'Not reached' }) {
  return (
    <ol className="space-y-2" aria-label={label}>
      {items.map(({ title, done, timed }, i) => (
        <li key={i} className={`relative grid grid-cols-[1.75rem_1fr] gap-x-3 overflow-hidden rounded-xl px-4 py-3 ${done ? '' : 'border border-dashed border-line'}`}>
          {done && <motion.span aria-hidden="true" className="absolute inset-0 origin-left bg-tint" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.5, ease: arrive }} />}
          <span className="relative mt-0.5 text-orange">
            {done && (
              <motion.span className="block" initial={{ scale: 0 }} animate={done.pass ? { scale: 1 } : { scale: 1, x: [0, -5, 5, -3, 3, 0] }} transition={done.pass ? snap : { scale: snap, x: { duration: 0.45, delay: timed ? 0.75 : 0.1 } }}>
                {done.pass ? <Check size={22} aria-hidden="true" /> : <X size={22} aria-hidden="true" />}
              </motion.span>
            )}
          </span>
          <span className="relative">
            <span className={done ? 'font-semibold' : 'text-muted'}>{title}</span>
            {done && <motion.span className="block text-[0.9375rem] text-muted" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: arrive, delay: 0.1 }}><span className="sr-only">{done.pass ? 'Passed. ' : 'Failed. '}</span>{done.why}</motion.span>}
            {done && timed && (
              <span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-orange-soft">
                <motion.span className="block h-full origin-left rounded-full bg-orange" initial={{ scaleX: 0 }} animate={{ scaleX: done.pass ? 0.35 : 1 }} transition={{ duration: done.pass ? 0.35 : 0.8, ease: 'linear' }} />
              </span>
            )}
            {!done && finished && <span className="block text-[0.9375rem] text-muted">{idle}</span>}
          </span>
        </li>
      ))}
    </ol>
  )
}
