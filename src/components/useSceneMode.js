import { useCallback, useState, useSyncExternalStore } from 'react'

const BESIDE = '(min-width: 1280px)'
const WIDE = '(min-width: 1024px) and (pointer: fine)'
const CALM = '(prefers-reduced-motion: reduce)'

function useMedia(query) {
  return useSyncExternalStore(
    useCallback((notify) => {
      const m = window.matchMedia(query)
      m.addEventListener('change', notify)
      return () => m.removeEventListener('change', notify)
    }, [query]),
    () => window.matchMedia(query).matches,
  )
}

let webgl
function hasWebGL() {
  if (webgl === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2')
    webgl = Boolean(gl)
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return webgl
}

// `beside`: the desk stands next to the text instead of below it. `live`: draw the scene now. `scroll`: let scrolling move the camera. `canAsk`: offer a button.
// Everything here is known before the first paint, so the page height does not change later.
export function useSceneMode() {
  const wide = useMedia(WIDE)
  const calm = useMedia(CALM)
  const beside = useMedia(BESIDE)
  const [asked, setAsked] = useState(false)
  const [failed, setFailed] = useState(false)
  const supported = !failed && hasWebGL()
  const automatic = wide && !calm
  return {
    beside,
    live: supported && (automatic || asked),
    scroll: supported && automatic && beside,
    canAsk: supported && !automatic && !asked,
    ask: () => setAsked(true),
    fail: useCallback(() => setFailed(true), []),
  }
}
