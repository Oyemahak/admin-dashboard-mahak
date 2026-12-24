import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import requireAdmin from '../middleware/requireAdmin.js';

// Same order as index.js: the public API first, then the login for everything else.
const app = express();
app.use('/api', (req, res) => res.send('open'));
app.use(requireAdmin, (req, res) => res.send('open'));
const server = app.listen(0);
await new Promise((resolve) => { server.once('listening', resolve); });
test.after(() => server.close());

const base = `http://127.0.0.1:${server.address().port}`;
const login = (user, password) => ({ authorization: `Basic ${Buffer.from(`${user}:${password}`).toString('base64')}` });
const status = async (path, headers, method = 'GET') => (await fetch(base + path, { headers, method })).status;
const PAGES = ['/', '/admin/messages', '/ADMIN/messages', '/admin//messages', '/admin/skills/', '/%61dmin/messages'];

test('without a password in the settings every admin page is closed', async () => {
  delete process.env.ADMIN_PASSWORD;
  for (const page of PAGES) assert.equal(await status(page, login('admin', '')), 503, page);
  assert.equal(await status('/api/skills'), 200);
});

test('admin pages need the right login and the API does not', async () => {
  process.env.ADMIN_PASSWORD = 'correct horse: battery';
  for (const page of PAGES) {
    assert.equal(await status(page), 401, page);
    assert.equal(await status(page, login('admin', 'wrong')), 401, page);
    assert.equal(await status(page, login('admin', 'correct horse: battery')), 200, page);
  }
  assert.equal(await status('/api/skills'), 200);
  assert.equal(await status('/api/contact', {}, 'POST'), 200);
});

test('a form on another site cannot use a saved login', async () => {
  process.env.ADMIN_PASSWORD = 'secret';
  const headers = login('admin', 'secret');
  assert.equal(await status('/admin/messages/delete/1', { ...headers, origin: 'https://example.com' }, 'POST'), 403);
  assert.equal(await status('/admin/messages/delete/1', { ...headers, origin: base }, 'POST'), 200);
});

test('index.js keeps that order', async () => {
  const { readFile } = await import('node:fs/promises');
  const source = await readFile(new URL('../index.js', import.meta.url), 'utf8');
  assert.match(source, /app\.use\('\/api', apiRoutes\);\s*app\.use\(requireAdmin, adminRoutes\);/);
  assert.equal(source.match(/adminRoutes\)/g).length, 1);
});
