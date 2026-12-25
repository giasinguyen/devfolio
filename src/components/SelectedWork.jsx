import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, ArrowOut } from './icons'
import { bySlug, picture } from '../data/projects'
import { Journey, Reads, Request } from './Figures'
import Live from './Live'
import { soFar } from './soFar'
import { Pan, Uncover, Words } from './Motion'
import ProjectLink from './ProjectLink'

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
  const link = 'link inline-flex min-h-11 items-center gap-1'
  return (
    <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
      <ProjectLink slug={project.slug} className="btn">
        Read case study<span className="sr-only"> about {project.name}</span> <ArrowRight size={19} aria-hidden="true" />
      </ProjectLink>
      <Link to={`/?demo=${project.slug}#lab`} className={link}>Try the demo</Link>
      <a href={main.href} className={link}>{main.label} <ArrowOut size={16} aria-hidden="true" /></a>
    </p>
  )
}

// The main job takes most of the width. Pace runs beside it, smaller.
function Jobs() {
  const at = bySlug('accesstrade')
  const pace = bySlug('pace')
  const ref = useRef(null)
  const calm = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.3'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.93, 1])
  const lift = useTransform(scrollYProgress, [0, 1], [140, 0])
  return (
    <div ref={ref} className="grid gap-6 lg:grid-cols-12">
      <motion.article style={calm ? undefined : { scale }} className="flex origin-bottom-left flex-col rounded-3xl bg-tint p-6 sm:p-10 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <img src="/media/logos/accesstrade.webp" alt="ACCESSTRADE logo" width="350" height="50" className="h-7 w-auto sm:h-8" />
          <Live />
        </div>
        <h3 className="mt-6 text-[clamp(2rem,3.6vw,3rem)]">{at.name}</h3>
        <p className="mt-2 text-muted"><span className="font-semibold text-ink">{at.kind}</span>. {at.role}. {at.period}, {soFar('2026-06')}.</p>
        <p className="measure mt-4 text-lg leading-relaxed">{at.summary}</p>
        <Links project={at} />
        <div className="mt-9"><Request /></div>
        <figure className="mt-9">
          <Uncover><img {...picture(at)} data-picture="accesstrade" sizes="(min-width: 1024px) 50vw, 88vw" alt={at.alt} width="1600" height="1000" loading="lazy" className="aspect-[16/8] w-full object-cover object-top" /></Uncover>
          <figcaption className="mt-3 text-[0.9375rem] text-muted">{at.imageNote}</figcaption>
        </figure>
      </motion.article>
      <motion.article style={calm ? undefined : { y: lift }} className="flex flex-col rounded-3xl border border-line bg-white p-6 sm:p-8 lg:col-span-4">
        <Heading project={pace} />
        <p className="mt-3"><Live /></p>
        <p className="mt-4">{pace.summary}</p>
        <Links project={pace} />
        <figure className="mt-8 flex flex-1 flex-col">
          <Pan className="min-h-96 flex-1 rounded-2xl" amount={26}>
            <img src={pace.gallery[0].src} data-picture="pace" alt={pace.gallery[0].alt} width="560" height="1217" loading="lazy" className="size-full object-cover object-top" />
          </Pan>
          <figcaption className="mt-3 text-[0.9375rem] text-muted">Active Fox, from its public App Store page.</figcaption>
        </figure>
      </motion.article>
    </div>
  )
}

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
          <Uncover from="left" className="border border-line"><img {...picture(p)} data-picture="codementor" sizes="(min-width: 1024px) 55vw, 92vw" alt={p.alt} width="1600" height="1000" loading="lazy" className="w-full" /></Uncover>
          <figcaption className="mt-3 text-[0.9375rem] text-muted">{p.imageNote}</figcaption>
        </figure>
        <h4 className="mt-8 font-semibold">What may the tutor read?</h4>
        <Reads />
      </div>
    </article>
  )
}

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
          <Uncover><img {...picture(p)} data-picture="chatly" sizes="(min-width: 1024px) 48vw, 92vw" alt={p.alt} width="1600" height="1000" loading="lazy" className="w-full" /></Uncover>
          <figcaption className="mt-3 text-[0.9375rem] text-muted">{p.imageNote}</figcaption>
        </figure>
        <Journey />
      </div>
    </article>
  )
}

export default function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-title" className="wrap py-20 lg:py-28">
      <h2 id="work-title" className="h-section"><Words>Selected work</Words></h2>
      <p className="measure mt-4 text-lg text-muted">My two jobs, my graduation project and a chat app I built with three classmates.</p>
      <div className="mt-14 space-y-24 lg:mt-16 lg:space-y-32">
        <Jobs />
        <CodeMentor />
        <Chatly />
      </div>
    </section>
  )
}
