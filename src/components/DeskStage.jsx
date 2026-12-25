import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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

  return (
    <div ref={stage} data-picture={selected} data-stage={showScene ? 'webgl' : 'still'} className={`overflow-hidden ${className}`}>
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
        <div className="wrap pointer-events-none absolute inset-x-0 top-5 hidden justify-end xl:flex">
          <p ref={hint} aria-hidden="true" className={`text-[0.9375rem] font-medium text-white ${showScene ? '' : 'invisible'}`}>
            {over ?? 'Drag to look around. Click a key, the screen or the photo.'}
          </p>
        </div>
      )}
      {mode.canAsk && (
        <button type="button" onClick={mode.ask} className="key absolute bottom-3 right-3">Turn on 3D</button>
      )}
    </div>
  )
}
