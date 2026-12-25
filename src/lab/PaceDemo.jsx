import { AnimatePresence, motion } from 'framer-motion'
import { Check, X, Clock } from '../components/icons'
import { snap, travel } from '../components/ease'
import { conflicts, paceDemo, sessions } from './pace'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// One chip per chosen session. It keeps its identity, so it travels when its place on the page changes.
const Chip = ({ id, gone }) => (
  <motion.span layoutId={`session-${id}`} transition={travel} className={`mr-1.5 inline-block rounded-md px-2 py-0.5 font-mono text-sm ${gone ? 'bg-orange-soft' : 'bg-orange text-white'}`}>{paceDemo.label(id)}</motion.span>
)

function SessionList({ ids, taken, empty }) {
  if (!ids.length) return <p className="text-muted">{empty}</p>
  return (
    <ul className="divide-y divide-line border-y border-line">
      {ids.map((id) => {
        const gone = taken.includes(id)
        return (
          <li key={id} className="flex min-h-11 items-center justify-between gap-3 py-1.5">
            <span className={gone ? 'line-through' : ''}><Chip id={id} gone={gone} /> {sessions.find((s) => s.id === id).name}</span>
            <span className="flex items-center gap-1.5 text-[0.9375rem] font-semibold">{gone ? <><X size={17} aria-hidden="true" /> No longer open</> : <><Check size={17} aria-hidden="true" /> Open</>}</span>
          </li>
        )
      })}
    </ul>
  )
}

const clientStatus = {
  pick: 'Choose one or more sessions.',
  sent: 'Request sent. Waiting for the coach.',
  review: 'The coach is looking at your request.',
  approved: 'Approved. These sessions are booked.',
  declined: 'The coach declined. Nothing was booked.',
}

export default function PaceDemo({ demo: { state, act } }) {
  const lost = conflicts(state)
  const picking = state.stage === 'pick'
  const reviewing = state.stage === 'review'
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div>
        <h3 className="text-lg font-semibold">Client’s phone</h3>
        <p className="mt-1 text-muted" data-testid="client-status">{clientStatus[state.stage]}</p>
        <div className="mt-4 space-y-2" role="group" aria-label="Sessions this week">
          {DAYS.map((day) => (
            <div key={day} className="grid grid-cols-[2.75rem_1fr] items-center gap-2">
              <span className="font-mono text-sm text-muted">{day}</span>
              <div className="flex flex-wrap gap-2">
                {sessions.filter((s) => s.day === day).map((s) => {
                  const on = state.picked.includes(s.id)
                  const gone = state.taken.includes(s.id)
                  return (
                    <button key={s.id} type="button" className="key !min-h-11 !px-3 text-left" aria-pressed={on} disabled={!picking || (gone && !on)} onClick={() => act({ type: 'toggle', id: s.id })}>
                      {gone ? <X size={16} aria-hidden="true" /> : on && <Check size={16} aria-hidden="true" />}
                      <span><span className="font-mono">{s.time}</span> {s.name}{gone && <span className="font-normal"> (full)</span>}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 min-h-8" aria-hidden="true">
          <AnimatePresence>
            {picking && state.picked.map((id) => <motion.span key={id} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0, transition: { duration: 0 } }} transition={snap} className="inline-block"><Chip id={id} /></motion.span>)}
          </AnimatePresence>
        </div>
        <button type="button" className="key key-main mt-3" disabled={!picking || !state.picked.length || lost.length > 0} onClick={() => act({ type: 'send' })}>
          {state.picked.length ? `Send ${state.picked.length} ${state.picked.length === 1 ? 'session' : 'sessions'} to the coach` : 'Send to the coach'}
        </button>
      </div>

      <div>
        <h3 className="text-lg font-semibold">Coach’s screen</h3>
        {picking && <p className="mt-1 text-muted">No request yet.</p>}
        {state.stage === 'sent' && (
          <>
            <p className="mt-1 text-muted">One new request.</p>
            <p className="mt-3 min-h-8" aria-hidden="true">{state.picked.map((id) => <Chip key={id} id={id} gone={state.taken.includes(id)} />)}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="key" onClick={() => act({ type: 'open' })}>Open the request</button>
              <button type="button" className="key" disabled={state.taken.length > 0} onClick={() => act({ type: 'take' })}><Clock size={17} aria-hidden="true" /> Fill one session first</button>
            </div>
            <p className="mt-3 text-[0.9375rem] text-muted">{state.taken.length ? 'Someone else took one of the sessions while this request was waiting.' : 'The second button lets another client take a session while this request waits.'}</p>
          </>
        )}
        {(reviewing || state.stage === 'approved' || state.stage === 'declined') && (
          <>
            <p className="mb-4 mt-1 text-muted">
              {reviewing && (lost.length ? 'One session is gone, so this request cannot be approved as it is.' : 'The same sessions the client picked.')}
              {state.stage === 'approved' && 'Recorded for this client:'}
              {state.stage === 'declined' && 'Declined. No session was recorded.'}
            </p>
            <div data-testid="coach-list">
              <SessionList ids={state.stage === 'approved' ? state.recorded : state.stage === 'declined' ? [] : state.picked} taken={state.taken} empty="No sessions." />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {reviewing && (
                <>
                  <button type="button" className="key key-main" disabled={lost.length > 0} onClick={() => act({ type: 'approve' })}>Approve</button>
                  <button type="button" className="key" onClick={() => act({ type: 'decline' })}>Decline</button>
                </>
              )}
              {((reviewing && lost.length > 0) || state.stage === 'declined') && (
                <button type="button" className="key" onClick={() => act({ type: 'repick' })}>Let the client choose again</button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
