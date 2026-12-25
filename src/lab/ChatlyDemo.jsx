import { Check, X, Clock } from '../components/icons'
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
            <p className="rounded-xl border border-dashed border-[#a8968a] px-3.5 py-2.5 text-muted">{SAMPLE}</p>
          ) : (
            <>
              <p className="ml-8 self-end rounded-2xl rounded-br-md bg-orange px-3.5 py-2.5 text-white">{SAMPLE}</p>
              <p role="status" data-testid="message-status" className="flex items-center gap-1.5 self-end text-[0.9375rem] font-semibold"><Icon size={16} aria-hidden="true" />{label}</p>
              {state.status === 'refused' && <p className="self-end text-[0.9375rem] text-muted">You can’t message this person.</p>}
            </>
          )}
        </Phone>
        <Phone
          name="Bình’s phone"
          footer={<button type="button" className="key w-full" disabled={!state.inbox || state.opened} onClick={() => act({ type: 'open' })}>Open the chat</button>}
        >
          {!state.inbox && <p className="m-auto text-muted">No new messages</p>}
          {state.inbox && !state.opened && <p className="rounded-xl border-2 border-orange px-3.5 py-2.5 font-semibold">1 new message from An</p>}
          {state.opened && <p className="mr-8 self-start rounded-2xl rounded-bl-md bg-tint px-3.5 py-2.5">{SAMPLE}</p>}
        </Phone>
      </div>

      <h3 className="mt-7 font-semibold">What travels between them</h3>
      <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label="Events">
        <table className="w-full min-w-[30rem] text-left text-[0.9375rem]">
          <thead><tr className="border-b-2 border-orange"><th className="py-2 pr-4 font-semibold">From</th><th className="py-2 pr-4 font-semibold">To</th><th className="py-2 font-semibold">Event</th></tr></thead>
          <tbody>
            {!state.events.length && <tr><td colSpan={3} className="py-3 text-muted">Nothing yet. Press Send.</td></tr>}
            {state.events.map((e, i) => (
              <tr key={i} className="border-b border-line align-top">
                <td className="py-2 pr-4">{e.from}</td>
                <td className="py-2 pr-4">{e.to === 'Both' ? 'Both phones' : e.to}</td>
                <td className="py-2"><code className="font-mono text-sm">{e.name}</code>{e.note && <span className="block text-muted">{e.note}</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
