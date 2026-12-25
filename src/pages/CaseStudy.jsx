import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowOut, ArrowRight } from '../components/icons'
import { Booking, Request } from '../components/Figures'
import { Words } from '../components/Motion'
import ProjectLink from '../components/ProjectLink'
import { arrive, once } from '../components/ease'
import { usePageMeta } from '../components/usePageMeta'
import { featured, picture } from '../data/projects'
import { skillById } from '../data/skills'
import NotFound from './NotFound'

function Study({ project, next }) {
  usePageMeta(`${project.name} case study — Nguyễn Trần Gia Sĩ`, project.line)
  const phones = project.galleryKind === 'phones'
  const facts = [
    ['Type', project.kind],
    ['Role', project.role],
    ['Time', project.period],
    project.tech && ['Built with', project.tech.map((id) => skillById(id).name).join(', ')],
  ].filter(Boolean)
  return (
    <article>
      <header className="wrap pb-12 pt-6">
        <Link to="/#work" className="link inline-flex min-h-11 items-center gap-1.5"><ArrowLeft size={18} aria-hidden="true" /> All work</Link>
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <img src={project.logo} alt="" width="72" height="72" className="size-14 rounded-2xl sm:size-[72px]" />
          <h1 className="text-[clamp(2.125rem,6vw,4.5rem)] tracking-[-0.035em]"><Words>{project.name}</Words></h1>
        </div>
        <p style={{ '--at': '180ms' }} className="rise mt-5 max-w-[34ch] text-[clamp(1.25rem,2.4vw,1.75rem)] font-medium leading-snug tracking-tight">{project.line}</p>
      </header>
      <figure className="bg-tint">
        <div className="wrap py-8 sm:py-14">
          <img {...picture(project)} data-hero-picture={project.slug} sizes="(min-width: 1312px) 1232px, 92vw" alt={project.alt} width="1600" height="1000" fetchPriority="high" className="w-full rounded-2xl" />
          <figcaption className="mt-3 text-[0.9375rem] text-muted">{project.imageNote}</figcaption>
        </div>
      </figure>

      <div className="wrap grid gap-x-14 gap-y-12 py-16 lg:grid-cols-12 lg:py-24">
        <aside className="lg:col-span-4" aria-label="Project facts">
          <div className="lg:sticky lg:top-24">
            <dl className="space-y-4">
              {facts.map(([k, v]) => <div key={k}><dt className="font-semibold">{k}</dt><dd className="text-muted">{v}</dd></div>)}
            </dl>
            <ul className="mt-6">
              {project.links.map((l) => <li key={l.href}><a href={l.href} className="link inline-flex min-h-11 items-center gap-1">{l.label} <ArrowOut size={16} aria-hidden="true" /></a></li>)}
            </ul>
            <Link to={`/?demo=${project.slug}#lab`} className="btn mt-5">Try the demo</Link>
          </div>
        </aside>
        <div className="space-y-12 lg:col-span-8">
          {project.study.map((s) => (
            <motion.section key={s.title} className="measure text-lg leading-relaxed" initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={once} transition={{ duration: 0.6, ease: arrive }}>
              <h2 className="text-[clamp(1.5rem,2.4vw,2rem)]">{s.title}</h2>
              {s.tag && <p className="mt-2 text-[0.9375rem] font-semibold text-orange-deep">{s.tag}</p>}
              {s.body.map((p) => <p key={p} className="mt-3.5">{p}</p>)}
              {s.figure && <div className="mt-6">{s.figure === 'booking' ? <Booking /> : <Request />}</div>}
              {s.note && <p className="mt-3.5 text-base text-muted">{s.note}</p>}
            </motion.section>
          ))}
        </div>
      </div>

      {project.gallery && (
        <div className="bg-tint py-16 lg:py-20">
          <div className="wrap">
            <h2 className="text-[clamp(1.5rem,2.4vw,2rem)]">More screens</h2>
            <ul className={`mt-8 grid gap-x-6 gap-y-10 ${phones ? 'grid-cols-2 lg:grid-cols-4' : 'items-start md:grid-cols-2'}`}>
              {project.gallery.map((g, i) => (
                <motion.li key={g.src} initial={{ opacity: 0, y: 60 + (i % 2) * 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={once} transition={{ duration: 0.8, ease: arrive, delay: (i % 4) * 0.08 }}>
                  <figure>
                    <img src={g.src} alt={g.alt} loading="lazy" className={`w-full rounded-xl ${phones ? 'aspect-[560/1217]' : ''}`} />
                    <figcaption className="mt-3 text-[0.9375rem] text-muted">{g.caption}</figcaption>
                  </figure>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <nav aria-label="Next project" className="wrap py-14">
        <ProjectLink slug={next.slug} className="nudge group flex items-center justify-between gap-6">
          <span className="flex items-center gap-4 text-[clamp(1.375rem,3vw,2.25rem)] font-semibold tracking-tight">
            <img src={next.logo} alt="" width="52" height="52" className="rounded-xl" />
            <span className="group-hover:underline">Next: {next.name}</span>
          </span>
          <ArrowRight size={32} aria-hidden="true" />
        </ProjectLink>
      </nav>
    </article>
  )
}

export default function CaseStudy() {
  const { slug } = useParams()
  const i = featured.findIndex((p) => p.slug === slug)
  if (i < 0) return <NotFound />
  return <Study key={slug} project={featured[i]} next={featured[(i + 1) % featured.length]} />
}
