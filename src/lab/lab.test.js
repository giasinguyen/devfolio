import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyRun, stateAt, push, step, canStep } from './replay.js'
import { accesstradeDemo } from './accesstrade.js'
import { paceDemo } from './pace.js'
import { codementorDemo } from './codementor.js'
import { chatlyDemo } from './chatly.js'

const play = (demo, actions) => actions.reduce((run, a) => push(demo, run, a), emptyRun)
const stepAll = (demo, run) => {
  while (canStep(demo, run)) run = step(demo, run)
  return run
}

test('pace: approval records exactly the sessions the client picked', () => {
  const run = play(paceDemo, [{ type: 'toggle', id: 'tue-18' }, { type: 'toggle', id: 'thu-07' }, { type: 'send' }, { type: 'open' }, { type: 'approve' }])
  assert.deepEqual(stateAt(paceDemo, run).recorded, ['tue-18', 'thu-07'])
})

test('pace: nothing can be sent or approved without a selection', () => {
  assert.equal(play(paceDemo, [{ type: 'send' }, { type: 'open' }, { type: 'approve' }]).log.length, 0)
})

test('pace: a taken session blocks approval and the other picks survive', () => {
  let run = play(paceDemo, [{ type: 'toggle', id: 'tue-18' }, { type: 'toggle', id: 'thu-07' }, { type: 'send' }, { type: 'take' }, { type: 'open' }])
  assert.equal(push(paceDemo, run, { type: 'approve' }), run)
  run = push(paceDemo, run, { type: 'repick' })
  assert.deepEqual(stateAt(paceDemo, run).picked, ['thu-07'])
  assert.equal(push(paceDemo, run, { type: 'toggle', id: 'tue-18' }), run)
  run = stepAll(paceDemo, push(paceDemo, run, { type: 'toggle', id: 'fri-18' }))
  assert.deepEqual(stateAt(paceDemo, run).recorded, ['thu-07', 'fri-18'])
})

test('pace: a declined request records nothing', () => {
  const run = play(paceDemo, [{ type: 'toggle', id: 'mon-18' }, { type: 'send' }, { type: 'open' }, { type: 'decline' }])
  assert.deepEqual(stateAt(paceDemo, run).recorded, [])
})

test('codementor: allow and deny come from the first failing check', () => {
  const decide = (...sets) => {
    const s = stateAt(codementorDemo, stepAll(codementorDemo, play(codementorDemo, sets.map(([field, value]) => ({ type: 'set', field, value })))))
    return [s.result, s.done.at(-1).id]
  }
  assert.deepEqual(decide(), ['allow', 'recheck'])
  assert.deepEqual(decide(['person', 'outsider']), ['deny', 'member'])
  assert.deepEqual(decide(['person', 'limited']), ['deny', 'permission'])
  assert.deepEqual(decide(['person', 'owner'], ['resource', 'pending']), ['deny', 'resource'])
  assert.deepEqual(decide(['action', 'edit']), ['deny', 'delegated'])
  assert.deepEqual(decide(['revoked', true]), ['deny', 'recheck'])
})

test('chatly: a message is read only after the reader opens it', () => {
  let run = stepAll(chatlyDemo, emptyRun)
  assert.equal(stateAt(chatlyDemo, run).status, 'sent')
  run = push(chatlyDemo, run, { type: 'open' })
  assert.equal(stateAt(chatlyDemo, run).status, 'read')
})

test('chatly: receipts off keeps Sent, a block saves nothing', () => {
  let run = stepAll(chatlyDemo, play(chatlyDemo, [{ type: 'receipts' }]))
  assert.equal(stateAt(chatlyDemo, push(chatlyDemo, run, { type: 'open' })).status, 'sent')
  run = stepAll(chatlyDemo, play(chatlyDemo, [{ type: 'blocked' }]))
  const s = stateAt(chatlyDemo, run)
  assert.deepEqual([s.status, s.onServer, s.inbox], ['refused', false, false])
})

test('replay: rewinding and stepping gives the same result', () => {
  const run = stepAll(chatlyDemo, emptyRun)
  assert.deepEqual(stateAt(chatlyDemo, stepAll(chatlyDemo, { ...run, at: 0 })), stateAt(chatlyDemo, run))
})

test('accesstrade: the answer depends on the sign-in first, then on what still works', () => {
  const outcome = (...sets) => {
    const s = stateAt(accesstradeDemo, stepAll(accesstradeDemo, play(accesstradeDemo, sets.map(([field, value]) => ({ type: 'set', field, value })))))
    return [s.result, s.done.length]
  }
  assert.deepEqual(outcome(), ['fresh', 2])
  assert.deepEqual(outcome(['token', 'other'], ['service', 'down']), ['refused', 1])
  assert.deepEqual(outcome(['token', 'expired']), ['signin', 1])
  assert.deepEqual(outcome(['service', 'slow']), ['saved', 3])
  assert.deepEqual(outcome(['service', 'down'], ['copy', 'none']), ['error', 3])
})
