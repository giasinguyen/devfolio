import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { portraits } from '../data/profile'
import { Uncover, Words } from './Motion'
import { arrive, once } from './ease'
import { choosePortrait, usePortraitName } from './usePortrait'

function Portrait() {
  const name = usePortraitName()
  const [loading, setLoading] = useState(false)
  const image = portraits[name]

  // Change only after the next picture has loaded, so the frame is never empty.
  const show = (next) => {
    if (next === name) return
    const img = new Image()
    const finish = () => { setLoading(false); choosePortrait(next) }
    setLoading(true)
    img.onload = finish
    img.onerror = () => setLoading(false)
    img.src = portraits[next].src
  }

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-orange-soft">
        <AnimatePresence initial={false}>
          <motion.img
            key={name} src={image.src} srcSet={image.small && `${image.small} 480w, ${image.src} 960w`} sizes="(min-width: 1024px) 38vw, 92vw" alt={image.alt}
            width="960" height="958" loading="lazy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.26 }}
            className={`absolute inset-0 size-full ${name === 'chibi' ? 'object-contain' : 'object-cover'}`}
          />
        </AnimatePresence>
      </div>
      {portraits.chibi && (
        <div role="group" aria-label="Choose the picture" aria-busy={loading} className="mt-4 flex gap-2">
          {['photo', 'chibi'].map((id) => (
            <button key={id} type="button" className="key" aria-pressed={name === id} onClick={() => show(id)}>{id === 'photo' ? 'Photo' : 'Chibi'}</button>
          ))}
        </div>
      )}
    </div>
  )
}

const story = [
  'I’m Gia Sĩ, a software developer in Ho Chi Minh City. Java and Spring Boot are where I’m strongest. I started with a JavaFX app for restaurant staff in 2024, and most of what I have built since has a Spring Boot server behind it.',
  'I also like following a feature all the way to the screen. In CodeMentor I wrote the study groups twice over: the service that decides who may do what, and the pages where people see the result. Many bugs I fixed there were about wording and state, such as telling a lecturer why a course was sent back.',
  'I learned to work in a team with the same three classmates, across Hương Biển, Chatly and NexaTech. Right now I’m putting time into the part after the code is merged: build pipelines, deployments and what to do when one fails.',
]

export default function Profile() {
  return (
    <section id="profile" aria-labelledby="profile-title" className="wrap grid items-center gap-x-14 gap-y-10 py-20 lg:grid-cols-12 lg:py-28">
      <Uncover className="lg:col-span-5" from="left"><Portrait /></Uncover>
      <div className="lg:col-span-7">
        <h2 id="profile-title" className="h-section"><Words>About me</Words></h2>
        <div className="measure mt-6 space-y-5 text-lg leading-relaxed">
          {story.map((text, i) => (
            <motion.p key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={once} transition={{ duration: 0.65, ease: arrive, delay: i * 0.1 }}>{text}</motion.p>
          ))}
        </div>
      </div>
    </section>
  )
}
