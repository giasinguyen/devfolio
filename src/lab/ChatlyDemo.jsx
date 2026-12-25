import { AnimatePresence, motion } from 'framer-motion'
import { Check, X, Clock } from '../components/icons'
import { arrive, snap, travel } from '../components/ease'
import Wire from './Wire'
import { SAMPLE } from './chatly'

const status = {
  sending: ['Sending', Clock],
  sent: ['Sent', Check],
  read: ['Read', Check],
  refused: ['Not sent', X],
}

function Phone({ name, children, footer }) {
  return (
    <div className="flex min-h-72 flex-col overflow-hidden rounded-2xl border border-line">
      <p className="border-b border-line bg-tint px-4 py-3 font-semibold">{name}</p>
      <div className="flex flex-1 flex-col justify-end gap-2 p-4">{children}</div>
      <div className="border-t border-line p-3">{footer}</div>
    </div>
  )
}

const STATIONS = ['An', 'Server', 'Bình']

// Shows the last hop. When Bình reads, the report and the answer to An share one step, so the answer is shown.
function trips(events) {
  const last = events.at(-1)
  if (!last) return [[0, 0]]
  const from = STATIONS.indexOf(last.from)
  return last.to === 'Both' ? [[1, 0], [1, 2]] : [[from, STATIONS.indexOf(last.to)]]
}

export default function ChatlyDemo({ demo: { state, act } }) {
  const [label, Icon] = status[state.status] ?? []
  const draft = state.status === 'draft'
  return (
    <div>
      <fieldset disabled={!draft} className="flex flex-wrap gap-x-8 disabled:text-muted">
        <legend className="mb-1 font-semibold">Before sending</legend>
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={state.receipts} onChange={() => act({ type: 'receipts' })} />Bình shares read receipts</label>
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={state.blocked} onChange={() => act({ type: 'blocked' })} />Bình has blocked An</label>
      </fieldset>

      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <Phone
          name="An’s phone"
          footer={<button type="button" className="key key-main w-full" disabled={!draft} onClick={() => act({ type: 'send' })}>Send</button>}
        >
          {draft ? (
            <motion.p layoutId="lab-bubble" transition={travel} className="rounded-xl border border-dashed border-[#a8968a] px-3.5 py-2.5 text-muted">{SAMPLE}</motion.p>
          ) : (
            <>
              <motion.p layoutId="lab-bubble" transition={travel} className="ml-8 self-end rounded-2xl rounded-br-md bg-orange px-3.5 py-2.5 text-white">{SAMPLE}</motion.p>
              <p role="status" data-testid="message-status" className="self-end overflow-hidden text-[0.9375rem] font-semibold"><motion.span key={label} className="flex items-center gap-1.5" initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 0.35, ease: arrive }}><Icon size={16} aria-hidden="true" />{label}</motion.span></p>
              {state.status === 'refused' && <p className="self-end text-[0.9375rem] text-muted">You can’t message this person.</p>}
            </>
          )}
        </Phone>
        <Phone
          name="Bình’s phone"
          footer={<button type="button" className="key w-full" disabled={!state.inbox || state.opened} onClick={() => act({ type: 'open' })}>Open the chat</button>}
        >
          {!state.inbox && <p className="m-auto text-muted">No new messages</p>}
          <AnimatePresence mode="popLayout" initial={false}>
          {state.inbox && !state.opened && <motion.p key="new" initial={{ y: 40, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={snap} className="rounded-xl border-2 border-orange px-3.5 py-2.5 font-semibold">1 new message from An</motion.p>}
          {state.opened && <motion.p key="text" initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={snap} className="mr-8 self-start rounded-2xl rounded-bl-md bg-tint px-3.5 py-2.5">{SAMPLE}</motion.p>}
          </AnimatePresence>
        </Phone>
      </div>

      <div className="mt-6"><Wire stations={STATIONS} trips={trips(state.events)} turn={state.events.length} /></div>
      <h3 className="mt-6 font-semibold">What travels between them</h3>
      <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label="Events">
        <table className="w-full min-w-[30rem] text-left text-[0.9375rem]">
          <thead><tr className="border-b-2 border-orange"><th className="py-2 pr-4 font-semibold">From</th><th className="py-2 pr-4 font-semibold">To</th><th className="py-2 font-semibold">Event</th></tr></thead>
          <tbody>
            {!state.events.length && <tr><td colSpan={3} className="py-3 text-muted">Nothing yet. Press Send.</td></tr>}
            {state.events.map((e, i) => (
              <motion.tr key={i} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: arrive }} className="border-b border-line align-top">
                <td className="py-2 pr-4">{e.from}</td>
                <td className="py-2 pr-4">{e.to === 'Both' ? 'Both phones' : e.to}</td>
                <td className="py-2"><code className="font-mono text-sm">{e.name}</code>{e.note && <span className="block text-muted">{e.note}</span>}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
