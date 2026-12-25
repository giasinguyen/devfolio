import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowOut, ChevronDown, X } from './icons'
import { Words } from './Motion'
import ProjectLink from './ProjectLink'
import Peek from './Peek'
import { arrive } from './ease'
import { picture, projects } from '../data/projects'
import { skillById, skillGroups } from '../data/skills'

const using = (id) => projects.filter((p) => p.tech?.includes(id))

function ProjectRow({ project, open, onToggle, filter }) {
  const { slug, name } = project
  return (
    <motion.li layout="position" data-slug={slug} initial={{ opacity: 0, x: 36 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -36 }} transition={{ duration: 0.38, ease: arrive }} className="border-b border-line">
      <h4>
        <button type="button" aria-expanded={open} aria-controls={`about-${slug}`} onClick={onToggle} className="group flex w-full items-center gap-4 py-3 text-left">
          <img src={picture(project).srcSet.split(' ')[0]} alt="" width="800" height="500" loading="lazy" className="aspect-[16/10] w-24 shrink-0 rounded-lg border border-line object-cover object-top sm:w-32" />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 text-lg font-semibold tracking-tight">
              <img src={project.logo} alt="" width="26" height="26" loading="lazy" className="size-[26px] rounded-md object-contain" />
              <span className="group-hover:underline">{name}</span>
            </span>
            <span className="block text-[0.9375rem] font-normal mt-0.5 leading-snug tracking-normal text-muted">{project.subtitle}. {project.period}.</span>
          </span>
          {filter && project.teamTech?.includes(filter) && <span className="text-sm font-normal tracking-normal text-muted">Team’s work</span>}
          <ChevronDown aria-hidden="true" className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </h4>
      <div id={`about-${slug}`}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.42, ease: arrive }} className="overflow-hidden">
              <div className="pb-7">
        <img {...picture(project)} sizes="(min-width: 1024px) 45vw, 92vw" alt={project.alt} width="1600" height={project.ratio ? 1000 : 900} loading="lazy" className="w-full rounded-xl border border-line" />
        <p className="mt-4 text-[0.9375rem] text-muted"><span className="font-semibold text-ink">{project.kind}</span>. {project.role}.</p>
        <p className="mt-2">{project.study ? project.line : project.summary}</p>
        {project.tech && <p className="mt-3 text-[0.9375rem] text-muted">Built with {project.tech.map((id) => skillById(id).name).join(', ')}.</p>}
        <p className="mt-2 flex flex-wrap gap-x-6">
          {project.study && <ProjectLink slug={slug} className="link inline-flex min-h-11 items-center">Read case study</ProjectLink>}
          {project.links.map((l) => <a key={l.href} href={l.href} className="link inline-flex min-h-11 items-center gap-1">{l.label} <ArrowOut size={16} aria-hidden="true" /></a>)}
        </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  )
}

export default function SkillsAndProjects() {
  const [filter, setFilter] = useState(null)
  const [open, setOpen] = useState(null)
  const list = filter ? using(filter) : projects

  const choose = (id) => {
    setFilter(filter === id ? null : id)
    setOpen(null)
    // On one column the project list sits below the skills, so bring it into view.
    if (filter !== id && !window.matchMedia('(min-width: 1024px)').matches) document.getElementById('all-projects').scrollIntoView()
  }

  return (
    <section id="skills" aria-labelledby="skills-title" className="bg-tint py-20 lg:py-28">
      <div className="wrap">
        <h2 id="skills-title" className="h-section"><Words>Skills, and where I used them</Words></h2>
        <p className="measure mt-4 text-lg text-muted">Choose a technology to see the projects that use it.</p>
        <div className="mt-12 grid gap-x-14 gap-y-16 lg:grid-cols-12">
          <div className="space-y-9 lg:col-span-6">
            {skillGroups.map((group) => (
              <div key={group.name}>
                <h3 className="text-xl">{group.name}</h3>
                <ul className="mt-3 border-t border-orange-soft">
                  {group.skills.map((s) => (
                    <li key={s.id} className="border-b border-orange-soft">
                      <button type="button" aria-pressed={filter === s.id} onClick={() => choose(s.id)} className="skill relative isolate grid min-h-12 w-full grid-cols-1 gap-x-4 overflow-hidden px-3 py-2.5 text-left transition-colors duration-300 aria-pressed:text-white sm:grid-cols-[11.5rem_1fr_auto] sm:items-baseline">
                        <span className="font-semibold">{s.name}</span>
                        <span className={`text-[0.9375rem] leading-snug ${filter === s.id ? '' : 'text-muted'}`}>{s.use}</span>
                        <span className={`hidden text-[0.9375rem] sm:block ${filter === s.id ? '' : 'text-muted'}`}>{using(s.id).length} {using(s.id).length === 1 ? 'project' : 'projects'}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div id="all-projects" className="lg:col-span-6">
            <div className="lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto lg:rounded-2xl lg:bg-white lg:p-7">
              <div className="flex min-h-12 items-center justify-between gap-4">
                <h3 className="text-xl">{filter ? `Projects using ${skillById(filter).name}` : 'All projects'}</h3>
                <span role="status" className="sr-only">{filter && `Showing ${list.length} of ${projects.length} projects`}</span>
                {filter && <button type="button" onClick={() => setFilter(null)} className="link inline-flex min-h-11 items-center gap-1.5"><X size={17} aria-hidden="true" /> Show all</button>}
              </div>
              <Peek projects={projects} off={Boolean(open)}>
              <ul className="mt-2 border-t border-line">
                <AnimatePresence initial={false} mode="popLayout">
                  {list.map((p) => <ProjectRow key={p.slug} project={p} filter={filter} open={open === p.slug} onToggle={() => setOpen(open === p.slug ? null : p.slug)} />)}
                </AnimatePresence>
              </ul>
              </Peek>
              {!list.length && <p className="py-6 text-muted">No project on this page uses it yet. Choose another technology or show all.</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
