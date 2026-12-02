const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const {
  request, createApp, startDatabase, stopDatabase, clearDatabase, createUser, createProduct, auth,
} = require('./helpers');

describe('authentication and users', () => {
  let app;

  before(async () => {
    await startDatabase();
    app = createApp({ authRateLimit: 1000 });
  });
  after(stopDatabase);
  beforeEach(clearDatabase);

  it('registers a customer and never returns the password hash', async () => {
    const res = await request(app)
      .post('/api/users/register')
      .send({ name: 'Ada', email: 'ada@example.test', password: 'secret-pass', role: 'admin' })
      .expect(201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.role, 'customer', 'role must not be taken from the request');
    assert.equal(res.body.user.password, undefined);
  });

  it('validates registration input', async () => {
    await request(app).post('/api/users/register').send({ name: 'A', email: 'not-an-email', password: 'secret-pass' }).expect(400);
    await request(app).post('/api/users/register').send({ name: 'A', email: 'a@example.test', password: '123' }).expect(400);
    await request(app).post('/api/users/register').send({}).expect(400);
  });

  it('rejects duplicate registrations', async () => {
    await createUser({ email: 'dup@example.test' });
    await request(app)
      .post('/api/users/register')
      .send({ name: 'Dup', email: 'dup@example.test', password: 'secret-pass' })
      .expect(400);
  });

  it('logs in with correct credentials only', async () => {
    await createUser({ email: 'login@example.test', password: 'correct-horse-battery' });
    await request(app).post('/api/users/login').send({ email: 'login@example.test', password: 'wrong' }).expect(400);
    const res = await request(app)
      .post('/api/users/login')
      .send({ email: 'login@example.test', password: 'correct-horse-battery' })
      .expect(200);
    assert.ok(res.body.token);
  });

  it('blocks query-operator injection on login', async () => {
    await createUser();
    await request(app)
      .post('/api/users/login')
      .send({ email: { $ne: null }, password: 'correct-horse-battery' })
      .expect(400);
  });

  it('protects the profile route', async () => {
    await request(app).get('/api/users/profile').expect(401);
    await request(app).get('/api/users/profile').set(auth('garbage')).expect(401);
    const { token } = await createUser();
    const res = await request(app).get('/api/users/profile').set(auth(token)).expect(200);
    assert.equal(res.body.user.password, undefined);
  });

  it('rejects a valid token for a deleted account', async () => {
    const { user, token } = await createUser();
    await user.deleteOne();
    await request(app).get('/api/users/profile').set(auth(token)).expect(401);
  });

  it('restricts admin user management to admins and hides password hashes', async () => {
    const customer = await createUser();
    const adminUser = await createUser({ role: 'admin' });

    await request(app).get('/api/admin/users').expect(401);
    await request(app).get('/api/admin/users').set(auth(customer.token)).expect(403);

    const res = await request(app).get('/api/admin/users').set(auth(adminUser.token)).expect(200);
    assert.equal(res.body.length, 2);
    for (const user of res.body) assert.equal(user.password, undefined);
  });

  it('returns 404 and 400 instead of crashing on bad admin updates', async () => {
    const adminUser = await createUser({ role: 'admin' });
    await request(app)
      .put('/api/admin/users/64b7f0c2a1b2c3d4e5f60718')
      .set(auth(adminUser.token))
      .send({ name: 'x' })
      .expect(404);
    await request(app).put('/api/admin/users/not-an-id').set(auth(adminUser.token)).send({}).expect(400);
    const target = await createUser();
    await request(app)
      .put(`/api/admin/users/${target.user.id}`)
      .set(auth(adminUser.token))
      .send({ role: 'superuser' })
      .expect(400);
  });

  it('requires an admin for image uploads', async () => {
    const customer = await createUser();
    await request(app).post('/api/upload').expect(401);
    await request(app).post('/api/upload').set(auth(customer.token)).expect(403);
  });

  it('lets admins set falsy product values such as zero stock', async () => {
    const adminUser = await createUser({ role: 'admin' });
    const product = await createProduct(adminUser.user, { countInStock: 5, isFeatured: true });
    const res = await request(app)
      .put(`/api/products/${product.id}`)
      .set(auth(adminUser.token))
      .send({ countInStock: 0, isFeatured: false })
      .expect(200);
    assert.equal(res.body.countInStock, 0);
    assert.equal(res.body.isFeatured, false);
  });
});
