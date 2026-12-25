import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Github, Linkedin } from 'lucide-react'
import { jobs, profile } from '../data/profile'
import { bySlug } from '../data/projects'
import DeskStage from './DeskStage'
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
  const [selected, setSelected] = useState('accesstrade')
  const mode = useSceneMode()
  const project = bySlug(selected)

  return (
    <section ref={wrap} aria-labelledby="hero-name" className={mode.scroll ? 'relative h-[165svh]' : 'relative'}>
      <div className={`grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[1440px]:grid-cols-[calc((100vw-82rem)/2+33.5rem)_minmax(0,1fr)] ${mode.scroll ? 'sticky top-16 h-[calc(100svh-4rem)] min-h-[37rem]' : 'lg:min-h-[calc(100svh-4rem)]'}`}>
        <div className="flex flex-col justify-center gap-6 px-[clamp(1.25rem,4vw,2.5rem)] py-9 lg:py-6 lg:pl-[max(2.5rem,calc((100vw-82rem)/2+2.5rem))] lg:pr-10">
          <div>
            <h1 id="hero-name" className="text-[clamp(2.75rem,5.1vw,4.75rem)] leading-[1.08] tracking-[-0.035em]">
              <Rise at={0}>Nguyễn</Rise> <Rise at={70}>Trần</Rise> <span className="whitespace-nowrap"><Rise at={140}>Gia</Rise> <Rise at={210}>Sĩ</Rise></span>
            </h1>
            <p className="rise mt-2 text-muted" style={{ '--at': '260ms' }}>{profile.handle}</p>
            <p style={{ '--at': '320ms' }} className="rise mt-4 text-[clamp(1.375rem,2vw,1.75rem)] font-semibold leading-tight tracking-tight">{profile.title}</p>
            <p style={{ '--at': '370ms' }} className="rise mt-1 text-muted">{profile.level}, {profile.city}</p>
          </div>
          <p style={{ '--at': '430ms' }} className="rise max-w-[46ch] text-lg leading-relaxed">
            I build web and mobile applications, mostly with Java and Spring Boot on the server. My main job is at ACCESSTRADE Global, alongside product work at Pace Training and my graduation project, CodeMentor.
          </p>
          <ul className="flex flex-wrap gap-x-8 gap-y-4" aria-label="Where I work now">
            {jobs.map((job, i) => (
              <li key={job.id} className="rise" style={{ '--at': `${500 + i * 80}ms` }}>
                <Link to="/#experience" className="group flex min-h-11 items-center gap-3">
                  {job.wideLogo ? (
                    <img src={job.logo} alt={job.company} width="350" height="50" className="h-6 w-auto sm:h-7" />
                  ) : (
                    <>
                      <img src={job.logo} alt="" width="32" height="32" className="rounded-lg" />
                      <span className="font-semibold">{job.company}</span>
                    </>
                  )}
                  <span className="whitespace-nowrap text-[0.9375rem] text-muted group-hover:underline">{job.since}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="rise flex flex-wrap items-center gap-x-6 gap-y-3" style={{ '--at': '680ms' }}>
            <Link to="/#work" className="btn">Explore projects <ArrowRight size={19} strokeWidth={2} aria-hidden="true" /></Link>
            <Link to="/#experience" className="link inline-flex min-h-11 items-center">See my experience</Link>
            <span className="flex">
              <a href={profile.github} className="grid size-11 place-items-center hover:text-orange-deep"><Github strokeWidth={1.75} aria-hidden="true" /><span className="sr-only">GitHub</span></a>
              <a href={profile.linkedin} className="grid size-11 place-items-center hover:text-orange-deep"><Linkedin strokeWidth={1.75} aria-hidden="true" /><span className="sr-only">LinkedIn</span></a>
            </span>
          </div>
        </div>

        <div className="on-orange flex min-h-0 flex-col bg-orange">
          <DeskStage wrap={wrap} mode={mode} selected={selected} onSelect={setSelected} />
          <div className="relative z-10 flex flex-col gap-2.5 bg-orange px-[clamp(1.25rem,3vw,2rem)] py-5 text-white">
            <ProjectKeys value={selected} onChange={setSelected} label="Choose the project on the screen" />
            <div className="flex flex-wrap items-center justify-between gap-x-6" aria-live="polite">
              <p className="relative overflow-hidden"><Swap id={selected}>{project.kind}. {project.subtitle}.</Swap></p>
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
