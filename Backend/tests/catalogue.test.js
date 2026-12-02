const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const {
  request, createApp, startDatabase, stopDatabase, clearDatabase, createUser, createProduct,
} = require('./helpers');

describe('product catalogue', () => {
  let app;
  let owner;

  before(async () => {
    await startDatabase();
    app = createApp({ authRateLimit: 1000 });
  });
  after(stopDatabase);

  beforeEach(async () => {
    await clearDatabase();
    ({ user: owner } = await createUser({ role: 'admin' }));
    await createProduct(owner, { name: 'Blue Denim Jacket', price: 80, gender: 'Men', category: 'Top Wear' });
    await createProduct(owner, { name: 'Linen Shirt', price: 30, gender: 'Men', category: 'Top Wear' });
    await createProduct(owner, { name: 'Pleated Skirt', price: 45, gender: 'Women', category: 'Bottom Wear' });
  });

  it('lists and filters products', async () => {
    const all = await request(app).get('/api/products').expect(200);
    assert.equal(all.body.length, 3);

    const women = await request(app).get('/api/products?gender=Women').expect(200);
    assert.deepEqual(women.body.map((p) => p.name), ['Pleated Skirt']);

    const cheap = await request(app).get('/api/products?maxPrice=40&sortBy=priceAsc').expect(200);
    assert.deepEqual(cheap.body.map((p) => p.price), [30]);
  });

  it('ignores empty price filters', async () => {
    const res = await request(app).get('/api/products?minPrice=&maxPrice=').expect(200);
    assert.equal(res.body.length, 3);
  });

  it('searches case-insensitively and treats regex characters literally', async () => {
    const res = await request(app).get('/api/products?search=denim').expect(200);
    assert.deepEqual(res.body.map((p) => p.name), ['Blue Denim Jacket']);
    await request(app).get('/api/products?search=(a%2B)%2B$').expect(200);
  });

  it('caps the page size', async () => {
    const res = await request(app).get('/api/products?limit=2').expect(200);
    assert.equal(res.body.length, 2);
  });

  it('returns 400 for malformed ids and 404 for unknown ones', async () => {
    await request(app).get('/api/products/not-an-id').expect(400);
    await request(app).get('/api/products/64b7f0c2a1b2c3d4e5f60718').expect(404);
  });

  it('finds similar products by gender and category', async () => {
    const jacket = await request(app).get('/api/products?search=Jacket');
    const res = await request(app).get(`/api/products/similar/${jacket.body[0]._id}`).expect(200);
    assert.deepEqual(res.body.map((p) => p.name), ['Linen Shirt']);
  });

  it('validates newsletter emails', async () => {
    await request(app).post('/api/subscribe').send({ email: 'nope' }).expect(400);
    await request(app).post('/api/subscribe').send({ email: 'reader@example.test' }).expect(201);
    await request(app).post('/api/subscribe').send({ email: 'reader@example.test' }).expect(400);
  });
});
