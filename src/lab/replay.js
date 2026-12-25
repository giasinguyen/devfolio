// A demo is its list of actions. Replay runs the same list again from the start,
// Step moves one action forward, Reset clears the list.
export const emptyRun = { log: [], at: 0 }

export function stateAt(demo, run) {
  return run.log.slice(0, run.at).reduce(demo.reduce, demo.initial)
}

export function push(demo, run, action) {
  const before = stateAt(demo, run)
  if (demo.reduce(before, action) === before) return run
  return { log: [...run.log.slice(0, run.at), action], at: run.at + 1 }
}

export function step(demo, run) {
  if (run.at < run.log.length) return { ...run, at: run.at + 1 }
  const action = demo.next(stateAt(demo, run))
  return action ? push(demo, run, action) : run
}

export const canStep = (demo, run) =>
  run.at < run.log.length || Boolean(demo.next(stateAt(demo, run)))
