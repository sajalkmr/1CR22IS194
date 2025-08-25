const express = require('express');
const { Log } = require('../Logging Middleware/log');

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  Log('backend', 'info', 'middleware', `req ${req.method} ${req.url}`);
  next();
});

const db = new Map();

const isUrl = s => {
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

const mk = (n = 6) => {
  const ch = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let o = '';
  for (let i = 0; i < n; i++) o += ch[Math.floor(Math.random() * ch.length)];
  return o;
};

app.get('/test', (req, res) => {
  Log('backend', 'debug', 'handler', 'test route');
  res.send('Test route');
});

app.post('/shorturls', (req, res) => {
  try {
    const { url, validity: t, shortcode: c } = req.body || {};
    if (!url || !isUrl(url)) {
      Log('backend', 'error', 'handler', 'bad url');
      return res.status(400).json({ error: 'invalid url' });
    }

    let ttl = parseInt(t, 10);
    if (Number.isNaN(ttl) || ttl <= 0) ttl = 30;

    let k = c && String(c);
    if (k) {
      if (!/^[a-zA-Z0-9]{3,32}$/.test(k)) {
        Log('backend', 'warn', 'handler', 'bad code');
        return res.status(400).json({ error: 'invalid shortcode' });
      }
      if (db.has(k)) {
        Log('backend', 'error', 'db', 'code exists');
        return res.status(409).json({ error: 'shortcode already exists' });
      }
    } else {
      do k = mk(6);
      while (db.has(k));
    }

    const n = new Date();
    const x = new Date(n.getTime() + ttl * 60000);
    db.set(k, { url, createdAt: n.toISOString(), expiry: x.toISOString(), clicks: [] });

    Log('backend', 'info', 'svc', `made ${k}`);
    const shortLink = `${req.protocol}://${req.get('host')}/${k}`;
    return res.status(201).json({ shortLink, expiry: x.toISOString() });
  } catch (e) {
    Log('backend', 'error', 'handler', `create err ${e.message}`);
    return res.status(500).json({ error: 'internal error' });
  }
});

app.get('/shorturls/:code', (req, res) => {
  const k = req.params.code;
  const r = db.get(k);
  if (!r) {
    Log('backend', 'warn', 'route', 'stats 404');
    return res.status(404).json({ error: 'not found' });
  }
  Log('backend', 'info', 'svc', 'stats ok');
  return res.json({
    shortcode: k,
    originalURL: r.url,
    createdAt: r.createdAt,
    expiry: r.expiry,
    totalClicks: r.clicks.length,
    clicks: r.clicks
  });
});

app.get('/:code', (req, res) => {
  const k = req.params.code;
  const r = db.get(k);
  if (!r) {
    Log('backend', 'warn', 'route', '404');
    return res.status(404).json({ error: 'not found' });
  }
  if (new Date() > new Date(r.expiry)) {
    Log('backend', 'warn', 'route', 'expired');
    return res.status(410).json({ error: 'expired' });
  }
  r.clicks.push({
    timestamp: new Date().toISOString(),
    referrer: req.get('referer') || 'direct',
    source: req.get('user-agent') || 'unknown',
    ip: (req.headers['x-forwarded-for'] || '').split(',')[0] || req.ip
  });
  Log('backend', 'info', 'svc', `redir ${k}`);
  return res.redirect(r.url);
});

app.use((err, req, res, next) => {
  Log('backend', 'error', 'handler', `error ${err.message}`);
  res.status(500).send('Internal Server Error');
});

app.listen(3000, () => {
  Log('backend', 'info', 'cfg', 'Server on 3000');
});