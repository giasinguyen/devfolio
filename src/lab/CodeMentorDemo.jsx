import { motion } from 'framer-motion'
import { snap } from '../components/ease'
import Checks from './Checks'
import Pick from './Pick'
import { actions, CHECKS, check, people, resources } from './codementor'

export default function CodeMentorDemo({ demo: { state, act } }) {
  const set = (field) => (value) => act({ type: 'set', field, value })
  const who = people[state.person]
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Pick label="Who is asking" options={people} value={state.person} onChange={set('person')} />
        <Pick label="About which source" options={resources} value={state.resource} onChange={set('resource')} />
        <Pick label="What the assistant should do" options={actions} value={state.action} onChange={set('action')} />
      </div>
      <label className="mt-4 flex min-h-11 items-center gap-3">
        <input type="checkbox" className="size-5" checked={state.revoked} onChange={(e) => set('revoked')(e.target.checked)} />
        Remove this person’s access while the answer is being written
      </label>

      <dl className="mt-4 grid gap-4 border-y border-line py-4 sm:grid-cols-2">
        <div><dt className="font-semibold">The person’s own rights</dt><dd className="text-muted">{who.canRead ? 'Read documents in this group' : who.member ? 'Join the group, but not read documents' : 'None in this group'}</dd></div>
        <div><dt className="font-semibold">Rights lent to the assistant</dt><dd className="text-muted">Read and explain approved sources. Never edit.</dd></div>
      </dl>

      <div className="mt-6">
        <Checks label="Checks in order" finished={Boolean(state.result)} items={Array.from({ length: CHECKS }, (_, i) => ({ title: check(state, i).title, done: state.done[i] }))} />
      </div>

      <motion.p key={state.result ?? 'open'} initial={{ scale: state.result ? 0.9 : 1, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={snap} role="status" data-testid="decision" className={`mt-5 rounded-xl px-4 py-3.5 text-lg font-semibold ${state.result === 'allow' ? 'bg-orange text-white' : state.result === 'deny' ? 'border-2 border-orange text-orange-deep' : 'bg-white text-muted'}`}>
        {state.result === 'allow' && 'Allow. The answer is shown with its sources.'}
        {state.result === 'deny' && `Deny. ${state.done.at(-1).why}`}
        {!state.result && 'Press Step to run the checks one by one.'}
      </motion.p>
    </div>
  )
}
