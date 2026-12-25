import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Github, Linkedin } from 'lucide-react'
import { jobs, profile } from '../data/profile'
import { bySlug } from '../data/projects'
import DeskStage from './DeskStage'
import Live from './Live'
import { arrive } from './ease'
import ProjectKeys from './ProjectKeys'
import ProjectLink from './ProjectLink'
import { useSceneMode } from './useSceneMode'

// The first view animates with CSS, so it starts with the first paint and never waits for a script.
const Rise = ({ at, children }) => <span className="word-mask"><span className="rise" style={{ '--at': `${at}ms` }}>{children}</span></span>

const Swap = ({ id, children }) => (
  <AnimatePresence mode="popLayout" initial={false}>
    <motion.span key={id} className="inline-block" initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-100%', opacity: 0 }} transition={{ duration: 0.38, ease: arrive }}>
      {children}
    </motion.span>
  </AnimatePresence>
)

export default function Hero() {
  const wrap = useRef(null)
  const words = useRef(null)
  const [selected, setSelected] = useState('accesstrade')
  const mode = useSceneMode()
  const project = bySlug(selected)
  const stage = (className) => <DeskStage wrap={wrap} words={words} mode={mode} selected={selected} onSelect={setSelected} className={className} />

  // One orange stage. The text and the desk stand on the same ground, with nothing between them.
  return (
    <section ref={wrap} id="top" aria-labelledby="hero-name" className={`on-orange relative rounded-b-[2rem] bg-orange text-white xl:rounded-b-[3rem] ${mode.scroll ? 'h-[170svh]' : ''}`}>
      <div className={`relative ${mode.scroll ? 'sticky top-16 h-[calc(100svh-4rem)] min-h-[39rem]' : 'xl:min-h-[max(39rem,calc(100svh-4rem))]'}`}>
        {mode.beside && stage('absolute inset-0')}
        <div className="wrap pointer-events-none relative flex flex-col justify-center py-10 xl:absolute xl:inset-0 xl:py-6">
          <div ref={words} className="flex max-w-[35rem] flex-col gap-6 *:pointer-events-auto">
            <div>
              <h1 id="hero-name" className="text-[clamp(2.75rem,min(6.1vw,10.5svh),6rem)] leading-[1.04] tracking-[-0.04em]">
                <span className="block whitespace-nowrap"><Rise at={0}>Nguyễn</Rise> <Rise at={70}>Trần</Rise></span>{' '}
                <span className="block whitespace-nowrap"><Rise at={140}>Gia</Rise> <Rise at={210}>Sĩ</Rise></span>
              </h1>
              <p className="rise mt-2.5" style={{ '--at': '260ms' }}>{profile.handle}</p>
              <p style={{ '--at': '320ms' }} className="rise mt-4 text-[clamp(1.375rem,2vw,1.875rem)] font-semibold leading-tight tracking-tight">{profile.title}</p>
              <p style={{ '--at': '370ms' }} className="rise mt-1">{profile.level}, {profile.city}</p>
            </div>
            <p style={{ '--at': '430ms' }} className="rise max-w-[41ch] text-lg leading-relaxed">
              I build web and mobile applications, mostly with Java and Spring Boot on the server. My main job is at ACCESSTRADE Global, alongside product work at Pace Training and my graduation project, CodeMentor.
            </p>
            <ul className="flex flex-wrap gap-4" aria-label="Where I work now">
              {jobs.map((job, i) => (
                <li key={job.id} className="rise" style={{ '--at': `${500 + i * 80}ms` }}>
                  <Link to="/#experience" className="live-card nudge block rounded-xl bg-white px-4 py-3 text-ink" style={{ '--wait': `${i * -1.8}s` }}>
                    <span className="flex h-8 items-center gap-2.5 font-semibold">
                      {job.wideLogo
                        ? <img src={job.logo} alt={job.company} width="350" height="50" className="h-[1.375rem] w-auto" />
                        : <><img src={job.logo} alt="" width="30" height="30" className="rounded-lg" /> {job.company}</>}
                    </span>
                    <Live className="mt-1 whitespace-nowrap text-[0.9375rem] font-medium text-orange-deep">Working now, {job.since}</Live>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="rise flex flex-wrap items-center gap-x-6 gap-y-3" style={{ '--at': '680ms' }}>
              <Link to="/#work" className="btn btn-invert">Explore projects <ArrowRight size={19} strokeWidth={2} aria-hidden="true" /></Link>
              <Link to="/#experience" className="link link-invert inline-flex min-h-11 items-center">See my experience</Link>
              <span className="flex">
                <a href={profile.github} className="grid size-11 place-items-center hover:opacity-80"><Github strokeWidth={1.75} aria-hidden="true" /><span className="sr-only">GitHub</span></a>
                <a href={profile.linkedin} className="grid size-11 place-items-center hover:opacity-80"><Linkedin strokeWidth={1.75} aria-hidden="true" /><span className="sr-only">LinkedIn</span></a>
              </span>
            </div>
          </div>
        </div>
        {!mode.beside && stage('relative aspect-[16/11] max-h-[75svh] w-full')}
        <div className="wrap pointer-events-none relative pb-10 xl:absolute xl:inset-x-0 xl:bottom-0 xl:flex xl:justify-end xl:pb-7">
          <div className="pointer-events-auto flex flex-col gap-1.5 xl:-mr-4 xl:items-end xl:rounded-2xl xl:bg-orange xl:px-4 xl:pt-3 xl:shadow-[0_0_28px_18px_var(--color-orange)]">
            <ProjectKeys value={selected} onChange={setSelected} label="Choose the project on the screen" />
            <div className="flex flex-wrap items-center gap-x-5 xl:justify-end" aria-live="polite">
              <p className="relative overflow-hidden xl:hidden"><Swap id={selected}>{project.kind}. {project.subtitle}.</Swap></p>
              <ProjectLink slug={selected} className="nudge inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-2 underline-offset-4 hover:no-underline">
                <span className="relative overflow-hidden"><Swap id={selected}>Open the {project.name} case study</Swap></span> <ArrowRight size={18} aria-hidden="true" />
              </ProjectLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
