# Turtle storefront

React 19 single-page app for the Turtle store. See the [root README](../README.md) for the full project overview.

```bash
cp .env.example .env     # set VITE_BACKEND_URL and VITE_PAYPAL_CLIENT_ID
npm install
npm run dev              # http://localhost:5173
npm run lint
npm run build            # outputs dist/
```

| Folder | Contents |
| --- | --- |
| `src/pages` | Route-level pages: home, collections, auth, profile, orders, admin home |
| `src/components` | `Products`, `Cart` (cart, checkout, PayPal), `Layout`, `Common`, `Admin` |
| `src/redux` | Store plus one slice per domain: auth, products, cart, checkout, orders, admin |

State that must survive a reload (user, token, guest id, cart) is mirrored to `localStorage`. API calls go through Redux async thunks with Axios. Signed-in calls send `Authorization: Bearer <token>`.
