const test = require('node:test');
const assert = require('node:assert/strict');
process.env.MOBILE_GITHUB_TOKEN='mock';
const handler = require('../api/feedback');

test('Review an existing comment without changing the requirement or its author', async t => {
  const target = { id: '1', module: 'mobi-181', story: 'purpose' };
  const original = { ...target, author: 'Pat', text: 'Initial text', action: 'comment', status: 'pending',
    at: '2026-12-01T09:00:00Z', anchor: { start: 0, quote: 'Mục đích và bối cảnh' } };
  let data = { comments: [original], overrides:{}, order:{} }, writes = 0;
  t.mock.method(global, 'fetch', async (_, opts) => {
    if (opts.method === 'GET') {
      return Response.json({ content: Buffer.from(JSON.stringify(data)).toString('base64'), sha: String(writes) });
    }
    const body = JSON.parse(opts.body);
    assert.equal(body.sha, String(writes++));
    data = JSON.parse(Buffer.from(body.content, 'base64'));
    return Response.json({});
  });
  async function post(operation, version, extra = {}) {
    let code;
    return handler({ method: 'POST', body: { ...target, reviewer: 'Jo', operation, version, ...extra } }, {
      setHeader() {}, status(n) { code = n; return this; }, json(result) { return { code, result }; }
    });
  }
  assert.equal((await post('editComment', 0, { text: ' ' })).code, 400);
  assert.equal((await post('confirmComment', 0, { story: 'scope' })).code, 404);
  assert.equal((await post('confirmComment', 0, { reviewer: ' ' })).code, 400);
  assert.equal(writes, 0);
  const { result: confirmed } = await post('confirmComment', 0);
  assert.equal(confirmed.status, 'confirmed');
  assert.equal(confirmed.confirmedBy, 'Jo');
  assert.equal((await post('confirmComment', 1)).code, 409);
  assert.equal((await post('editComment', 0, { text: 'Stale draft' })).code, 409);
  const { result: edited } = await post('editComment', 1, { text: 'Revised', reviewer: 'Kim' });
  assert.equal(edited.version, 2);
  assert.equal(edited.author, original.author);
  assert.deepEqual(edited.anchor, original.anchor);
  assert.equal(edited.editedBy, 'Kim');
  assert.equal(edited.status, 'pending');
  assert.equal(edited.confirmedAt, undefined);
  assert.equal(edited.history[0].text, original.text);
  assert.equal(edited.history[0].confirmedAt, confirmed.confirmedAt);
  assert.equal((await post('confirmComment', 2)).code, 200);
  assert.equal(writes, 3);
  assert.deepEqual(data.overrides, {});
  assert.deepEqual(data.order, {});
});
