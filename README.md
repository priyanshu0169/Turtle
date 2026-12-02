# Turtle

**A full-stack fashion storefront: React + Redux Toolkit on the front, an Express 5 + MongoDB REST API on the back.**

Shoppers browse and filter a catalogue, build a cart as a guest or signed in, check out through PayPal (Sandbox) and track their orders. Admins manage users, products, images and order fulfilment from a dashboard.

[![CI](https://github.com/priyanshu0169/Turtle/actions/workflows/ci.yml/badge.svg)](https://github.com/priyanshu0169/Turtle/actions/workflows/ci.yml)

> **Status: portfolio project, not a production store.** Payments use PayPal **Sandbox** and the payment result is reported by the browser, not verified by the server (see [Known limitations](#known-limitations)). The API is covered by 34 integration tests against a real (in-memory) MongoDB.

---

## Contents

- [Capabilities](#capabilities)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Engineering decisions](#engineering-decisions)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [API](#api)
- [Testing and quality](#testing-and-quality)
- [Deployment](#deployment)
- [Security](#security)
- [Known limitations](#known-limitations)
- [Roadmap](#roadmap)

## Capabilities

**Storefront**
- Home page with hero, men's and women's collections, new arrivals, a best seller and a featured collection.
- Collection pages with filters (category, gender, colour, size, material, brand, price range), sorting and search.
- Product pages with size and colour selection and similar-product suggestions.
- Slide-out cart drawer.

**Accounts and cart**
- Registration and login with bcrypt-hashed passwords and JWT bearer tokens.
- Guest carts keyed by a generated `guestId`; on sign-in the guest cart is merged into the user's cart.

**Checkout and orders**
- Checkout captures a shipping address, prices every line from the catalogue on the server, and takes payment through PayPal Smart Buttons (Sandbox).
- A paid checkout is finalised into an order that snapshots items, prices and address; the cart is cleared.
- Customers see their order history and order details.

**Admin dashboard** (role `admin`)
- Revenue, order and product totals with a recent-orders table.
- User management: list, add, change role, delete.
- Product management: list, edit (including image upload to Cloudinary), delete.
- Order management: update status (`Processing` → `Shipped` → `Delivered`, or `Cancelled`), delete.

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI[React 19 SPA<br/>React Router 7]
        Store[(Redux Toolkit<br/>+ localStorage)]
        PP[PayPal JS SDK]
        UI <--> Store
        UI --> PP
    end

    subgraph API[Express 5 API]
        MW[helmet · CORS · JSON parser<br/>rate limit on auth · DB guard]
        Auth[JWT auth<br/>protect / optionalAuth / admin]
        Routes[Routes<br/>users · products · cart · checkout<br/>orders · upload · subscribe · admin/*]
        Err[404 + central error handler]
        MW --> Auth --> Routes --> Err
    end

    UI -- "REST / JSON<br/>Bearer token" --> MW
    PP -- "Sandbox order + capture" --> PayPal[(PayPal)]
    Routes -- Mongoose 9 --> DB[(MongoDB)]
    Routes -- "admin image upload" --> CDN[(Cloudinary)]
```

**Checkout sequence**

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as API
    participant P as PayPal (Sandbox)
    participant D as MongoDB
    B->>A: POST /api/checkout {items, address}
    A->>D: load products, price each line
    A-->>B: checkout (server-computed total)
    B->>P: create + capture order (Smart Buttons)
    P-->>B: capture details
    B->>A: PUT /api/checkout/:id/pay {paymentStatus: "paid"}
    B->>A: POST /api/checkout/:id/finalize
    A->>D: create Order snapshot, clear cart
    A-->>B: order
```

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, React Router 7, Redux Toolkit, Tailwind CSS 4, Vite 7, Axios, Sonner, `@paypal/react-paypal-js` |
| Backend | Node.js (20+), Express 5, Mongoose 9, jsonwebtoken, bcryptjs, multer, Cloudinary SDK |
| Security middleware | helmet, cors (allow-list), express-rate-limit |
| Data | MongoDB (Atlas or local), Cloudinary for product images |
| Testing | `node:test`, Supertest, mongodb-memory-server |
| Tooling | ESLint 9 (flat config), GitHub Actions, Dependabot |
| Hosting | Vercel: one Node project for the API, one static project for the SPA |

## Engineering decisions

- **Identity comes from the token, never from the request body.** Cart routes used to accept a `userId` from the client, so anyone could read or edit any cart. Signed-in shoppers are now identified by their JWT (`optionalAuth`). Guests use their `guestId`. A request that claims a `userId` without a token is rejected.
- **The server prices the checkout.** Line prices, names and the total are recomputed from the catalogue, so a modified request cannot set its own price.
- **Ownership checks answer 404, not 403.** Another customer's order or checkout is indistinguishable from a missing one, so ids cannot be probed.
- **Orders are snapshots.** Items, prices and the address are copied into the order, so later catalogue edits do not rewrite order history.
- **Serverless-friendly database access.** The API runs as a Vercel function. The connection is created once and reused. A failed connection is retried on the next request instead of exiting the process, and data routes answer `503` meanwhile. `GET /api/health` reports database state.
- **`app.js` / `server.js` split.** `createApp()` builds the app without side effects, so tests drive it in-process. `server.js` loads config, validates required env vars, connects and listens.
- **Fail fast on configuration.** Missing `MONGO_URI` or `JWT_SECRET` stops startup with a clear message, and weak or missing optional settings are logged as warnings.
- **Passwords never leave the model.** The `User` schema strips the hash in `toJSON`, whichever route returns a user.

## Repository structure

```
Turtle/
├── Backend/                    Express API
│   ├── app.js                  createApp(): middleware, routes, error handling
│   ├── server.js               entry point (local + Vercel): env, DB, listen
│   ├── config/                 db connection, env validation, CORS options
│   ├── middleware/             auth (protect, optionalAuth, admin), errors
│   ├── models/                 User, Product, Cart, Checkout, Order, Subscriber
│   ├── routes/                 one router per resource, admin routers separate
│   ├── utils/                  validation, token signing, logger, error mapping
│   ├── data/products.js        40 sample products for the seeder
│   ├── seeder.js               resets the DB with sample data + an admin
│   └── tests/                  API integration tests
├── Frontend/                   React SPA
│   └── src/
│       ├── components/         Admin, Cart, Common, Layout, Products
│       ├── pages/              route-level pages
│       └── redux/              store + one slice per domain
├── docs/API.md                 endpoint reference
└── .github/                    CI workflow, Dependabot
```

## Getting started

### Prerequisites

- Node.js 20 or newer (CI uses 22)
- A MongoDB database: local `mongod`, Docker (`docker run -p 27017:27017 mongo:7`) or a free MongoDB Atlas cluster
- Optional: a Cloudinary account (admin image uploads) and a PayPal developer Sandbox app (checkout)

### 1. Configure

```bash
cp Backend/.env.example Backend/.env
cp Frontend/.env.example Frontend/.env
```

| Variable | Where | Required | Purpose |
| --- | --- | --- | --- |
| `MONGO_URI` | Backend | yes | MongoDB connection string |
| `JWT_SECRET` | Backend | yes | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Backend | no | Token lifetime, default `24h` |
| `PORT` | Backend | no | Default `9000` |
| `CORS_ORIGINS` | Backend | recommended | Comma-separated allowed origins; empty allows any |
| `CLOUDINARY_*` | Backend | for uploads | Cloud name, API key, API secret |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Backend | for seeding | Admin account created by `npm run seed` |
| `VITE_BACKEND_URL` | Frontend | yes | API base URL, e.g. `http://localhost:9000` |
| `VITE_PAYPAL_CLIENT_ID` | Frontend | for checkout | PayPal **Sandbox** client ID (public by design) |

### 2. Install, seed and run

```bash
# API
cd Backend
npm install
SEED_ADMIN_PASSWORD='choose-a-strong-password' npm run seed   # wipes products, users and carts
npm run dev                                                    # http://localhost:9000

# Storefront (second terminal)
cd Frontend
npm install
npm run dev                                                    # http://localhost:5173
```

On Windows PowerShell, set the seed password with `$env:SEED_ADMIN_PASSWORD='...'; npm run seed`.

Sign in with the seeded admin account and open `/admin` for the dashboard.

## API

All endpoints are under `/api` and return JSON. Authenticated calls send `Authorization: Bearer <token>`.

| Area | Endpoints |
| --- | --- |
| Health | `GET /api/health` |
| Users | `POST /users/register`, `POST /users/login`, `GET /users/profile` |
| Products | `GET /products` (filters, search, sort, limit), `GET /products/:id`, `GET /products/similar/:id`, `GET /products/best-seller`, `GET /products/new-arrivals`; admin `POST`, `PUT /:id`, `DELETE /:id` |
| Cart | `GET/POST/PUT/DELETE /cart` (guest or signed in), `POST /cart/merge` |
| Checkout | `POST /checkout`, `PUT /checkout/:id/pay`, `POST /checkout/:id/finalize` |
| Orders | `GET /orders/my-orders`, `GET /orders/:id` |
| Admin | `/admin/users`, `/admin/products`, `/admin/orders`, `POST /upload` |
| Newsletter | `POST /subscribe` |

Request and response details, status codes and access rules: **[docs/API.md](docs/API.md)**.

## Testing and quality

```bash
cd Backend && npm test        # 34 API integration tests, in-memory MongoDB
cd Backend && npm run lint
cd Frontend && npm run lint && npm run build
```

The backend suite starts a throwaway MongoDB per file and exercises the real Express app over HTTP: authentication, operator-injection attempts, admin authorisation, catalogue filters and search, guest and user carts (including the cross-user access cases), server-side checkout pricing, the pay → finalize → order flow, order visibility, rate limiting, CORS and error handling. The first run downloads a MongoDB binary (~100 MB, cached afterwards).

GitHub Actions runs lint, tests, the frontend build and `npm audit` on every push and pull request. Dependabot opens weekly dependency updates.

## Deployment

The repository deploys to Vercel as two projects:

| Project | Root directory | Build | Environment variables |
| --- | --- | --- | --- |
| API | `Backend` | `@vercel/node` via `Backend/vercel.json` (all paths → `server.js`) | `MONGO_URI`, `JWT_SECRET`, `CORS_ORIGINS`, `CLOUDINARY_*` |
| Storefront | `Frontend` | `@vercel/static-build` → `dist`, SPA fallback to `index.html` | `VITE_BACKEND_URL`, `VITE_PAYPAL_CLIENT_ID` |

Store secrets as Vercel environment variables (mark them *Sensitive*). `.env` files are git-ignored. Set `CORS_ORIGINS` to the storefront URL in production. For MongoDB Atlas, allow Vercel's egress (or `0.0.0.0/0` with a strong, least-privilege database user).

After deploying, `GET /api/health` should return `{"status":"ok","database":"connected"}`.

## Security

Implemented:
- bcrypt password hashing. Hashes are never serialised.
- JWT bearer auth. Tokens for deleted accounts are rejected. Lifetime is configurable.
- Role-based admin routes, plus owner checks on carts, checkouts and orders.
- Input validation on auth, cart, checkout, admin and newsletter routes. Malformed ids return `400`. Regex search input is escaped. Non-string credentials are rejected.
- Admin-only image upload, limited to 5 MB image files.
- `helmet` security headers, an optional CORS allow-list, and rate limiting on login and register.
- Secrets only in environment variables, with `.env.example` templates.

Credentials that were committed to this repository's early history have been removed from the tree. They must be treated as compromised and rotated, because they remain in Git history.

## Known limitations

- **Payment is not verified server-side.** The browser reports a successful PayPal capture and the API trusts it. A real store must verify the capture with PayPal's Orders API (or a webhook) before marking a checkout paid.
- **Stock is not reserved or decremented** when an order is placed.
- Tokens live in `localStorage` (readable by any injected script). HttpOnly cookies with CSRF protection would be stronger.
- Rate limiting is in memory, so on serverless it applies per instance rather than globally.
- Admins can edit and delete products in the UI, but creating a product is API-only (`POST /api/products`).
- The frontend has linting but no automated tests yet.

## Roadmap

- Verify PayPal captures server-side, and reserve stock at checkout.
- Product creation form and pagination in the admin dashboard.
- Frontend tests (Vitest + React Testing Library) and an end-to-end checkout test (Playwright).
- Move tokens to HttpOnly cookies, and add refresh tokens.
- Shared rate-limit store (e.g. Redis) and structured request logging.
