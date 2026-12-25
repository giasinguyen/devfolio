import { Link } from 'react-router-dom'
import { ArrowRight, ArrowOut, Check, X } from './icons'
import { bySlug, picture } from '../data/projects'

function Heading({ project }) {
  return (
    <>
      <div className="flex items-center gap-4">
        <img src={project.logo} alt={`${project.name} logo`} width="56" height="56" className="rounded-xl" />
        <div>
          <h3 className="text-[clamp(1.75rem,3vw,2.5rem)]">{project.name}</h3>
          <p className="text-muted">{project.subtitle}</p>
        </div>
      </div>
      <p className="mt-5 text-[0.9375rem] text-muted">
        <span className="font-semibold text-ink">{project.kind}</span>. {project.role}. {project.period}.
      </p>
    </>
  )
}

function Links({ project }) {
  const main = project.links[0]
  return (
    <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
      <Link to={`/work/${project.slug}`} className="btn">
        Read case study<span className="sr-only"> about {project.name}</span> <ArrowRight size={19} aria-hidden="true" />
      </Link>
      <Link to={`/?demo=${project.slug}#lab`} className="link inline-flex min-h-11 items-center">Try the demo</Link>
      <a href={main.href} className="link inline-flex min-h-11 items-center gap-1">{main.label} <ArrowOut size={16} aria-hidden="true" /></a>
    </p>
  )
}

const chosen = ['Tue 18:00', 'Thu 07:00']
const booking = [
  ['Client', 'Picks two sessions'],
  ['Request', 'Carries those two sessions'],
  ['Coach', 'Sees the same two and checks the calendar'],
  ['Record', 'Stores the same two after approval'],
]

function Pace() {
  const p = bySlug('pace')
  return (
    <article className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <Heading project={p} />
        <p className="measure mt-4">{p.summary}</p>
        <Links project={p} />
      </div>
      <figure className="lg:col-span-7">
        <div className="grid grid-cols-3 gap-3 rounded-2xl bg-orange-soft p-3 sm:gap-5 sm:p-6">
          {[p.gallery[0], p.gallery[1], p.gallery[3]].map((g) => (
            <img key={g.src} src={g.src} alt={g.alt} width="560" height="1217" loading="lazy" className="w-full rounded-lg sm:rounded-xl" />
          ))}
        </div>
        <figcaption className="mt-3 text-[0.9375rem] text-muted">{p.imageNote}</figcaption>
      </figure>
      <figure className="lg:col-span-12">
        <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {booking.map(([who, what]) => (
            <li key={who} className="bg-white p-5">
              <p className="font-semibold">{who}</p>
              <p className="mt-0.5 text-[0.9375rem] text-muted">{what}</p>
              <p className="mt-4 flex flex-wrap gap-2 font-mono text-sm">
                {chosen.map((c) => <span key={c} className="rounded-md bg-orange px-2 py-1">{c}</span>)}
              </p>
            </li>
          ))}
        </ol>
        <figcaption className="mt-3 text-[0.9375rem] text-muted">The same choice at every step. Illustration with made-up sessions.</figcaption>
      </figure>
    </article>
  )
}

const reads = [
  ['Member, approved notes', true],
  ['Member, upload waiting for review', false],
  ['Group owner, upload waiting for review', false],
  ['Someone outside the group', false],
]

function CodeMentor() {
  const p = bySlug('codementor')
  return (
    <article className="grid gap-x-14 gap-y-10 lg:grid-cols-12">
      <div className="lg:order-2 lg:col-span-4">
        <Heading project={p} />
        <p className="mt-4">{p.summary}</p>
        <Links project={p} />
      </div>
      <div className="lg:col-span-8">
        <figure>
          <img {...picture(p)} sizes="(min-width: 1024px) 55vw, 92vw" alt={p.alt} width="1600" height="1000" loading="lazy" className="w-full rounded-2xl" />
          <figcaption className="mt-3 text-[0.9375rem] text-muted">{p.imageNote}</figcaption>
        </figure>
        <h4 className="mt-8 font-semibold">What may the tutor read?</h4>
        <ul className="mt-3 grid gap-x-10 border-t border-line sm:grid-cols-2">
          {reads.map(([label, ok]) => (
            <li key={label} className="flex items-center justify-between gap-4 border-b border-line py-2.5 text-[0.9375rem]">
              {label}
              <span className="flex shrink-0 items-center gap-1.5 font-semibold">
                {ok ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}
                {ok ? 'Allowed' : 'Refused'}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}

const journey = [
  ['a', 'An sends a message', 'The phone shows “Sending”.'],
  ['s', 'The server checks and saves', 'Is An in this chat? Has anyone blocked the other?'],
  ['b', 'Bình’s phone shows it', 'An’s phone changes to “Sent”.'],
  ['b', 'Bình opens the chat', 'Bình’s phone reports it to the server.'],
  ['a', 'An sees “Read”', 'Only if Bình shares read receipts.'],
]
const lane = { a: 'sm:col-start-1', s: 'sm:col-start-2', b: 'sm:col-start-3' }
const rows = ['sm:row-start-1', 'sm:row-start-2', 'sm:row-start-3', 'sm:row-start-4', 'sm:row-start-5']

function Chatly() {
  const p = bySlug('chatly')
  return (
    <article>
      <div className="grid gap-x-14 gap-y-8 lg:grid-cols-12">
        <div className="lg:col-span-5"><Heading project={p} /></div>
        <div className="lg:col-span-7">
          <p className="measure">{p.summary}</p>
          <Links project={p} />
        </div>
      </div>
      <div className="mt-10 grid items-center gap-x-14 gap-y-10 lg:grid-cols-12">
        <figure className="lg:col-span-7">
          <img {...picture(p)} sizes="(min-width: 1024px) 48vw, 92vw" alt={p.alt} width="1600" height="1000" loading="lazy" className="w-full rounded-2xl border border-line" />
          <figcaption className="mt-3 text-[0.9375rem] text-muted">{p.imageNote}</figcaption>
        </figure>
        <figure className="flex flex-col lg:col-span-5">
          <div aria-hidden="true" className="hidden grid-cols-3 gap-3 border-b-2 border-ink pb-2 font-semibold sm:grid">
            <span>An’s phone</span><span>Server</span><span>Bình’s phone</span>
          </div>
          <ol className="grid flex-1 content-between gap-y-3 py-4 sm:grid-cols-3 sm:gap-x-3">
            {journey.map(([where, title, note], i) => (
              <li key={title} className={`${lane[where]} ${rows[i]} rounded-xl bg-tint px-3 py-2.5`}>
                <p className="text-[0.9375rem] font-semibold leading-snug">{title}</p>
                <p className="mt-1 text-sm leading-snug text-muted">{note}</p>
              </li>
            ))}
          </ol>
          <figcaption className="text-[0.9375rem] text-muted">One message, from top to bottom in time.</figcaption>
        </figure>
      </div>
    </article>
  )
}

export default function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-title" className="wrap py-20 lg:py-28">
      <h2 id="work-title" className="h-section">Selected work</h2>
      <p className="measure mt-4 text-lg text-muted">One product from my job, my graduation project and a chat app I built with three classmates.</p>
      <div className="mt-14 space-y-24 lg:mt-16 lg:space-y-32">
        <Pace />
        <CodeMentor />
        <Chatly />
      </div>
    </section>
  )
}
