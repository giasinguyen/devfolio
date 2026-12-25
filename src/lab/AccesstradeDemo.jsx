import { AnimatePresence, motion } from 'framer-motion'
import { arrive } from '../components/ease'
import { copies, services, stages, tokens } from './accesstrade'
import Checks from './Checks'
import Pick from './Pick'
import Wire from './Wire'

const rows = [['Order 1042', '120,000'], ['Order 1057', '86,000'], ['Order 1063', '240,000']]

const screens = {
  fresh: { title: 'Your orders', note: 'Up to date' },
  saved: { title: 'Your orders', note: 'Saved 10 minutes ago. New orders may be missing.' },
  signin: { title: 'Sign in again', text: 'Your sign-in has expired. Nothing was changed.' },
  refused: { title: 'Not available', text: 'This page belongs to another account.' },
  error: { title: 'We can’t load your orders', text: 'Please try again in a moment.' },
}
const logs = {
  fresh: 'orders 200',
  saved: 'orders call failed, served saved copy',
  signin: 'refused: token expired',
  refused: 'refused: token names another account',
  error: 'orders call failed, no saved copy, 503',
}

// Where the request has just been, as station numbers on the wire.
function trips({ done, result }) {
  if (!done.length) return [[0, 0]]
  if (done.length === 1) return [result ? [1, 0] : [0, 1]]
  if (done.length === 2) return [result ? [2, 0] : [1, 2]]
  return [[3, 0]]
}

export default function AccesstradeDemo({ demo: { state, act } }) {
  const set = (field) => (value) => act({ type: 'set', field, value })
  const screen = screens[state.result]
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Pick label="The sign-in belongs to" options={tokens} value={state.token} onChange={set('token')} />
        <Pick label="The orders service" options={services} value={state.service} onChange={set('service')} />
        <Pick label="A copy from earlier" options={copies} value={state.copy} onChange={set('copy')} />
      </div>
      <div className="mt-6"><Wire stations={['Member', 'Our server', 'Orders service', 'Saved copy']} trips={trips(state)} turn={state.done.length} /></div>
      <div className="mt-6 grid gap-8 md:grid-cols-[1.15fr_1fr]">
        <Checks
          label="What the server does" idle="Not needed" finished={Boolean(state.result)}
          items={stages.map((stage, i) => ({ title: stage(state).title, done: state.done[i], timed: i === 1 && state.service !== 'down' }))}
        />
        <div className="flex min-h-72 flex-col overflow-hidden rounded-2xl border border-line">
          <p className="bg-orange px-4 py-3 font-semibold text-white">What the member sees</p>
          <div className="flex-1 overflow-hidden p-4" role="status" data-testid="member-screen">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={state.result ?? 'waiting'} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.24, ease: arrive }}>
                {!screen && <p className="text-muted">Press Step to follow the request.</p>}
                {screen && <p className="text-lg font-semibold">{screen.title}</p>}
                {screen?.note && <p className="mt-0.5 text-[0.9375rem] text-muted">{screen.note}</p>}
                {screen?.text && <p className="mt-1">{screen.text}</p>}
                {screen?.note && (
                  <ul className="mt-3 border-t border-line">
                    {rows.slice(0, state.result === 'saved' ? 2 : 3).map(([name, value], i) => (
                      <motion.li key={name} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: arrive, delay: 0.15 + i * 0.08 }} className="flex justify-between border-b border-line py-2 text-[0.9375rem]"><span>{name}</span><span className="tabular-nums">{value}</span></motion.li>
                    ))}
                  </ul>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          <p className="border-t border-line bg-tint px-4 py-3 text-sm"><span className="font-semibold">In our log: </span><code className="font-mono">{logs[state.result] ?? 'nothing yet'}</code></p>
        </div>
      </div>
    </div>
  )
}
