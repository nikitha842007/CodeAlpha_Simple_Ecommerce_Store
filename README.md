# Fieldstone — Simple E-commerce Store

An internship-project e-commerce site: product catalog, product detail pages,
shopping cart, order processing, and user registration/login — built with
**Express.js** (Node.js) on the backend and **plain HTML/CSS/JavaScript** on
the frontend, backed by a **SQLite** database.

## Tech stack

| Layer     | Choice                                             |
|-----------|-----------------------------------------------------|
| Frontend  | HTML5, CSS3, vanilla JavaScript (no framework)      |
| Backend   | Express.js (Node.js)                                |
| Database  | SQLite (via `better-sqlite3`) — a single file, no DB server to install |
| Auth      | Sessions (`express-session`) + hashed passwords (`bcryptjs`) |

## Project structure

```
ecommerce-app/
├── server.js              # App entry point
├── db/
│   ├── init.js             # Creates tables (users, products, cart_items, orders, order_items)
│   ├── seed.js              # Inserts sample products
│   └── store.db             # SQLite database file (created automatically)
├── middleware/
│   └── auth.js              # requireLogin guard for protected routes
├── routes/
│   ├── auth.js               # /api/auth  — register, login, logout, me
│   ├── products.js           # /api/products — list, categories, detail
│   ├── cart.js                # /api/cart — view, add, update, remove
│   └── orders.js              # /api/orders — checkout, order history, order detail
└── public/                  # Static frontend
    ├── index.html             # Home page — product listing + search/filter
    ├── product.html            # Product detail page
    ├── cart.html                # Shopping cart
    ├── checkout.html             # Shipping address + place order
    ├── login.html                 # Login
    ├── register.html               # Sign up
    ├── orders.html                  # Order history
    ├── css/style.css                 # All styling
    └── js/app.js                      # Shared frontend helpers (API calls, header, toast)
```

## How it works

- **Products** are public — anyone can browse `index.html` and `product.html`
  without logging in.
- **Cart and orders** require login. If a signed-out visitor tries to add to
  cart, they're redirected to `/login.html`.
- The **cart is stored in the database**, tied to the logged-in user's ID —
  not just the browser session — so it's a real persistent cart.
- **Checkout** (`POST /api/orders`) runs as a single database transaction: it
  creates the order, copies each cart line into `order_items`, decrements
  product stock, and empties the cart. If anything fails, nothing is saved
  (no half-finished orders).
- Passwords are **hashed with bcrypt** — never stored in plain text.

## Setup

1. Make sure you have **Node.js 18+** installed.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Seed the database with sample products (only needs to be done once):
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open your browser at **http://localhost:3000**

The SQLite database file is created automatically at `db/store.db` the first
time you run the app. Delete that file any time to reset all data (then run
`npm run seed` again).

## API reference

| Method | Route                     | Auth required | Description                          |
|--------|----------------------------|:---:|----------------------------------------------|
| GET    | `/api/products`             |    | List products (`?search=`, `?category=`)      |
| GET    | `/api/products/categories`   |    | List distinct categories                       |
| GET    | `/api/products/:id`           |    | Single product detail                          |
| POST   | `/api/auth/register`           |    | Create account, logs in automatically           |
| POST   | `/api/auth/login`                |    | Log in                                            |
| POST   | `/api/auth/logout`                |    | Log out                                            |
| GET    | `/api/auth/me`                     |    | Currently logged-in user (or null)                  |
| GET    | `/api/cart`                          | ✅ | Current user's cart + total                            |
| POST   | `/api/cart`                            | ✅ | Add item `{ productId, quantity }`                       |
| PUT    | `/api/cart/:cartItemId`                  | ✅ | Update quantity `{ quantity }`                             |
| DELETE | `/api/cart/:cartItemId`                    | ✅ | Remove item                                                   |
| POST   | `/api/orders`                                | ✅ | Place order `{ shippingAddress }` from current cart             |
| GET    | `/api/orders`                                  | ✅ | Order history for current user                                    |
| GET    | `/api/orders/:id`                                | ✅ | Single order + line items                                          |

## Notes for extending this project

- Swap `express-session`'s default in-memory store for a persistent one
  (e.g. `connect-sqlite3`) before deploying, since the in-memory store
  forgets everyone on restart.
- Add an **admin role** and admin-only routes to create/edit/delete products
  from the UI instead of the seed script.
- Add pagination to `GET /api/products` once the catalog grows.
- Add product image uploads instead of external placeholder image URLs.
