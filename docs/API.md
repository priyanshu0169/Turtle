# Turtle API reference

Base path: `/api`. Requests and responses are JSON unless noted.
Authenticated endpoints need `Authorization: Bearer <token>` (from register or login).

**Access levels:** *Public*: no token. *Guest or user*: a token is optional; with a token the caller is that user. *User*: valid token. *Owner*: the user the resource belongs to. *Admin*: user with `role: "admin"`.

**Common errors**

| Status | Meaning |
| --- | --- |
| `400` | Validation failed, malformed id or malformed JSON (`{ "message": "..." }`) |
| `401` | Missing, invalid or expired token, or a token for a deleted account |
| `403` | Signed in but not an admin |
| `404` | Not found, or it belongs to someone else (owner-scoped resources) |
| `409` | Unique constraint violated (e.g. duplicate SKU) |
| `413` | Request body larger than 100 KB |
| `429` | Too many login or register attempts (20 per 15 minutes per IP) |
| `503` | Database unavailable |

---

## Health

### `GET /api/health`: Public
`200 { "status": "ok", "database": "connected", "uptimeSeconds": 42 }`, or `503` with `"status": "degraded"`.

## Users

### `POST /api/users/register`: Public, rate limited
Body: `{ "name": string, "email": string, "password": string (6–128) }`. The role is always `customer`.
`201 { "user": { id, name, email, role }, "token": string }`. Returns `400` for invalid input or an existing email.

### `POST /api/users/login`: Public, rate limited
Body: `{ "email": string, "password": string }`. Returns `200 { user, token }` on success and `400 "Invalid credentials"` otherwise.

### `GET /api/users/profile`: User
`200 { "user": { _id, name, email, role, createdAt, updatedAt } }`

### `GET /api/users`, `DELETE /api/users/:id`: Admin
Legacy aliases of the admin user endpoints below.

## Products

### `GET /api/products`: Public
Query parameters (all optional):

| Param | Example | Effect |
| --- | --- | --- |
| `collection` | `Business Casual` | exact match; `all` ignored |
| `category` | `Top Wear` | exact match; `all` ignored |
| `gender` | `Men`, `Women`, `Unisex` | exact match |
| `color` | `Red` | product has the colour |
| `size`, `material`, `brand` | `S,M` | comma-separated, any match |
| `minPrice`, `maxPrice` | `20`, `80` | inclusive range; empty values ignored |
| `search` | `denim` | case-insensitive match in name or description (literal text) |
| `sortBy` | `priceAsc`, `priceDesc`, `popularity` | sort order |
| `limit` | `8` | 1–100 |

### `GET /api/products/:id`, `GET /api/products/similar/:id`: Public
Single product. Similar returns up to 4 products with the same gender and category.

### `GET /api/products/best-seller`, `GET /api/products/new-arrivals`: Public
The highest-rated product, and the 8 newest products.

### `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`: Admin
Editable fields: `name, description, price, discountPrice, countInStock, category, brand, sizes, colors, collections, material, gender, images[{url, altText}], isFeatured, isPublished, tags, dimensions, weight, sku`.
`PUT` changes only the fields present in the body, and accepts falsy values such as `countInStock: 0`.

## Cart

Guests pass `guestId` (body, or query for `GET`). Signed-in users send their token, and the cart is found by the token's user. Sending `userId` without a token returns `401`.

| Method | Body / query | Effect |
| --- | --- | --- |
| `GET /api/cart` | `?guestId=` | Fetch the cart |
| `POST /api/cart` | `{ productId, quantity (1–99), size, color, guestId? }` | Add a line, or set the quantity of an existing line. A new guest cart gets a generated `guestId` |
| `PUT /api/cart` | `{ productId, quantity (0–99), size, color, guestId? }` | Change the quantity; `0` removes the line |
| `DELETE /api/cart` | `{ productId, size, color, guestId? }` | Remove a line |
| `POST /api/cart/merge` (User) | `{ guestId }` | Merge the guest cart into the user's cart, or adopt it if the user has none |

## Checkout

### `POST /api/checkout`: User
```json
{
  "checkoutItems": [{ "productId": "…", "quantity": 2, "size": "M", "color": "Red" }],
  "shippingAddress": { "address": "1 High St", "city": "Bengaluru", "postalCode": "560001", "country": "India" },
  "paymentMethod": "PayPal"
}
```
Names, images, prices and `totalPrice` are taken from the catalogue. Client-sent prices are ignored. At most 50 lines are allowed. Returns `201` with the checkout.

### `PUT /api/checkout/:id/pay`: Owner
Body: `{ "paymentStatus": "paid", "paymentDetails": { … } }`. This marks the checkout paid. **Not verified with PayPal** (see the README).

### `POST /api/checkout/:id/finalize`: Owner
Creates the order from a paid, unfinalised checkout and clears the user's cart. Returns `201 { message, order }`.

## Orders

### `GET /api/orders/my-orders`: User
The caller's orders, newest first.

### `GET /api/orders/:id`: Owner or Admin
The order, with `user` populated as `{ name, email }`.

## Admin

| Endpoint | Effect |
| --- | --- |
| `GET /api/admin/users` | All users (no password hashes) |
| `POST /api/admin/users` | `{ name, email, password, role? }` creates a user |
| `PUT /api/admin/users/:id` | `{ name?, email?, role? }` |
| `DELETE /api/admin/users/:id` | Delete a user; admins cannot delete themselves |
| `GET /api/admin/products` | All products |
| `GET /api/admin/orders` | All orders, newest first, with the user's name and email |
| `PUT /api/admin/orders/:id` | `{ status: "Processing" \| "Shipped" \| "Delivered" \| "Cancelled" }`; `Delivered` sets `isDelivered` and `deliveredAt` |
| `DELETE /api/admin/orders/:id` | Delete an order |
| `POST /api/upload` | `multipart/form-data` with field `image` (an image of 5 MB or less). Returns `{ "imageurl": "https://res.cloudinary.com/…" }` |

## Newsletter

### `POST /api/subscribe`: Public
Body: `{ "email": string }`. Returns `201` when subscribed and `400` when the email is invalid or already subscribed.
