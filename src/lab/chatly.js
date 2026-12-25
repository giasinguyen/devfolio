export const SAMPLE = 'Can we review the booking screen at 3?'

const initial = { status: 'draft', onServer: false, inbox: false, opened: false, receipts: true, blocked: false, events: [] }

const add = (state, patch, ...events) => ({ ...state, ...patch, events: [...state.events, ...events] })

function reduce(state, action) {
  switch (action.type) {
    case 'receipts':
    case 'blocked':
      if (state.status !== 'draft') return state
      return { ...state, [action.type]: !state[action.type] }
    case 'send':
      if (state.status !== 'draft') return state
      return add(state, { status: 'sending' }, { from: 'An', to: 'Server', name: '/app/chat.send' })
    case 'save':
      if (state.status !== 'sending') return state
      if (state.blocked)
        return add(state, { status: 'refused' }, { from: 'Server', to: 'An', name: '/queue/errors', note: 'Bình has blocked An. Nothing is saved.' })
      return add(state, { status: 'sent', onServer: true }, { from: 'Server', to: 'Server', name: 'save message', note: 'Saved before anyone is told.' })
    case 'broadcast':
      if (!state.onServer || state.inbox) return state
      return add(state, { inbox: true }, { from: 'Server', to: 'Both', name: '/topic/conversation.{id}' })
    case 'open': {
      if (!state.inbox || state.opened) return state
      const seen = { from: 'Bình', to: 'Server', name: '/app/chat.seen' }
      if (!state.receipts)
        return add(state, { opened: true }, { ...seen, note: 'Read receipts are off, so An is not told.' })
      return add(state, { opened: true, status: 'read' }, seen, { from: 'Server', to: 'An', name: '/topic/conversation.{id}.read' })
    }
    default:
      return state
  }
}

function next(state) {
  if (state.status === 'draft') return { type: 'send' }
  if (state.status === 'sending') return { type: 'save' }
  if (state.onServer && !state.inbox) return { type: 'broadcast' }
  return null // Reading is up to the person holding the phone.
}

export const chatlyDemo = {
  initial,
  reduce,
  next,
  describe: (action) =>
    ({
      receipts: 'Bình changes read receipts',
      blocked: 'Bình changes the block on An',
      send: 'An presses Send',
      save: 'Server checks and saves',
      broadcast: 'Server tells both phones',
      open: 'Bình opens the chat',
    })[action.type],
}
