const { randomUUID } = require('node:crypto');

const storeUrl = 'https://api.github.com/repos/lethanhdat2002296-cpu/Prototype_Mobi/contents/review-feedback.json';
const modules = new Set(['233','235','145', '146', '148', '149', '150', '151', '169', '180', '181', '182'].map(id => 'mobi-' + id));

function configuredToken() {
  return (process.env.MOBILE_GITHUB_TOKEN ?? '').trim().replace(/^(['"])(.*)\1$/, '$2').replace(/^Bearer\s+/i, '').trim();
}

async function github(method, body, token = configuredToken()) {
  const response = await fetch(storeUrl, {
    method,
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  if (method === 'GET' && token && [401, 403, 404].includes(response.status)) {
    return github('GET', undefined, null);
  }
  if (!response.ok) throw Object.assign(new Error('GitHub request failed'), { status: response.status });
  return response.json();
}

async function readFeedback() {
  const file = await github('GET');
  return { sha: file.sha, data: JSON.parse(Buffer.from(file.content, 'base64').toString('utf8')) };
}

async function commit(change, message) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, sha } = await readFeedback();
    const result = change(data);
    try {
      await github('PUT', {
        message,
        branch: 'main',
        content: Buffer.from(JSON.stringify(data, null, 2) + '\n').toString('base64'),
        sha
      });
      return result;
    } catch (error) {
      if (error.status !== 409 || attempt === 2) throw error;
    }
  }
}

// One entry per requirement document and the screens of its prototype.
const DOC_PANES = {
  'mobi-145': ['children'], 'mobi-146': ['daily'], 'mobi-148': ['routines'],
  'mobi-149': ['checkin'], 'mobi-150': ['checkout'], 'mobi-151': ['temperature'],
  'mobi-pickup': ['pickup', 'profile'], 'mobi-180': ['settings', 'messages'], 'mobi-235':['updates'], 'mobi-233':['fees']
};
const REVIEW_OPERATIONS = ['docStatus', 'prototype', 'pinAdd', 'pinReply', 'pinEdit', 'pinStatus'];
const clean = (value, max) => {
  const text = typeof value === 'string' ? value.trim() : '';
  return text && text.length <= max ? text : '';
};
const refuse = (status, message) => { throw Object.assign(new Error(message), { reviewStatus: status }); };

// Document status, prototype confirmation and comments pinned to a prototype screen.
async function reviewDocument(input, res) {
  const { operation } = input, moduleName = String(input.module || ''), by = clean(input.reviewer, 80), at = new Date().toISOString();
  if (!Object.hasOwn(DOC_PANES, moduleName) || !by) return res.status(400).json({ error: 'Invalid prototype review.' });
  let change, status = 200;
  const since = String(input.since || '');
  const versioned = (key, value) => data => {
    const all = data[key] ??= {}, prior = all[moduleName];
    if ((prior?.at || '') !== since) refuse(409, 'Status has changed. Reload before continuing.');
    const history = prior ? [...(prior.history || []), { ...(key === 'statuses' ? { status: prior.status } : { done: prior.done }), by: prior.by, at: prior.at }] : [];
    return all[moduleName] = { ...value, by, at, history };
  };
  if (operation === 'docStatus') {
    if (!['todo', 'review', 'done'].includes(input.status)) return res.status(400).json({ error: 'Invalid document status.' });
    change = versioned('statuses', { status: input.status });
  } else if (operation === 'prototype') {
    if (typeof input.done !== 'boolean') return res.status(400).json({ error: 'Invalid prototype status.' });
    change = versioned('prototypes', { done: input.done });
  } else if (operation === 'pinAdd') {
    const a = input.anchor || {}, text = clean(input.text, 2000), path = clean(a.path, 1500);
    const inside = n => typeof n === 'number' && n >= 0 && n <= 1;
    const state = JSON.stringify(a.state ?? {});
    if (!text || !path || !DOC_PANES[moduleName].includes(input.pane) || !inside(a.x) || !inside(a.y) ||
        !a.state || typeof a.state !== 'object' || Array.isArray(a.state) || state.length > 3000) {
      return res.status(400).json({ error: 'Enter your name and a comment, and choose a point on the screen.' });
    }
    status = 201;
    change = data => {
      const pins = data.pins ??= [];
      const pin = {
        id: randomUUID(), module: moduleName, pane: input.pane,
        number: Math.max(0, ...pins.filter(p => p.module === moduleName).map(p => p.number)) + 1,
        anchor: { path, x: a.x, y: a.y, state: JSON.parse(state), label: String(a.label || '').slice(0, 120) },
        author: by, text, at, status: 'open', version: 0, replies: []
      };
      pins.push(pin);
      return pin;
    };
  } else {
    const text = clean(input.text, 2000);
    if (typeof input.id !== 'string' || (operation !== 'pinStatus' && !text) ||
        (operation === 'pinStatus' && !['open', 'resolved'].includes(input.status))) {
      return res.status(400).json({ error: 'Invalid comment update.' });
    }
    change = data => {
      const pin = (data.pins || []).find(p => p.id === input.id && p.module === moduleName);
      if (!pin) refuse(404, 'Comment is not available.');
      if (operation === 'pinReply') {
        if (pin.replies.length >= 200) refuse(400, 'This comment has too many replies.');
        pin.replies.push({ id: randomUUID(), author: by, text, at });
        return pin;
      }
      if (input.version !== pin.version) refuse(409, 'Comment has changed. Reload before continuing.');
      if (operation === 'pinStatus') {
        if (pin.status === input.status) refuse(409, 'Comment has changed. Reload before continuing.');
        Object.assign(pin, { status: input.status, statusBy: by, statusAt: at });
      } else {
        const target = input.reply ? pin.replies.find(r => r.id === input.reply) : pin;
        if (!target) refuse(404, 'Comment is not available.');
        (target.history ??= []).push({ text: target.text, by: target.editedBy || target.author, at: target.editedAt || target.at });
        Object.assign(target, { text, editedBy: by, editedAt: at });
      }
      pin.version++;
      return pin;
    };
  }
  const result = await commit(change, 'Prototype review: ' + moduleName + ' ' + operation);
  return res.status(status).json(result);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).json({ error: 'Method not allowed.' });

  try {
    if (req.method === 'GET') {
      const { data } = await readFeedback();
      return res.status(200).json({
        comments: data.comments || [], statuses: data.statuses || {}, prototypes: data.prototypes || {},
        pins: data.pins || [], approvalEnabled: false
      });
    }
    const token = configuredToken();
    if (!token) {
      return res.status(503).json({ error: 'Missing MOBILE_GITHUB_TOKEN in prototypemobi Production.' });
    }
    if (/\s/.test(token)) {
      return res.status(503).json({ error: 'MOBILE_GITHUB_TOKEN contains whitespace. Save only the token value in prototypemobi Production.' });
    }

    let input;
    try { input = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; }
    catch { return res.status(400).json({ error: 'Invalid comment.' }); }

    if (REVIEW_OPERATIONS.includes(input?.operation)) return await reviewDocument(input, res);
    const { module: moduleName, story, anchor, operation } = input || {};
    const overview = (['mobi-235','mobi-233'].includes(moduleName)&&['roles','related','terms','open'].includes(story)) || (moduleName === 'mobi-180' && ['related','roles','terms','types'].includes(story)) ||
      story === 'purpose' || story === 'scope' ||
      (['mobi-181','mobi-182','mobi-169'].includes(moduleName) && ['related','roles','terms','notices','states'].includes(story));
    const storyCode = typeof story === 'string' && story.match(/^\d+\.\d+ BBA-(\d{3}): (US-\d{3})\b/);
    if (!['comment','editComment','confirmComment'].includes(operation) || !modules.has(moduleName) || typeof story !== 'string' || story.length > 240 ||
        (!overview && storyCode?.[1] !== moduleName.slice(5))) {
      return res.status(400).json({ error: 'Invalid mobile requirement.' });
    }
    const updating = operation !== 'comment';
    const editing = operation === 'editComment';
    const reviewer = typeof input.reviewer === 'string' ? input.reviewer.trim() : '';
    const text = typeof input.text === 'string' ? input.text.trim() : '';
    let entry;
    if (updating) {
      if (!reviewer || reviewer.length > 80 || typeof input.id !== 'string' ||
          !Number.isSafeInteger(input.version) || input.version < 0 ||
          (editing && (!text || text.length > 2000))) {
        return res.status(400).json({ error: 'Invalid comment update.' });
      }
    } else {
      const author = typeof input.author === 'string' ? input.author.trim() : '';
      if (!author || author.length > 80 || !text || text.length > 2000 ||
          !Number.isSafeInteger(anchor?.start) || anchor.start < 0 ||
          typeof anchor.quote !== 'string' || !anchor.quote.trim() || anchor.quote.length > 12000) {
        return res.status(400).json({ error: 'Enter a name and comment, and select a valid passage.' });
      }

      entry = {
        id: randomUUID(), module: moduleName, story, author, text,
        anchor: { start: anchor.start, quote: anchor.quote }, action: 'comment', status: 'pending', at: new Date().toISOString()
      };
    }
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data, sha } = await readFeedback();
      if (!updating) {
        data.comments.push(entry);
      } else {
        const c = data.comments.find(x => x.id === input.id && x.module === moduleName && x.story === story);
        if (!c || c.action !== 'comment' || !['pending','confirmed'].includes(c.status)) {
          throw Object.assign(new Error('Comment is not available.'), { reviewStatus: 404 });
        }
        const version = c.version ?? 0;
        if (input.version !== version || (!editing && c.status === 'confirmed')) {
          throw Object.assign(new Error('Comment has changed. Reload before continuing.'), { reviewStatus: 409 });
        }
        if (editing && c.text === text) {
          throw Object.assign(new Error('Comment is unchanged.'), { reviewStatus: 400 });
        }
        const at = new Date().toISOString();
        if (editing) {
          (c.history ??= []).push({
            text: c.text, by: c.editedBy || c.author, at: c.editedAt || c.at,
            confirmedBy: c.confirmedBy, confirmedAt: c.confirmedAt
          });
          Object.assign(c, { text, editedBy: reviewer, editedAt: at, status: 'pending' });
          delete c.confirmedBy;
          delete c.confirmedAt;
        } else {
          Object.assign(c, { status: 'confirmed', confirmedBy: reviewer, confirmedAt: at });
        }
        c.version = version + 1;
        entry = c;
      }
      try {
        await github('PUT', {
          message: (operation === 'comment' ? 'Review' : operation === 'editComment' ? 'Edit' : 'Confirm') + ' feedback: ' + moduleName + ' ' + (overview ? story : storyCode[2]),
          branch: 'main',
          content: Buffer.from(JSON.stringify(data, null, 2) + '\n').toString('base64'),
          sha
        });
        return res.status(updating ? 200 : 201).json(entry);
      } catch (error) {
        if (error.status !== 409 || attempt === 2) throw error;
      }
    }
  } catch (error) {
    if (error.reviewStatus) return res.status(error.reviewStatus).json({error:error.message});
    console.error('Mobile feedback GitHub request failed', req.method, error.status ?? 'unknown');
    const writeDenied = req.method === 'POST' && [401, 403, 404].includes(error.status);
    return res.status(502).json({ error: writeDenied
      ? (error.status === 401
        ? 'GitHub returned HTTP 401 for the token sent by this deployment. Check the saved MOBILE_GITHUB_TOKEN value in prototypemobi Production and redeploy.'
        : 'GitHub refused to save. Check that MOBILE_GITHUB_TOKEN has Contents: Read and write for Prototype_Mobi.')
      : 'Cannot read or save mobile feedback in GitHub right now.' });
  }
};
