const { randomUUID } = require('node:crypto');

const storeUrl = 'https://api.github.com/repos/lethanhdat2002296-cpu/Prototype_Mobi/contents/review-feedback.json';
const modules = new Set(['145', '146', '148', '149', '150', '151', '169', '180', '181', '182'].map(id => 'mobi-' + id));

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

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).json({ error: 'Method not allowed.' });

  try {
    if (req.method === 'GET') {
      const { data } = await readFeedback();
      return res.status(200).json({ comments: data.comments, approvalEnabled: false });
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

    const { module: moduleName, story, anchor, operation } = input || {};
    const overview = (moduleName === 'mobi-180' && ['related','roles','terms','types'].includes(story)) ||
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
