import { useCallback, useEffect, useMemo, useState } from 'react'
import { canStep, emptyRun, push, stateAt, step } from './replay'

export function useDemo(demo) {
  const [run, setRun] = useState(emptyRun)
  const [playing, setPlaying] = useState(false)
  const state = useMemo(() => stateAt(demo, run), [demo, run])

  useEffect(() => {
    if (!playing) return
    if (run.at >= run.log.length) { setPlaying(false); return }
    const id = setTimeout(() => setRun((r) => ({ ...r, at: r.at + 1 })), 700)
    return () => clearTimeout(id)
  }, [playing, run])

  return {
    state,
    playing,
    log: run.log.map((action, i) => ({
      text: demo.describe(action, stateAt(demo, { ...run, at: i })),
      done: i < run.at,
    })),
    act: useCallback((action) => { setPlaying(false); setRun((r) => push(demo, r, action)) }, [demo]),
    step: () => { setPlaying(false); setRun((r) => step(demo, r)) },
    canStep: canStep(demo, run),
    replay: () => { setRun((r) => ({ ...r, at: 0 })); setPlaying(true) },
    canReplay: run.log.length > 0,
    reset: () => { setPlaying(false); setRun(emptyRun) },
  }
}
