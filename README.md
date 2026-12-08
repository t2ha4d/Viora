# Viora

A full-stack luxury perfume storefront: a **React and TypeScript** front end, an **Express** REST API and a **PostgreSQL** database through **Prisma**. Browse 15 fragrances, filter and search them, take a three-question scent quiz, keep a cart with your account and place demo orders. The gold and navy identity comes from the original student project this one grew out of.

**Live demo: [vioraperfumy.vercel.app](https://vioraperfumy.vercel.app)**

> **This is a non-commercial demo project, not a real store.**
>
> - **The data is illustrative.** Prices, sizes, ratings, review counts, descriptions, notes and testimonials are made up for the demo.
> - **Accounts are real, but this is still a demo: do not use a real password.** Passwords are stored only as argon2 hashes, there is no email verification or password reset, and you can delete your account at any time. (Run without a backend, login is simulated.)
> - **Orders are simulated.** There is no payment step and no card field; nothing is charged or shipped. The promo code `VIORA10` is a demo.
> - Product images, brand names and logos belong to their respective owners and are used here for demonstration only ([logo sources](src/assets/brands/SOURCES.md)). The Viora bottle is a fictional product; its pictures are AI-generated renders.

|                       Desktop                        |                       Mobile                       |
| :--------------------------------------------------: | :------------------------------------------------: |
| ![Home, desktop](docs/screenshots/home-desktop.webp) | ![Home, mobile](docs/screenshots/home-mobile.webp) |

<details>
<summary>More screenshots</summary>

|                                   Desktop                                    |                                   Mobile                                   |
| :--------------------------------------------------------------------------: | :------------------------------------------------------------------------: |
|       ![New arrivals, desktop](docs/screenshots/arrivals-desktop.webp)       |       ![New arrivals, mobile](docs/screenshots/arrivals-mobile.webp)       |
| ![Signature ingredients, desktop](docs/screenshots/ingredients-desktop.webp) | ![Signature ingredients, mobile](docs/screenshots/ingredients-mobile.webp) |
|         ![The Houses, desktop](docs/screenshots/houses-desktop.webp)         |         ![The Houses, mobile](docs/screenshots/houses-mobile.webp)         |
|          ![Scent quiz, desktop](docs/screenshots/quiz-desktop.webp)          |          ![Scent quiz, mobile](docs/screenshots/quiz-mobile.webp)          |
|       ![Collection, desktop](docs/screenshots/collection-desktop.webp)       |       ![Collection, mobile](docs/screenshots/collection-mobile.webp)       |
|           ![Brands, desktop](docs/screenshots/brands-desktop.webp)           |           ![Brands, mobile](docs/screenshots/brands-mobile.webp)           |
|          ![Product, desktop](docs/screenshots/product-desktop.webp)          |          ![Product, mobile](docs/screenshots/product-mobile.webp)          |
|             ![Cart, desktop](docs/screenshots/cart-desktop.webp)             |             ![Cart, mobile](docs/screenshots/cart-mobile.webp)             |
|            ![Login, desktop](docs/screenshots/login-desktop.webp)            |            ![Login, mobile](docs/screenshots/login-mobile.webp)            |

</details>

## Architecture

```mermaid
flowchart LR
  B[Browser<br/>React app] -->|/api/*| V[Vercel: storefront<br/>static files + rewrite]
  V --> A[Vercel: API<br/>Express, Frankfurt]
  A -->|Prisma| D[(Neon PostgreSQL<br/>Frankfurt)]
```

- **Two Vercel projects, one repository.** The storefront is built from the root and the API from `server/`.
- **One origin for the browser.** The storefront forwards `/api/*` to the API, so there is no CORS setup.
- **What comes from the database:** brands, products with their sizes and prices, signature ingredients, accounts and sessions, saved carts, promo codes and orders. Product photos ship with the front end. A visitor's cart and the preferences form stay in the browser.

| Endpoint                | Returns                                 |
| ----------------------- | --------------------------------------- |
| `GET /api/health`       | `{ "ok": true }`                        |
| `GET /api/brands`       | all brands                              |
| `GET /api/products`     | all products and sizes                  |
| `GET /api/ingredients`  | signature ingredients                   |
| `POST /api/auth/signup` | creates an account and a session        |
| `POST /api/auth/login`  | starts a session                        |
| `POST /api/auth/logout` | ends it                                 |
| `GET /api/auth/me`      | the logged-in user, or `null`           |
| `DELETE /api/auth/me`   | deletes the account (password required) |
| `POST /api/quote`       | prices, discount and shipping for items |
| `GET /api/cart`         | the saved cart (login required)         |
| `PUT /api/cart`         | replaces it                             |
| `POST /api/cart/merge`  | adds a visitor's cart to it             |
| `POST /api/orders`      | turns the saved cart into a demo order  |
| `GET /api/orders`       | your latest orders                      |

## Features

**Store**

- **Collection** with text search (name, brand, concentration, scent family, notes), filters for brand, gender, scent family and price, and several sort orders. Filters live in the URL, so every filtered view can be shared and the back button works.
- **Product pages** with a size selector, image zoom, the fragrance pyramid (top, heart, base notes) and related products.
- **Cart** in a side drawer and on its own page, with a free-shipping threshold and a promo code. A visitor's cart lives in `localStorage` and syncs across tabs; after login it is merged into the account's cart.
- **Demo orders** with no payment step, listed on the account page.
- **Find my scent**, a three-question quiz that suggests three perfumes and says why.
- **Login and signup** with schema validation, inline errors and show/hide password.
- **Brands page**, a 404 page, loading skeletons and retryable error states.

**Home page**

- A hero where the Viora bottle sprays with its cap raised, closes, then travels down the page into the scent families. The headline types itself in on the first visit.
- New arrivals on a scroll-driven runway, a pinned walk through five signature ingredients, and a slow ribbon of brand logos that pauses on hover and keyboard focus.

**Throughout**

- Phones get their own layouts: swipeable rows and static grids instead of pinned scenes.
- With `prefers-reduced-motion`, pinned and looping animations are replaced by still layouts.

## Stack

**Front end**

| Area    | Choice                                                               |
| ------- | -------------------------------------------------------------------- |
| Build   | Vite 8                                                               |
| UI      | React 19, TypeScript (strict)                                        |
| Styling | Tailwind CSS v4 with design tokens in `src/index.css`, Headless UI   |
| Motion  | Motion (scroll-linked) and CSS animations                            |
| Routing | React Router 7 (data router, lazy-loaded routes)                     |
| Data    | TanStack Query over an async services layer                          |
| State   | Zustand (`persist` middleware) for cart and auth                     |
| Forms   | React Hook Form + Zod                                                |
| Images  | AVIF and WebP at multiple widths via `sharp`, `srcset`, lazy loading |

**Back end and tooling**

| Area     | Choice                                                                           |
| -------- | -------------------------------------------------------------------------------- |
| API      | Node.js, Express 5, TypeScript, Zod, argon2, Helmet                              |
| Database | PostgreSQL with Prisma 7 (migrations and seed script)                            |
| Hosting  | Vercel (storefront and API), Neon (database)                                     |
| Quality  | ESLint 10 (flat config), Prettier, Vitest, Testing Library, Supertest, GitHub CI |

## Running locally

Requires **Node 22.18 or newer**.

### Front end only

No database needed: without `VITE_API_BASE_URL` the shop uses its bundled demo catalogue.

```bash
npm install
npm run dev        # http://localhost:5173
```

### Full stack

You need a PostgreSQL database of your own: a local one, or a free [Neon](https://neon.com) project.

1. Install and configure the API.

   ```bash
   cd server
   npm install
   cp .env.example .env
   ```

2. Fill in `server/.env`, which git ignores:

   | Variable       | Value                                                        |
   | -------------- | ------------------------------------------------------------ |
   | `DATABASE_URL` | connection used by the running API (pooled, on Neon)         |
   | `DIRECT_URL`   | direct connection used by migrations (same value when local) |

3. Create the tables, fill them and start the API on port 3001.

   ```bash
   npm run db:deploy
   npm run db:seed
   npm run dev
   ```

4. In a second terminal, in the repository root, create `.env.local` containing `VITE_API_BASE_URL=/api`, then run `npm install` and `npm run dev`. The dev server forwards `/api` to port 3001.

### Scripts

| Script (root)       | What it does                                                        |
| ------------------- | ------------------------------------------------------------------- |
| `npm run dev`       | Start the dev server                                                |
| `npm run build`     | Generate `sitemap.xml` / `robots.txt`, type-check, build to `dist/` |
| `npm run preview`   | Serve the production build at http://localhost:4173                 |
| `npm run lint`      | ESLint, including `server/`                                         |
| `npm run format`    | Prettier (`format:check` to verify only)                            |
| `npm test`          | Run the front-end tests once (`test:watch` for watch mode)          |
| `npm run typecheck` | TypeScript project build, no emit                                   |
| `npm run images`    | Regenerate the optimised images from `assets-src/`                  |

| Script (`server/`)   | What it does                             |
| -------------------- | ---------------------------------------- |
| `npm run dev`        | Start the API and reload on changes      |
| `npm test`           | Run the API tests (no database needed)   |
| `npm run typecheck`  | Type-check the API                       |
| `npm run db:migrate` | Create a migration after a schema change |
| `npm run db:deploy`  | Apply existing migrations                |
| `npm run db:seed`    | Copy `src/data` into the database        |

`node scripts/cut-out-viora.mjs` cuts the Viora bottle and its cap out of their backdrop; run it before `npm run images` if those originals change.

In `.env.local`, `VITE_SITE_URL` sets the address used for canonical links, Open Graph tags and the sitemap. `VITE_MOCK_LATENCY_MS` delays the local services so you can see the loading skeletons.

## Project structure

```
src/            front end
  components/   ui/ (design system), layout/, home/, product/, collection/, cart/, quiz/, auth/, motion/, seo/
  pages/        one file per route, lazy-loaded
  services/     products, auth, promo codes, cart and orders, preferences: async contracts and their implementations
  hooks/        TanStack Query hooks, URL-synced filters, page metadata
  store/        Zustand stores (cart, auth) and cart syncing
  lib/          pure logic: filtering, cart maths, quiz scoring, validation, timing constants
  data/         typed demo catalogue, brands, ingredients, testimonials (also seeds the database)
  types/        shared domain types
  assets/       generated images (originals live in assets-src/) and brand logos
server/         REST API, with its own package.json
  prisma/       schema, migrations, seed
  src/          Express app, routes, pricing, database access
  tests/        API tests
scripts/        image cut-out and optimisation, OG image, sitemap and robots generation
```

## Design decisions

- **Sessions, not tokens in `localStorage`.** The cookie is `HttpOnly`, `Secure` and `SameSite=Lax`, and the database keeps only its SHA-256 hash, so logging out or deleting the account really ends access.
- **Guessing is slowed down.** Five wrong passwords block that email from that address for 15 minutes. Counters live in the database because serverless instances share no memory.
- **Changes must come from the shop.** Requests that modify data are refused unless their `Origin` is listed in `APP_ORIGINS`.
- **Services layer is the API seam.** Pages never touch the data; they call hooks that call the services. Moving the catalogue to the API changed the service behind that contract, not the pages. The bundled catalogue remains for running without a backend.
- **Money is stored as whole cents.** `price_cents` is an integer; the API converts to dollars on the way out.
- **Errors stay on the server.** The API logs the details and answers with a generic message.
- **Cached at the edge.** Catalogue responses are kept by Vercel's CDN for five minutes (and served stale while refreshing), which spares the free database. The cost is that an edit takes a few minutes to appear.
- **Filtering stays in the browser.** With 15 products one request is enough; a large catalogue would need filtering and pagination in the API.
- **Filters in the URL.** `parseFilters` / `toSearchParams` turn query params into a typed filter object and back, ignoring invalid values and omitting defaults. The same pure functions are unit tested.
- **The server does the money.** The browser sends only product, size, quantity and promo code. Totals, discount and shipping are worked out from the database, so edited storage or a forged request can't change what an order costs.
- **One cart, one order.** Changing a cart or ordering it locks the account's row, so a double click cannot create two orders.
- **Orders keep their own copy** of names and prices, so history does not change with the catalogue.
- **Persisted data is untrusted.** The cart store sanitises what it reads back (types, quantity range, duplicates).
- **Scroll effects stay out of the way.** Nothing intercepts the wheel or touch. Pinned sections use `position: sticky`, and moving parts animate `transform` and `opacity`.
- **Accessibility.** Skip link, focus moved to `<main>` after navigation, labelled form controls with `aria-invalid` / `aria-describedby`, visible focus rings, text contrast measured against the hero imagery.
- **SEO.** Per-page title, description, canonical and Open Graph tags; JSON-LD for the organisation, products and breadcrumbs; generated sitemap and robots. `aggregateRating` is deliberately left out of the product markup because the demo ratings are invented.

## Quality

**Lighthouse** (front end with its bundled catalogue, measured before the API was added; production build served locally, Chrome, median of 5 runs):

| Page       | Performance, mobile | Performance, desktop | Accessibility | Best practices | SEO |
| ---------- | :-----------------: | :------------------: | :-----------: | :------------: | :-: |
| Home       |         93          |         100          |      100      |      100       | 100 |
| Collection |         95          |         100          |      100      |      100       | 100 |
| Product    |         94          |         100          |      100      |      100       | 100 |

On the mobile profile the home page transfers 387 KB, with Largest Contentful Paint at 2.5 s and no layout shift. Lighthouse's performance score depends on CPU speed, mostly through Total Blocking Time, so expect it to move by several points between machines and runs.

**Accessibility:** axe-core reports no violations on 10 routes at both 375px and 1440px.

**Tests:** the front end has 103 tests covering catalogue filtering and URL parsing, cart maths, discounts and sanitising, quiz scoring, validation, the cart store (including tampered and corrupt storage), the services (including failures and the API source), cart syncing, product titles, and the interactive components. The API has 25 tests covering the catalogue, sign up and log in, sessions, rate limiting, request origins, account deletion, pricing, carts, orders and error handling. GitHub Actions checks both on pushes to `main` and on pull requests.

## Deploying

| Vercel project | Root directory | Environment variables                     |
| -------------- | -------------- | ----------------------------------------- |
| Storefront     | repository     | `VITE_API_BASE_URL=/api`, `VITE_SITE_URL` |
| API            | `server`       | `DATABASE_URL`, `APP_ORIGINS`             |

The root `vercel.json` forwards `/api/*` by host name: the public address reaches the live API, and every other address (previews) reaches a staging API with its own database branch. Change both if you deploy your own. The same file sends every other path to the app, so inner links open directly. Without `VITE_SITE_URL` the sitemap and `robots.txt` carry a placeholder domain. Migrations are applied from a developer machine with `npm run db:deploy`.

## Not implemented

Email verification, password reset, real payments, delivery addresses and a wishlist. Payment is simulated on purpose.

## History

Viora started as a static HTML/CSS student project. The original files are preserved in git history (commit `8f483d1`), and this version was rebuilt phase by phase: audit, scaffold, design system, data model, pages, services, SEO and accessibility, performance, tests and documentation, and then the API and database.

## Author

**Taha Adnan Bashir Hefny** · [LinkedIn](https://www.linkedin.com/in/taha-adnan-b42308264) · [GitHub](https://github.com/t2ha4d)
