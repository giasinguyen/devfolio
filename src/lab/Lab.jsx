import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import ProjectLink from '../components/ProjectLink'
import { ArrowRight, Check } from '../components/icons'
import { featured } from '../data/projects'
import { useDemo } from './useDemo'
import Mark from '../components/Mark'
import { Words } from '../components/Motion'
import { arrive } from '../components/ease'
import { accesstradeDemo } from './accesstrade'
import AccesstradeDemo from './AccesstradeDemo'
import { paceDemo } from './pace'
import { codementorDemo } from './codementor'
import { chatlyDemo } from './chatly'
import PaceDemo from './PaceDemo'
import CodeMentorDemo from './CodeMentorDemo'
import ChatlyDemo from './ChatlyDemo'

const demos = {
  accesstrade: {
    title: 'Request',
    logic: accesstradeDemo,
    View: AccesstradeDemo,
    shows: 'The server checks who is asking before it does anything. When something behind it fails, the member still gets a clear answer, and the technical reason stays in the log.',
  },
  pace: {
    title: 'Booking',
    logic: paceDemo,
    View: PaceDemo,
    shows: 'The coach works on the list the client sent. If a session has gone, the request goes back to the client instead of being quietly changed.',
  },
  codementor: {
    title: 'Access',
    logic: codementorDemo,
    View: CodeMentorDemo,
    shows: 'The person’s rights and the assistant’s rights are separate, and both have to allow the request. The policy is an example written for this page.',
  },
  chatly: {
    title: 'Message journey',
    logic: chatlyDemo,
    View: ChatlyDemo,
    shows: 'The server decides what each phone shows. “Read” appears only after the reader opens the chat. There is no real network here, so there are no real timings.',
  },
}

function Demo({ slug }) {
  const { logic, View, shows } = demos[slug]
  const demo = useDemo(logic)
  const project = featured.find((p) => p.slug === slug)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="p-5 sm:p-8"><View demo={demo} /></div>
      <aside className="flex flex-col gap-6 border-t border-line p-5 sm:p-8 lg:border-l lg:border-t-0" aria-label="Demo controls">
        <div className="grid grid-cols-3 gap-2 lg:grid-cols-2">
          <button type="button" className="key key-main lg:col-span-2" onClick={demo.step} disabled={!demo.canStep || demo.playing}>Step</button>
          <button type="button" className="key" onClick={demo.replay} disabled={!demo.canReplay || demo.playing}>Replay</button>
          <button type="button" className="key" onClick={demo.reset} disabled={!demo.canReplay}>Reset</button>
        </div>
        <div>
          <h3 className="font-semibold">So far</h3>
          {demo.log.length ? (
            <ol className="mt-2 max-h-64 space-y-1.5 overflow-y-auto text-[0.9375rem]" data-testid="log">
              {demo.log.map((entry, i) => (
                <motion.li key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: arrive }} className={`grid grid-cols-[1.25rem_1fr] gap-2 ${entry.done ? '' : 'text-muted'}`}>
                  <span className="mt-0.5">{entry.done && <Check size={17} aria-hidden="true" />}</span>
                  {entry.text}
                </motion.li>
              ))}
            </ol>
          ) : (
            <p className="mt-1 text-[0.9375rem] text-muted">Nothing has happened yet.</p>
          )}
        </div>
        <div className="mt-auto border-t border-line pt-5">
          <h3 className="font-semibold">What this demonstrates</h3>
          <p className="mt-1 text-[0.9375rem] text-muted">{shows}</p>
          <ProjectLink slug={slug} className="nudge link mt-2 inline-flex min-h-11 items-center gap-1.5">{project.name} case study <ArrowRight size={17} aria-hidden="true" /></ProjectLink>
        </div>
      </aside>
    </div>
  )
}

export default function Lab() {
  const { search, key } = useLocation()
  const asked = new URLSearchParams(search).get('demo')
  const [tab, setTab] = useState(demos[asked] ? asked : 'accesstrade')
  const tabs = useRef({})
  // The orange field opens to full width as it arrives.
  const ref = useRef(null)
  const calm = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.25'] })
  const clipPath = useTransform(scrollYProgress, [0, 1], ['inset(0% 3% 0% 3% round 40px)', 'inset(0% 0% 0% 0% round 0px)'])
  useEffect(() => { if (demos[asked]) setTab(asked) }, [asked, key])

  const onKeyDown = (e) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!move) return
    e.preventDefault()
    const order = featured.map((p) => p.slug)
    const to = order[(order.indexOf(tab) + move + order.length) % order.length]
    setTab(to)
    tabs.current[to].focus()
  }

  return (
    <section ref={ref} id="lab" aria-labelledby="lab-title" className="on-orange relative py-20 text-white lg:py-28">
      <motion.div aria-hidden="true" className="absolute inset-0 bg-orange" style={calm ? undefined : { clipPath }} />
      <div className="wrap relative">
        <h2 id="lab-title" className="h-section"><Words>Engineering Lab</Words></h2>
        <p className="measure mt-4 text-lg">Four interactive demos of the ideas behind those projects. They run in your browser with made-up data, and they are not copies of the real systems.</p>
        <div role="tablist" aria-label="Demos" className="mt-8 flex flex-wrap gap-2" onKeyDown={onKeyDown}>
          {featured.map((p) => (
            <button key={p.slug} ref={(el) => { tabs.current[p.slug] = el }} type="button" role="tab" id={`tab-${p.slug}`} aria-controls={`panel-${p.slug}`} aria-selected={tab === p.slug} tabIndex={tab === p.slug ? 0 : -1} className="key" onClick={() => setTab(p.slug)}>
              <Mark slug={p.slug} />
              {p.name.replace(' Global', '')}: {demos[p.slug].title}
            </button>
          ))}
        </div>
        {featured.map((p) => (
          <motion.div key={p.slug} animate={tab === p.slug ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }} transition={{ duration: tab === p.slug ? 0.5 : 0, ease: arrive }} role="tabpanel" id={`panel-${p.slug}`} aria-labelledby={`tab-${p.slug}`} hidden={tab !== p.slug} className="mt-4 overflow-hidden rounded-2xl bg-white text-ink">
            <Demo slug={p.slug} />
          </motion.div>
        ))}
      </div>
    </section>
  )
}
