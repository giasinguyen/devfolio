import { Check, X } from '../components/icons'
import { actions, CHECKS, check, people, resources } from './codementor'

function Pick({ label, options, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.9375rem] font-semibold">{label}</span>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(options).map(([id, o]) => <option key={id} value={id}>{o.label}</option>)}
      </select>
    </label>
  )
}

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

      <ol className="mt-6 space-y-2" aria-label="Checks in order">
        {Array.from({ length: CHECKS }, (_, i) => {
          const done = state.done[i]
          const skipped = !done && state.result
          return (
            <li key={i} className={`grid grid-cols-[1.75rem_1fr] gap-x-3 rounded-xl px-4 py-3 ${done ? 'bg-tint' : 'border border-dashed border-line'}`}>
              <span className="mt-0.5">{done && (done.pass ? <Check size={22} aria-hidden="true" /> : <X size={22} aria-hidden="true" />)}</span>
              <span>
                <span className={done ? 'font-semibold' : 'text-muted'}>{check(state, i).title}</span>
                {done && <span className="block text-[0.9375rem] text-muted"><span className="sr-only">{done.pass ? 'Passed. ' : 'Failed. '}</span>{done.why}</span>}
                {skipped && <span className="block text-[0.9375rem] text-muted">Not reached</span>}
              </span>
            </li>
          )
        })}
      </ol>

      <p role="status" data-testid="decision" className={`mt-5 rounded-xl px-4 py-3.5 text-lg font-semibold ${state.result === 'allow' ? 'bg-orange' : state.result === 'deny' ? 'bg-ink text-white' : 'bg-white text-muted'}`}>
        {state.result === 'allow' && 'Allow. The answer is shown with its sources.'}
        {state.result === 'deny' && `Deny. ${state.done.at(-1).why}`}
        {!state.result && 'Press Step to run the checks one by one.'}
      </p>
    </div>
  )
}
