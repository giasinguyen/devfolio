import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useOpenProject } from './useOpenProject'
import { bySlug, picture } from '../data/projects'

const DeskScene = lazy(() => import('../scene/DeskScene'))

// If the scene throws or its files fail to load, the still image stays in place.
class SceneBoundary extends Component {
  componentDidCatch() { this.props.onFail() }
  static getDerivedStateFromError() { return { broken: true } }
  state = { broken: false }
  render() { return this.state.broken ? null : this.props.children }
}

export default function DeskStage({ wrap, mode, selected, onSelect }) {
  const [ready, setReady] = useState(false)
  const [idle, setIdle] = useState(false)
  const shot = useRef(null)
  const hint = useRef(null)
  const [over, setOver] = useState(null)
  const navigate = useNavigate()
  const openProject = useOpenProject()
  const project = bySlug(selected)

  // Text, buttons and the still image come first. The 3D code loads once the browser is free.
  useEffect(() => {
    const start = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 200))
    const stop = window.cancelIdleCallback ?? clearTimeout
    const id = start(() => setIdle(true))
    return () => stop(id)
  }, [])

  const showScene = mode.live && ready

  return (
    <div data-picture={selected} data-stage={showScene ? 'webgl' : 'still'} className="relative aspect-[16/10] min-h-0 overflow-hidden lg:aspect-auto lg:flex-1">
      <img
        src={`/media/desk-${selected}.webp`}
        alt={`A desk with a monitor, a keyboard and a framed photo. The screen shows ${project.name}.`}
        width="1600" height="1000" fetchPriority="high"
        className={`absolute inset-0 size-full object-cover transition-opacity duration-300 ${showScene ? 'opacity-0' : ''}`}
      />
      {mode.live && idle && (
        <SceneBoundary onFail={mode.fail}>
          <Suspense fallback={null}>
            <DeskScene wrap={wrap} shot={shot} scroll={mode.scroll} selected={selected} onSelect={onSelect} hint={hint} onHint={setOver} onOpen={() => openProject(selected)} onProfile={() => navigate('/#profile')}
              onReady={() => setReady(true)} onFail={mode.fail} />
          </Suspense>
        </SceneBoundary>
      )}
      {mode.scroll && (
        // The camera ends exactly in front of the screen. This image then takes over at full sharpness.
        <img ref={shot} {...picture(project)} sizes="60vw" alt="" className="pointer-events-none absolute inset-0 size-full object-cover opacity-0" />
      )}
      {mode.live && (
        <p ref={hint} aria-hidden="true" className={`pointer-events-none absolute left-[clamp(1.25rem,3vw,2rem)] top-5 text-[0.9375rem] font-medium text-white transition-[visibility] ${showScene ? '' : 'invisible'}`}>
          {over ?? 'Drag to look around. Click a key, the screen or the photo.'}
        </p>
      )}
      {mode.canAsk && (
        <button type="button" onClick={mode.ask} className="key absolute bottom-3 right-3">Turn on 3D</button>
      )}
    </div>
  )
}
