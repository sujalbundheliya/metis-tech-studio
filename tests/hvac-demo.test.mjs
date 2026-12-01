import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, demoReducer, scenarios } from '../src/lib/hvac-demo.ts';
const start = id => initialState(scenarios.find(s => s.id === id));
const act = (s, type) => demoReducer(s, { type });
const run = id => act(start(id), 'run');

test('routine inquiry requires approval and creates a simulated booking only once', () => {
  let s = run('standard');
  assert.equal(s.leadCount, 1);
  assert.equal(act(s, 'book').bookingId, null);
  s = act(s, 'approve');
  assert.equal(s.followUp, 'Due after 1 simulated day');
  s = act(s, 'book');
  assert.equal(s.bookingId, 'SIM-EVENT-001');
  assert.equal(act(s, 'book').logs.length, s.logs.length);
  assert.match(s.followUp, /Cancelled/);
});
test('out-of-area requests remain visible without automatic actions', () => {
  const s = run('outside');
  assert.equal(s.leadCount, 1);
  assert.match(s.status, /Outside service area/);
  assert.equal(act(s, 'approve').approved, false);
});
test('missing contact details do not produce a successful lead', () => {
  const s = run('missing');
  assert.equal(s.leadCount, 0);
  assert.equal(s.notificationCount, 0);
  assert.match(s.status, /missing details/);
});
test('safety concerns stop replies and booking', () => {
  const s = run('safety');
  assert.equal(s.stopped, true);
  assert.equal(s.draft, '');
  assert.equal(act(act(s, 'approve'), 'book').bookingId, null);
});
test('duplicate deliveries cannot duplicate leads or notifications', () => {
  const s = act(run('duplicate'), 'run');
  assert.equal(s.leadCount, 1);
  assert.equal(s.notificationCount, 1);
});
test('integration failure stays pending until second simulated retry recovers', () => {
  let s = run('failure');
  assert.equal(s.leadCount, 0);
  s = act(s, 'retry');
  assert.equal(s.leadCount, 0);
  s = act(s, 'retry');
  assert.equal(s.leadCount, 1);
  assert.equal(s.retries, 2);
  assert.equal(act(s, 'retry').notificationCount, 1);
});
test('customer reply and opt-out both cancel pending follow-ups', () => {
  for (const type of ['reply', 'optout']) {
    let s = act(run('stop'), 'approve');
    s = act(s, 'advance');
    assert.equal(s.followUp, 'Draft ready for staff review');
    s = act(s, type);
    assert.match(s.followUp, /Cancelled/);
    assert.equal(act(s, 'advance').followUp, s.followUp);
    assert.equal(act(s, 'book').bookingId, null);
  }
});
test('calendar conflicts cannot claim confirmation', () => {
  const s = act(act(run('conflict'), 'approve'), 'book');
  assert.match(s.status, /conflict/);
  assert.equal(s.bookingId, null);
  assert.equal(s.stopped, true);
});
test('blank drafts cannot be approved and resetting clears records', () => {
  const s = demoReducer(run('standard'), { type: 'edit', text: '  ' });
  assert.equal(act(s, 'approve').approved, false);
  const reset = demoReducer(s, { type: 'reset', scenario: scenarios[0] });
  assert.equal(reset.leadCount, 0);
  assert.deepEqual(reset.logs, []);
});
