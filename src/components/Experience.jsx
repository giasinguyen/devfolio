import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowOut } from './icons'
import Live from './Live'
import { soFar } from './soFar'
import { Words } from './Motion'
import { arrive, once, snap } from './ease'
import { education, jobs } from '../data/profile'

function Entry({ live, start, logo, wideLogo, name, href, title, period, children }) {
  return (
    <li className="relative grid gap-x-14 gap-y-5 py-10 lg:grid-cols-12">
      <motion.span aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left bg-line" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={once} transition={{ duration: 1.1, ease: arrive }} />
      <div className="lg:col-span-4">
        <motion.div className="flex h-14 origin-left items-center" initial={{ scale: 0.6, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={once} transition={{ ...snap, delay: 0.1 }}>
          <img src={logo} alt={`${name} logo`} {...(wideLogo ? { width: 350, height: 50, className: 'h-8 w-auto' } : { width: 56, height: 56, className: 'rounded-xl' })} />
        </motion.div>
        <h3 className="mt-4 text-2xl"><Words delay={0.08}>{name}</Words></h3>
        <p className="mt-1 font-semibold">{title}</p>
        <p className="text-muted">{period}{start && `, ${soFar(start)}`}</p>
        {live && <p className="mt-3"><Live /></p>}
        {href && <a href={href} className="link mt-1 inline-flex min-h-11 items-center gap-1">{new URL(href).host} <ArrowOut size={16} aria-hidden="true" /></a>}
      </div>
      <div className="measure lg:col-span-8">{children}</div>
    </li>
  )
}

const Points = ({ items }) => (
  <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-orange">
    {items.map((x, i) => <motion.li key={x} initial={{ opacity: 0, x: 28 }} whileInView={{ opacity: 1, x: 0 }} viewport={once} transition={{ duration: 0.55, ease: arrive, delay: 0.1 + i * 0.07 }}>{x}</motion.li>)}
  </ul>
)

export default function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="wrap py-20 lg:py-28">
      <h2 id="experience-title" className="h-section"><Words>Experience and education</Words></h2>
      <p className="measure mt-4 text-lg text-muted">I currently hold two developer jobs and I’m in the final year of my degree. Company work is described in general terms because the code is private.</p>
      <ul className="mt-12">
        {jobs.map((job) => (
          <Entry key={job.id} {...job} live name={job.company}>
            <p>{job.about}</p>
            <Points items={job.points} />
            {job.products && (
              <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3" aria-label="Products on the App Store">
                {job.products.map((p) => (
                  <li key={p.name}>
                    <a href={p.href} className="group flex min-h-11 items-center gap-3 font-semibold">
                      <img src={p.logo} alt="" width="44" height="44" className="rounded-[10px]" />
                      <span className="group-hover:underline">{p.name}</span>
                      <span className="sr-only">on the App Store</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {job.caseStudy && <Link to={job.caseStudy} className="link mt-4 inline-flex min-h-11 items-center">Read the {job.company} case study</Link>}
          </Entry>
        ))}
        <Entry logo={education.logo} name={education.school} title={education.degree} period={education.period}>
          <Points items={education.points} />
          <Link to="/work/codementor" className="link mt-4 inline-flex min-h-11 items-center">Read the CodeMentor case study</Link>
        </Entry>
      </ul>
    </section>
  )
}
