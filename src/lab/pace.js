// Made-up week. None of this comes from a real club.
export const sessions = [
  { id: 'mon-18', day: 'Mon', time: '18:00', name: 'Strength' },
  { id: 'tue-07', day: 'Tue', time: '07:00', name: 'Mobility' },
  { id: 'tue-18', day: 'Tue', time: '18:00', name: 'Strength' },
  { id: 'wed-12', day: 'Wed', time: '12:00', name: 'Running form' },
  { id: 'thu-07', day: 'Thu', time: '07:00', name: 'Mobility' },
  { id: 'thu-19', day: 'Thu', time: '19:00', name: 'Hybrid' },
  { id: 'fri-18', day: 'Fri', time: '18:00', name: 'Strength' },
  { id: 'sat-09', day: 'Sat', time: '09:00', name: 'Long run' },
]

const initial = { stage: 'pick', picked: [], taken: [], recorded: [] }

export const conflicts = (state) => state.picked.filter((id) => state.taken.includes(id))

function reduce(state, action) {
  switch (action.type) {
    case 'toggle': {
      if (state.stage !== 'pick') return state
      const has = state.picked.includes(action.id)
      if (!has && state.taken.includes(action.id)) return state
      const picked = has ? state.picked.filter((id) => id !== action.id) : [...state.picked, action.id]
      return { ...state, picked }
    }
    case 'send':
      if (state.stage !== 'pick' || !state.picked.length || conflicts(state).length) return state
      return { ...state, stage: 'sent' }
    case 'take': {
      // Someone else fills the first picked session while the request waits.
      if (!['sent', 'review'].includes(state.stage) || state.taken.length) return state
      return { ...state, taken: [state.picked[0]] }
    }
    case 'open':
      return state.stage === 'sent' ? { ...state, stage: 'review' } : state
    case 'approve':
      if (state.stage !== 'review' || !state.picked.length || conflicts(state).length) return state
      return { ...state, stage: 'approved', recorded: state.picked }
    case 'decline':
      return state.stage === 'review' ? { ...state, stage: 'declined' } : state
    case 'repick':
      if (!['review', 'declined'].includes(state.stage)) return state
      return { ...state, stage: 'pick', picked: state.picked.filter((id) => !state.taken.includes(id)) }
    default:
      return state
  }
}

function next(state) {
  if (state.stage === 'pick') return state.picked.length ? { type: 'send' } : null
  if (state.stage === 'sent') return { type: 'open' }
  if (state.stage === 'review') return conflicts(state).length ? { type: 'repick' } : { type: 'approve' }
  return null
}

const label = (id) => {
  const s = sessions.find((x) => x.id === id)
  return `${s.day} ${s.time}`
}

function describe(action) {
  return {
    toggle: () => `Client taps ${label(action.id)}`,
    send: () => 'Client sends the request',
    take: () => 'Another client fills one of the sessions',
    open: () => 'Coach opens the request',
    approve: () => 'Coach approves, sessions are recorded',
    decline: () => 'Coach declines',
    repick: () => 'Back to the client to choose again',
  }[action.type]()
}

export const paceDemo = { initial, reduce, next, describe, label }
