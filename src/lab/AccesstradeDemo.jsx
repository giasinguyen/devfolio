import { Check, X } from '../components/icons'
import { copies, services, stages, tokens } from './accesstrade'
import Pick from './Pick'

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
      <div className="mt-8 grid gap-8 md:grid-cols-[1.15fr_1fr]">
        <ol className="space-y-2" aria-label="What the server does">
          {stages.map((stage, i) => {
            const done = state.done[i]
            return (
              <li key={i} className={`grid grid-cols-[1.75rem_1fr] gap-x-3 rounded-xl px-4 py-3.5 ${done ? 'bg-tint' : 'border border-dashed border-line'}`}>
                <span className="mt-0.5 text-orange">{done && (done.pass ? <Check size={22} aria-hidden="true" /> : <X size={22} aria-hidden="true" />)}</span>
                <span>
                  <span className={done ? 'font-semibold' : 'text-muted'}>{stage(state).title}</span>
                  {done && <span className="block text-[0.9375rem] text-muted">{done.why}</span>}
                  {!done && state.result && <span className="block text-[0.9375rem] text-muted">Not needed</span>}
                </span>
              </li>
            )
          })}
        </ol>
        <div className="flex min-h-72 flex-col overflow-hidden rounded-2xl border border-line">
          <p className="bg-orange px-4 py-3 font-semibold text-white">What the member sees</p>
          <div className="flex-1 p-4" role="status" data-testid="member-screen">
            {!screen && <p className="text-muted">Press Step to follow the request.</p>}
            {screen && <p className="text-lg font-semibold">{screen.title}</p>}
            {screen?.note && <p className="mt-0.5 text-[0.9375rem] text-muted">{screen.note}</p>}
            {screen?.text && <p className="mt-1">{screen.text}</p>}
            {screen?.note && (
              <ul className="mt-3 border-t border-line">
                {rows.slice(0, state.result === 'saved' ? 2 : 3).map(([name, value]) => (
                  <li key={name} className="flex justify-between border-b border-line py-2 text-[0.9375rem]"><span>{name}</span><span className="tabular-nums">{value}</span></li>
                ))}
              </ul>
            )}
          </div>
          <p className="border-t border-line bg-tint px-4 py-3 text-sm"><span className="font-semibold">In our log: </span><code className="font-mono">{logs[state.result] ?? 'nothing yet'}</code></p>
        </div>
      </div>
    </div>
  )
}
