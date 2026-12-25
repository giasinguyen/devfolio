import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { bySlug, picture } from '../data/projects'
import { stillBox } from '../scene/layout'
import { useOpenProject } from './useOpenProject'

const DeskScene = lazy(() => import('../scene/DeskScene'))

// If the scene throws or its files fail to load, the still image stays in place.
class SceneBoundary extends Component {
  componentDidCatch() { this.props.onFail() }
  static getDerivedStateFromError() { return { broken: true } }
  state = { broken: false }
  render() { return this.state.broken ? null : this.props.children }
}

export default function DeskStage({ wrap, words, mode, selected, onSelect, className }) {
  const stage = useRef(null)
  const shot = useRef(null)
  const hint = useRef(null)
  const [box, setBox] = useState(null)
  const [ready, setReady] = useState(false)
  const [idle, setIdle] = useState(false)
  const [over, setOver] = useState(null)
  const [inside, setInside] = useState(false)
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const hintX = useSpring(pointerX, { stiffness: 600, damping: 45 })
  const hintY = useSpring(pointerY, { stiffness: 600, damping: 45 })
  const navigate = useNavigate()
  const openProject = useOpenProject()
  const project = bySlug(selected)
  const { beside } = mode

  useLayoutEffect(() => {
    const measure = () => setBox(stillBox(stage.current.clientWidth, stage.current.clientHeight, beside))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [beside])

  // Text, buttons and the still image come first. The 3D code loads once the browser is free.
  useEffect(() => {
    const start = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 200))
    const stop = window.cancelIdleCallback ?? clearTimeout
    const id = start(() => setIdle(true))
    return () => stop(id)
  }, [])

  const showScene = mode.live && ready

  const follow = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = stage.current.getBoundingClientRect()
    const x = Math.min(e.clientX - r.left + 18, r.width - 330)
    const y = e.clientY - r.top + 22
    if (!inside) { hintX.jump(x); hintY.jump(y) }
    pointerX.set(x)
    pointerY.set(y)
    setInside(true)
  }

  return (
    <div ref={stage} onPointerMove={follow} onPointerLeave={() => setInside(false)} data-picture={selected} data-stage={showScene ? 'webgl' : 'still'} className={`overflow-hidden ${className}`}>
      <img
        src={`/media/desk-${selected}.webp`}
        alt={`A desk with a monitor, a keyboard and a framed photo. The screen shows ${project.name}.`}
        width="1600" height="1000" fetchPriority="high"
        style={box ? { width: box.width, height: box.height, left: `calc(50% + ${box.x}px)`, top: `calc(50% + ${box.y}px)` } : { visibility: 'hidden' }}
        className={`absolute max-w-none -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 ${showScene ? 'opacity-0' : ''}`}
      />
      {mode.live && idle && (
        <SceneBoundary onFail={mode.fail}>
          <Suspense fallback={null}>
            <DeskScene
              wrap={wrap} words={words} shot={shot} hint={hint} scroll={mode.scroll} beside={beside} selected={selected}
              onSelect={onSelect} onHint={setOver} onOpen={() => openProject(selected)} onProfile={() => navigate('/#profile')} onReady={() => setReady(true)} onFail={mode.fail}
            />
          </Suspense>
        </SceneBoundary>
      )}
      {mode.scroll && (
        // The camera ends level with the screen. This image then takes over at full sharpness.
        <img ref={shot} {...picture(project)} sizes="80vw" alt="" className="pointer-events-none absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 object-cover opacity-0" />
      )}
      {mode.live && (
        // Says what a click would do, next to the pointer. The outer box fades with the scroll, the inner one follows the mouse.
        <div ref={hint} aria-hidden="true" className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block">
          <motion.p
            className="absolute left-0 top-0 whitespace-nowrap rounded-full bg-orange px-3.5 py-1.5 text-sm font-semibold text-white"
            style={{ x: hintX, y: hintY }} initial={false} animate={{ opacity: showScene && inside ? 1 : 0, scale: showScene && inside ? 1 : 0.8 }} transition={{ duration: 0.18 }}
          >
            {over ?? 'Drag to look around'}
          </motion.p>
        </div>
      )}
      {mode.canAsk && (
        <button type="button" onClick={mode.ask} className="key absolute bottom-3 right-3">Turn on 3D</button>
      )}
    </div>
  )
}
