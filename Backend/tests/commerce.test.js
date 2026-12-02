const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const {
  request, createApp, startDatabase, stopDatabase, clearDatabase, createUser, createProduct, auth,
} = require('./helpers');

const address = { address: '1 Test Street', city: 'Bengaluru', postalCode: '560001', country: 'India' };

describe('cart, checkout and orders', () => {
  let app;
  let product;

  before(async () => {
    await startDatabase();
    app = createApp({ authRateLimit: 1000 });
  });
  after(stopDatabase);

  beforeEach(async () => {
    await clearDatabase();
    const { user: owner } = await createUser({ role: 'admin' });
    product = await createProduct(owner, { price: 25 });
  });

  describe('cart', () => {
    it('lets a guest build a cart by guestId', async () => {
      const added = await request(app)
        .post('/api/cart')
        .send({ guestId: 'guest_1', productId: product.id, quantity: 2, size: 'M', color: 'Red' })
        .expect(201);
      assert.equal(added.body.totalPrice, 50);

      const fetched = await request(app).get('/api/cart?guestId=guest_1').expect(200);
      assert.equal(fetched.body.products.length, 1);

      const updated = await request(app)
        .put('/api/cart')
        .send({ guestId: 'guest_1', productId: product.id, quantity: 0, size: 'M', color: 'Red' })
        .expect(200);
      assert.equal(updated.body.products.length, 0);
    });

    it('validates product ids and quantities', async () => {
      await request(app).post('/api/cart').send({ guestId: 'g', productId: 'nope', quantity: 1 }).expect(400);
      await request(app).post('/api/cart').send({ guestId: 'g', productId: product.id, quantity: -3 }).expect(400);
      await request(app).post('/api/cart').send({ guestId: 'g', productId: product.id, quantity: 1.5 }).expect(400);
    });

    it('does not let anyone reach a user cart by sending a userId', async () => {
      const shopper = await createUser();
      await request(app)
        .post('/api/cart')
        .set(auth(shopper.token))
        .send({ productId: product.id, quantity: 1, size: 'S' })
        .expect(201);

      await request(app).get(`/api/cart?userId=${shopper.user.id}`).expect(401);
      await request(app)
        .post('/api/cart')
        .send({ userId: shopper.user.id, productId: product.id, quantity: 9, size: 'S' })
        .expect(401);

      const intruder = await createUser();
      await request(app).get(`/api/cart?userId=${shopper.user.id}`).set(auth(intruder.token)).expect(404);

      const own = await request(app).get('/api/cart').set(auth(shopper.token)).expect(200);
      assert.equal(own.body.products[0].quantity, 1);
    });

    it('merges a guest cart into the signed-in user cart', async () => {
      const shopper = await createUser();
      await request(app)
        .post('/api/cart')
        .send({ guestId: 'guest_merge', productId: product.id, quantity: 2, size: 'S' })
        .expect(201);
      const merged = await request(app)
        .post('/api/cart/merge')
        .set(auth(shopper.token))
        .send({ guestId: 'guest_merge' })
        .expect(200);
      assert.equal(merged.body.user, shopper.user.id);
      assert.equal(merged.body.totalPrice, 50);
    });
  });

  describe('checkout', () => {
    const createCheckout = (token, overrides = {}) =>
      request(app)
        .post('/api/checkout')
        .set(auth(token))
        .send({
          checkoutItems: [{ productId: product.id, quantity: 2, price: 0.01, name: 'tampered', image: 'x' }],
          shippingAddress: address,
          paymentMethod: 'PayPal',
          totalPrice: 0.02,
          ...overrides,
        });

    it('prices the checkout from the catalogue, not the request', async () => {
      const shopper = await createUser();
      const res = await createCheckout(shopper.token).expect(201);
      assert.equal(res.body.totalPrice, 50);
      assert.equal(res.body.checkoutItems[0].price, 25);
      assert.equal(res.body.checkoutItems[0].name, product.name);
    });

    it('rejects empty, malformed or address-less checkouts', async () => {
      const shopper = await createUser();
      await createCheckout(shopper.token, { checkoutItems: [] }).expect(400);
      await createCheckout(shopper.token, { checkoutItems: [{ productId: 'x', quantity: 1 }] }).expect(400);
      await createCheckout(shopper.token, { shippingAddress: undefined }).expect(400);
      await createCheckout(shopper.token, { shippingAddress: { city: 'Only a city' } }).expect(400);
    });

    it('runs pay and finalize to create an order, with the address preserved', async () => {
      const shopper = await createUser();
      const checkout = await createCheckout(shopper.token).expect(201);
      const id = checkout.body._id;

      await request(app).post(`/api/checkout/${id}/finalize`).set(auth(shopper.token)).expect(400);
      await request(app)
        .put(`/api/checkout/${id}/pay`)
        .set(auth(shopper.token))
        .send({ paymentStatus: 'paid', paymentDetails: { id: 'SANDBOX-1' } })
        .expect(200);
      const finalized = await request(app).post(`/api/checkout/${id}/finalize`).set(auth(shopper.token)).expect(201);

      assert.equal(finalized.body.order.totalPrice, 50);
      assert.equal(finalized.body.order.shippingAddress.address, address.address);
      await request(app).post(`/api/checkout/${id}/finalize`).set(auth(shopper.token)).expect(400);
    });

    it("does not let one user pay or finalize another user's checkout", async () => {
      const shopper = await createUser();
      const intruder = await createUser();
      const checkout = await createCheckout(shopper.token).expect(201);
      const id = checkout.body._id;

      await request(app)
        .put(`/api/checkout/${id}/pay`)
        .set(auth(intruder.token))
        .send({ paymentStatus: 'paid' })
        .expect(404);
      await request(app).post(`/api/checkout/${id}/finalize`).set(auth(intruder.token)).expect(404);
    });
  });

  describe('orders', () => {
    async function placeOrder(token) {
      const checkout = await request(app)
        .post('/api/checkout')
        .set(auth(token))
        .send({ checkoutItems: [{ productId: product.id, quantity: 1 }], shippingAddress: address, paymentMethod: 'PayPal' });
      await request(app).put(`/api/checkout/${checkout.body._id}/pay`).set(auth(token)).send({ paymentStatus: 'paid' });
      const finalized = await request(app).post(`/api/checkout/${checkout.body._id}/finalize`).set(auth(token));
      return finalized.body.order;
    }

    it('shows an order to its owner and to admins only', async () => {
      const shopper = await createUser();
      const intruder = await createUser();
      const adminUser = await createUser({ role: 'admin' });
      const order = await placeOrder(shopper.token);

      await request(app).get(`/api/orders/${order._id}`).set(auth(shopper.token)).expect(200);
      await request(app).get(`/api/orders/${order._id}`).set(auth(adminUser.token)).expect(200);
      await request(app).get(`/api/orders/${order._id}`).set(auth(intruder.token)).expect(404);

      const mine = await request(app).get('/api/orders/my-orders').set(auth(shopper.token)).expect(200);
      assert.equal(mine.body.length, 1);
      const theirs = await request(app).get('/api/orders/my-orders').set(auth(intruder.token)).expect(200);
      assert.equal(theirs.body.length, 0);
    });

    it('lets admins move an order to Delivered and rejects unknown statuses', async () => {
      const shopper = await createUser();
      const adminUser = await createUser({ role: 'admin' });
      const order = await placeOrder(shopper.token);

      await request(app)
        .put(`/api/admin/orders/${order._id}`)
        .set(auth(adminUser.token))
        .send({ status: 'Teleported' })
        .expect(400);
      const res = await request(app)
        .put(`/api/admin/orders/${order._id}`)
        .set(auth(adminUser.token))
        .send({ status: 'Delivered' })
        .expect(200);
      assert.equal(res.body.order.isDelivered, true);
      await request(app).get('/api/admin/orders').set(auth(shopper.token)).expect(403);
    });
  });
});
