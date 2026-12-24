// middleware/requireAdmin.js
// Admin pages ask for a login. Set ADMIN_PASSWORD (and ADMIN_USER if you want a name other than "admin").
// Without ADMIN_PASSWORD the admin pages stay closed. The public /api routes are not affected.
import { createHash, timingSafeEqual } from 'crypto';

const digest = (value) => createHash('sha256').update(value).digest();
const same = (a, b) => timingSafeEqual(digest(a), digest(b));

export default function requireAdmin(req, res, next) {
  res.set('Cache-Control', 'no-store');

  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    return res.status(503).send('Admin login is not set up yet.');
  }

  const [scheme, encoded = ''] = (req.get('authorization') || '').split(' ');
  const credentials = scheme.toLowerCase() === 'basic' ? Buffer.from(encoded, 'base64').toString('utf8') : '';
  const split = credentials.indexOf(':');
  const userOk = same(split < 0 ? '' : credentials.slice(0, split), process.env.ADMIN_USER || 'admin');
  const passwordOk = same(split < 0 ? '' : credentials.slice(split + 1), password);

  if (!userOk || !passwordOk) {
    res.set('WWW-Authenticate', 'Basic realm="Admin", charset="UTF-8"');
    return res.status(401).send('Please sign in.');
  }

  // Browsers send the login by themselves, so changes must come from the admin pages, not from another site.
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const site = req.get('sec-fetch-site');
    const origin = req.get('origin');
    let foreign = Boolean(site) && site !== 'same-origin';
    if (!site && origin) {
      try { foreign = new URL(origin).host !== req.get('host'); } catch { foreign = true; }
    }
    if (foreign) return res.status(403).send('This request came from another site.');
  }

  return next();
}
