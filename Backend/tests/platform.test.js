const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { request, createApp, startDatabase, stopDatabase } = require('./helpers');

describe('platform', () => {
  let app;

  before(async () => {
    await startDatabase();
    app = createApp({ authRateLimit: 1000 });
  });

  after(stopDatabase);

  it('reports healthy when the database is connected', async () => {
    const res = await request(app).get('/api/health').expect(200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database, 'connected');
  });

  it('sets security headers', async () => {
    const res = await request(app).get('/');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-powered-by'], undefined);
  });

  it('returns JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist').expect(404);
    assert.match(res.body.message, /Route not found/);
  });

  it('rejects malformed JSON with 400', async () => {
    const res = await request(app)
      .post('/api/users/login')
      .set('Content-Type', 'application/json')
      .send('{"email":')
      .expect(400);
    assert.equal(res.body.message, 'Invalid JSON payload');
  });

  it('rate-limits credential endpoints', async () => {
    const limited = createApp({ authRateLimit: 2 });
    const attempt = () => request(limited).post('/api/users/login').send({ email: 'a@b.co', password: 'x' });
    await attempt().expect(400);
    await attempt().expect(400);
    await attempt().expect(429);
  });

  it('only echoes allow-listed CORS origins when a list is configured', async () => {
    const restricted = createApp({ corsOrigins: 'https://shop.example' });
    const allowed = await request(restricted).get('/').set('Origin', 'https://shop.example');
    assert.equal(allowed.headers['access-control-allow-origin'], 'https://shop.example');
    const blocked = await request(restricted).get('/').set('Origin', 'https://evil.example');
    assert.equal(blocked.headers['access-control-allow-origin'], undefined);
  });
});
