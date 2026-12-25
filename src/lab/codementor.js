// Example policy written for this demo. It follows the same order as the checks
// in the public CodeMentor code: the person first, then the document, then the assistant.
export const people = {
  owner: { label: 'Group owner', member: true, canRead: true },
  member: { label: 'Member', member: true, canRead: true },
  limited: { label: 'Member without document access', member: true, canRead: false },
  outsider: { label: 'Not in the group', member: false, canRead: false },
}

export const resources = {
  approved: { label: 'Approved lecture notes', approved: true, document: true },
  pending: { label: 'Upload waiting for review', approved: false, document: true },
  hidden: { label: 'Hidden test cases', approved: false, document: false },
}

export const actions = {
  quote: { label: 'Answer with quotes', granted: true },
  summary: { label: 'Summarise', granted: true },
  edit: { label: 'Edit the document', granted: false },
}

export function check({ person, resource, action, revoked }, position) {
  const who = people[person]
  const what = resources[resource]
  const how = actions[action]
  const checks = [
    { id: 'member', title: 'Is this person in the group?', pass: who.member, why: who.member ? `${who.label} belongs to the group.` : 'The request comes from outside the group.' },
    { id: 'permission', title: 'May this person read documents?', pass: who.canRead, why: who.canRead ? 'Their role includes reading documents.' : 'Their role does not include reading documents.' },
    { id: 'resource', title: 'Is the source approved?', pass: what.approved, why: what.approved ? 'A moderator approved it.' : what.document ? 'It has not been approved yet. Owners get no exception.' : 'Hidden tests are never offered as a source.' },
    { id: 'delegated', title: 'Was the assistant given this action?', pass: how.granted, why: how.granted ? 'The assistant may read and explain approved sources.' : 'The assistant can read. It was never given a way to edit.' },
    { id: 'recheck', title: 'Is access still valid after the answer?', pass: !revoked, why: revoked ? 'Access was removed while the answer was being written, so it is not shown.' : 'Nothing changed while the answer was being written.' },
  ]
  return checks[position]
}

export const CHECKS = 5

const initial = { person: 'member', resource: 'approved', action: 'quote', revoked: false, done: [], result: null }

function reduce(state, action) {
  if (action.type === 'set') {
    if (state[action.field] === action.value) return state
    return { ...state, [action.field]: action.value, done: [], result: null }
  }
  if (action.type === 'check') {
    if (state.result) return state
    const found = check(state, state.done.length)
    const done = [...state.done, found]
    return { ...state, done, result: !found.pass ? 'deny' : done.length === CHECKS ? 'allow' : null }
  }
  return state
}

const names = { person: people, resource: resources, action: actions }

export const codementorDemo = {
  initial,
  reduce,
  next: (state) => (state.result ? null : { type: 'check' }),
  describe: (action, before) => {
    if (action.type === 'check') {
      const found = check(before, before.done.length)
      return `${found.title} ${found.pass ? 'Yes' : 'No'}`
    }
    if (action.field === 'revoked') return action.value ? 'Access will be removed mid-answer' : 'Access stays in place'
    return `Request changed: ${names[action.field][action.value].label}`
  },
}
