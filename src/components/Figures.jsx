import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { arrive, once, travel } from './ease'
import { Check, X } from './icons'

// Walks through `count` steps when the figure comes into view, and again when asked.
function useWalk(count, pace = 850) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })
  const calm = useReducedMotion()
  const [at, setAt] = useState(-1)
  useEffect(() => { if (seen) setAt(calm ? count : 0) }, [seen, calm, count])
  useEffect(() => {
    if (at < 0 || at >= count) return
    const id = setTimeout(() => setAt(at + 1), pace)
    return () => clearTimeout(id)
  }, [at, count, pace])
  return { ref, at, again: () => { if (!calm && at >= count) setAt(0) } }
}

const chosen = ['Tue 18:00', 'Thu 07:00']
const booking = [
  ['Client', 'Picks two sessions'],
  ['Request', 'Carries those two sessions'],
  ['Coach', 'Sees the same two and checks the calendar'],
  ['Record', 'Stores the same two after approval'],
]

export function Booking() {
  const { ref, at, again } = useWalk(booking.length, 700)
  return (
    <figure ref={ref} onPointerEnter={again}>
      <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
        {booking.map(([who, what], i) => (
          <li key={who} className="bg-white p-5">
            <p className="font-semibold">{who}</p>
            <p className="mt-0.5 text-[0.9375rem] text-muted">{what}</p>
            <p className="mt-4 flex min-h-7 flex-wrap gap-2 font-mono text-sm text-white">
              {chosen.map((c, j) => (
                <motion.span key={c} className="rounded-md bg-orange px-2 py-1" initial={false} animate={at >= i ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: -36, scale: 0.8 }} transition={{ ...travel, delay: j * 0.09 }}>{c}</motion.span>
              ))}
            </p>
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 text-[0.9375rem] text-muted">The same choice at every step. Illustration with made-up sessions.</figcaption>
    </figure>
  )
}

const request = [
  ['Who is asking?', 'The account comes from the verified token.', 'If not: stop here'],
  ['Ask, with a time limit', 'The database, the cache or another service.', 'If it fails: next step'],
  ['Say what is known', 'The last saved copy, or a clear “try again”.', 'Never a guess'],
]

// The dot is one request. It visits the three steps in order.
export function Request({ onOrange = false }) {
  const { ref, at, again } = useWalk(request.length)
  const stop = Math.min(Math.max(at, 0), request.length - 1)
  const line = onOrange ? 'bg-white/35' : 'bg-orange-soft'
  const dot = onOrange ? 'bg-white' : 'bg-orange'
  // The step in progress lights up. The others stay readable.
  const look = onOrange
    ? { now: { backgroundColor: '#ffffff', color: '#ad3700' }, rest: { backgroundColor: '#ad3700', color: '#ffffff' } }
    : { now: { backgroundColor: '#ffdccb', color: '#1f1510' }, rest: { backgroundColor: '#fff5ef', color: '#1f1510' } }
  return (
    <figure ref={ref} onPointerEnter={again}>
      <div aria-hidden="true" className="relative mb-3 hidden h-4 md:block">
        <span className={`absolute inset-x-[16.66%] top-1/2 h-0.5 -translate-y-1/2 ${line}`} />
        <motion.span className={`absolute left-[16.66%] top-1/2 h-0.5 w-[66.68%] origin-left -translate-y-1/2 ${dot}`} initial={{ scaleX: 0 }} animate={{ scaleX: at < 0 ? 0 : stop / 2 }} transition={travel} />
        {request.map((_, i) => <span key={i} className={`absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full ${at >= i ? dot : line}`} style={{ left: `${16.66 + i * 33.34}%` }} />)}
        <motion.span className="absolute inset-y-0 left-0 w-full" initial={{ x: '0%', opacity: 0 }} animate={{ x: `${stop * 33.34}%`, opacity: at < 0 ? 0 : 1 }} transition={travel}>
          <span className={`absolute left-[16.66%] top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full ${dot} ${onOrange ? 'ring-4 ring-white/30' : 'ring-4 ring-orange-soft'}`} />
        </motion.span>
      </div>
      <ol className="grid gap-3 md:grid-cols-3">
        {request.map(([title, text, otherwise], i) => (
          <motion.li key={title} className="rounded-xl p-4" initial={false} animate={{ y: at === i ? -8 : 0, ...(at === i ? look.now : look.rest) }} transition={{ duration: 0.4, ease: arrive }}>
            <p className="font-semibold leading-snug">{title}</p>
            <p className={`mt-1.5 text-[0.9375rem] leading-snug ${onOrange ? '' : 'text-muted'}`}>{text}</p>
            <p className={`mt-3 border-t pt-2.5 text-sm font-medium ${onOrange ? 'border-current/35' : 'border-orange-soft'}`}>{otherwise}</p>
          </motion.li>
        ))}
      </ol>
      <figcaption className={`mt-3 text-[0.9375rem] ${onOrange ? '' : 'text-muted'}`}>How a request is handled, in general terms.</figcaption>
    </figure>
  )
}

const reads = [
  ['Member, approved notes', true],
  ['Member, upload waiting for review', false],
  ['Group owner, upload waiting for review', false],
  ['Someone outside the group', false],
]

export function Reads() {
  return (
    <ul className="mt-3 grid gap-x-10 border-t border-line sm:grid-cols-2">
      {reads.map(([label, ok], i) => (
        <li key={label} className="flex items-center justify-between gap-4 border-b border-line py-2.5 text-[0.9375rem]">
          {label}
          <motion.span
            className={`flex shrink-0 items-center gap-1.5 font-semibold ${ok ? '' : 'text-orange-deep'}`}
            initial={{ opacity: 0, scale: 1.9, rotate: ok ? 0 : -9 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={once}
            transition={{ duration: 0.38, ease: arrive, delay: 0.25 + i * 0.16 }}
          >
            {ok ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}
            {ok ? 'Allowed' : 'Refused'}
          </motion.span>
        </li>
      ))}
    </ul>
  )
}

const journey = [
  [0, 'An sends a message', 'The phone shows “Sending”.'],
  [1, 'The server checks and saves', 'Is An in this chat? Has anyone blocked the other?'],
  [2, 'Bình’s phone shows it', 'An’s phone changes to “Sent”.'],
  [2, 'Bình opens the chat', 'Bình’s phone reports it to the server.'],
  [0, 'An sees “Read”', 'Only if Bình shares read receipts.'],
]
const columns = ['sm:col-start-1', 'sm:col-start-2', 'sm:col-start-3']
const rows = ['sm:row-start-1', 'sm:row-start-2', 'sm:row-start-3', 'sm:row-start-4', 'sm:row-start-5']

// Each step arrives from the lane where the previous one happened.
export function Journey() {
  const { ref, at, again } = useWalk(journey.length, 620)
  return (
    <figure ref={ref} onPointerEnter={again} className="flex flex-col lg:col-span-5">
      <div aria-hidden="true" className="hidden grid-cols-3 gap-3 border-b-2 border-orange pb-2 font-semibold sm:grid">
        {['An’s phone', 'Server', 'Bình’s phone'].map((name, i) => {
          const live = at >= 0 && at < journey.length && journey[at][0] === i
          return <span key={name} className="flex items-center gap-2"><motion.span className="size-2 rounded-full bg-orange" initial={false} animate={{ scale: live ? 1 : 0 }} transition={travel} />{name}</span>
        })}
      </div>
      <ol className="grid flex-1 content-between gap-y-3 py-4 sm:grid-cols-3 sm:gap-x-3">
        {journey.map(([lane, title, note], i) => {
          const from = i ? Math.sign(journey[i - 1][0] - lane) * 90 : 0
          return (
            <motion.li
              key={title} className={`${columns[lane]} ${rows[i]} rounded-xl px-3 py-2.5`}
              initial={false} animate={at >= i ? { opacity: 1, x: 0, y: 0, backgroundColor: at === i ? '#ffdccb' : '#fff5ef' } : { opacity: 0, x: from, y: from ? 0 : -18, backgroundColor: '#ffdccb' }} transition={travel}
            >
              <p className="text-[0.9375rem] font-semibold leading-snug">{title}</p>
              <p className="mt-1 text-sm leading-snug text-muted">{note}</p>
            </motion.li>
          )
        })}
      </ol>
      <figcaption className="text-[0.9375rem] text-muted">One message, from top to bottom in time.</figcaption>
    </figure>
  )
}
