const chosen = ['Tue 18:00', 'Thu 07:00']
const booking = [
  ['Client', 'Picks two sessions'],
  ['Request', 'Carries those two sessions'],
  ['Coach', 'Sees the same two and checks the calendar'],
  ['Record', 'Stores the same two after approval'],
]

export function Booking() {
  return (
    <figure>
      <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
        {booking.map(([who, what]) => (
          <li key={who} className="bg-white p-5">
            <p className="font-semibold">{who}</p>
            <p className="mt-0.5 text-[0.9375rem] text-muted">{what}</p>
            <p className="mt-4 flex flex-wrap gap-2 font-mono text-sm text-white">
              {chosen.map((c) => <span key={c} className="rounded-md bg-orange px-2 py-1">{c}</span>)}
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

export function Request({ onOrange = false }) {
  return (
    <figure>
      <ol className="grid gap-3 md:grid-cols-3">
        {request.map(([title, text, otherwise]) => (
          <li key={title} className={`rounded-xl p-4 ${onOrange ? 'bg-orange-deep' : 'bg-tint'}`}>
            <p className="font-semibold leading-snug">{title}</p>
            <p className={`mt-1.5 text-[0.9375rem] leading-snug ${onOrange ? '' : 'text-muted'}`}>{text}</p>
            <p className={`mt-3 border-t pt-2.5 text-sm font-medium ${onOrange ? 'border-white/35' : 'border-orange-soft'}`}>{otherwise}</p>
          </li>
        ))}
      </ol>
      <figcaption className={`mt-3 text-[0.9375rem] ${onOrange ? '' : 'text-muted'}`}>How a request is handled, in general terms.</figcaption>
    </figure>
  )
}
