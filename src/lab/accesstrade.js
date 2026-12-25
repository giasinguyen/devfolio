// Example rules written for this demo. No real service, endpoint or account is involved.
export const tokens = {
  own: { label: 'This account' },
  other: { label: 'Someone else’s account' },
  expired: { label: 'Expired sign-in' },
}
export const services = {
  ok: { label: 'Answers in time' },
  slow: { label: 'Too slow' },
  down: { label: 'Not running' },
}
export const copies = {
  recent: { label: 'Saved 10 minutes ago' },
  none: { label: 'Nothing saved' },
}

const initial = { token: 'own', service: 'ok', copy: 'recent', done: [], result: null }

function checkToken({ token }) {
  if (token === 'own') return { title: 'Who is asking?', pass: true, why: 'The sign-in is valid and names this account.' }
  if (token === 'expired') return { title: 'Who is asking?', pass: false, why: 'The sign-in has expired.', result: 'signin' }
  return { title: 'Who is asking?', pass: false, why: 'The sign-in is valid, but it names another account.', result: 'refused' }
}

function callService({ service }) {
  if (service === 'ok') return { title: 'Ask the service, with a time limit', pass: true, why: 'It answered within the limit.', result: 'fresh' }
  if (service === 'slow') return { title: 'Ask the service, with a time limit', pass: false, why: 'The limit passed, so the call was stopped.' }
  return { title: 'Ask the service, with a time limit', pass: false, why: 'It refused the connection at once.' }
}

function savedCopy({ copy }) {
  if (copy === 'recent') return { title: 'Is there a saved copy?', pass: true, why: 'Yes, and it says how old it is.', result: 'saved' }
  return { title: 'Is there a saved copy?', pass: false, why: 'No, so the answer is an honest error.', result: 'error' }
}

export const stages = [checkToken, callService, savedCopy]

function reduce(state, action) {
  if (action.type === 'set') {
    if (state[action.field] === action.value) return state
    return { ...state, [action.field]: action.value, done: [], result: null }
  }
  if (action.type === 'check') {
    if (state.result) return state
    const found = stages[state.done.length](state)
    return { ...state, done: [...state.done, found], result: found.result ?? null }
  }
  return state
}

const names = { token: tokens, service: services, copy: copies }

export const accesstradeDemo = {
  initial,
  reduce,
  next: (state) => (state.result ? null : { type: 'check' }),
  describe: (action, before) => {
    if (action.type === 'set') return `Changed: ${names[action.field][action.value].label}`
    const found = stages[before.done.length](before)
    return `${found.title}${found.title.endsWith('?') ? '' : ':'} ${found.why}`
  },
}
