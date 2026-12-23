const test = require('node:test');
const assert = require('node:assert/strict');
process.env.MOBILE_GITHUB_TOKEN = 'mock';
const handler = require('../api/feedback');

// review-feedback.json kept in memory behind a fake GitHub contents API.
function store(t, initial) {
  const state = { data: initial, writes: 0 };
  t.mock.method(global, 'fetch', async (_, opts) => {
    if (opts.method === 'GET') {
      return Response.json({ content: Buffer.from(JSON.stringify(state.data)).toString('base64'), sha: String(state.writes) });
    }
    const body = JSON.parse(opts.body);
    assert.equal(body.sha, String(state.writes++));
    state.data = JSON.parse(Buffer.from(body.content, 'base64'));
    return Response.json({});
  });
  return state;
}
const call = (method, body) => {
  let code;
  return handler({ method, body }, { setHeader() {}, status(n) { code = n; return this; }, json(result) { return { code, result }; } });
};

test('Document status and prototype confirmation keep who changed them and their history', async t => {
  const comment = { id: 'c1', module: 'mobi-148', status: 'pending' };
  const s = store(t, { comments: [comment], overrides: {}, order: {} });
  const read = await call('GET');
  assert.deepEqual(read.result.statuses, {});
  assert.deepEqual(read.result.prototypes, {});
  assert.deepEqual(read.result.pins, []);
  assert.equal((await call('POST', { operation: 'docStatus', module: 'mobi-999', status: 'done', reviewer: 'Jo', since: '' })).code, 400);
  assert.equal((await call('POST', { operation: 'docStatus', module: 'mobi-148', status: 'later', reviewer: 'Jo', since: '' })).code, 400);
  assert.equal((await call('POST', { operation: 'docStatus', module: 'mobi-148', status: 'done', reviewer: ' ', since: '' })).code, 400);
  const first = await call('POST', { operation: 'docStatus', module: 'mobi-148', status: 'review', reviewer: 'Jo', since: '' });
  assert.equal(first.code, 200);
  assert.equal((await call('POST', { operation: 'docStatus', module: 'mobi-148', status: 'done', reviewer: 'Kim', since: '' })).code, 409);
  const second = await call('POST', { operation: 'docStatus', module: 'mobi-148', status: 'done', reviewer: 'Kim', since: first.result.at });
  assert.equal(second.result.status, 'done');
  assert.deepEqual(second.result.history, [{ status: 'review', by: 'Jo', at: first.result.at }]);
  const done = await call('POST', { operation: 'prototype', module: 'mobi-180', done: true, reviewer: 'Jo', since: '' });
  const undone = await call('POST', { operation: 'prototype', module: 'mobi-180', done: false, reviewer: 'Kim', since: done.result.at });
  assert.equal(undone.result.done, false);
  assert.equal(undone.result.history[0].done, true);
  assert.deepEqual(s.data.comments, [comment]);
  assert.equal(s.writes, 4);
});

test('Comments pinned to a prototype screen can be replied to, edited, resolved and reopened', async t => {
  const s = store(t, { comments: [], overrides: {}, order: {} });
  const anchor = { path: '#app > div', x: 0.5, y: 0.2, state: { view: 'messages' }, label: 'Messages' };
  const add = body => call('POST', { operation: 'pinAdd', module: 'mobi-180', pane: 'messages', anchor, text: 'Check', reviewer: 'Jo', ...body });
  assert.equal((await add({ pane: 'routines' })).code, 400);
  assert.equal((await add({ anchor: { ...anchor, x: 2 } })).code, 400);
  assert.equal((await add({ text: ' ' })).code, 400);
  const { code, result: pin } = await add();
  assert.equal(code, 201);
  assert.equal(pin.number, 1);
  assert.equal((await add()).result.number, 2);
  const op = (operation, body) => call('POST', { operation, module: 'mobi-180', id: pin.id, reviewer: 'Kim', ...body });
  assert.equal((await op('pinReply', { text: 'Agreed' })).result.replies.length, 1);
  assert.equal((await op('pinEdit', { text: 'Stale', version: 1 })).code, 409);
  const edited = await op('pinEdit', { text: 'Check the chip', version: 0 });
  assert.equal(edited.result.text, 'Check the chip');
  assert.equal(edited.result.history[0].text, 'Check');
  assert.equal(edited.result.author, 'Jo');
  const reply = await op('pinEdit', { text: 'Agreed, orange', version: 1, reply: edited.result.replies[0].id });
  assert.equal(reply.result.replies[0].text, 'Agreed, orange');
  const resolved = await op('pinStatus', { status: 'resolved', version: 2 });
  assert.equal(resolved.result.status, 'resolved');
  assert.equal((await op('pinStatus', { status: 'resolved', version: 3 })).code, 409);
  assert.equal((await op('pinStatus', { status: 'open', version: 3 })).result.status, 'open');
  assert.equal((await call('POST', { operation: 'pinReply', module: 'mobi-148', id: pin.id, text: 'x', reviewer: 'Jo' })).code, 404);
  assert.equal(s.data.pins.length, 2);
});
