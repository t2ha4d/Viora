# Viora

A luxury perfume storefront built with **React, TypeScript and Tailwind CSS**. Browse 15 fragrances, filter and search them, take a three-question scent quiz, and manage a persistent cart with a promo code. The gold and navy identity comes from the original student project this one grew out of.

> **This is a non-commercial demo project, not a real store.**
>
> - **The data is illustrative.** Prices, sizes, ratings, review counts, descriptions, notes and testimonials are made up for the demo.
> - **Login and signup are simulated.** There is no backend and no account database. Any valid input succeeds, the password is discarded and never stored, and only a name and email are kept in `localStorage`.
> - **There is no checkout.** The cart is real; paying is not. The promo code `VIORA10` is a demo.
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

## Features

**Store**

- **Collection** with text search (name, brand, concentration, scent family, notes), filters for brand, gender, scent family and price, and several sort orders. Filters live in the URL, so every filtered view can be shared and the back button works.
- **Product pages** with a size selector, image zoom, the fragrance pyramid (top, heart, base notes) and related products.
- **Cart** in a side drawer and on its own page, persisted in `localStorage` and synced across tabs, with a free-shipping threshold and a promo code. Prices and discounts are never read from storage.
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

| Area    | Choice                                                                 |
| ------- | ---------------------------------------------------------------------- |
| Build   | Vite 8                                                                 |
| UI      | React 19, TypeScript (strict)                                          |
| Styling | Tailwind CSS v4 with design tokens in `src/index.css`, Headless UI     |
| Motion  | Motion (scroll-linked) and CSS animations                              |
| Routing | React Router 7 (data router, lazy-loaded routes)                       |
| Data    | TanStack Query over an async services layer                            |
| State   | Zustand (`persist` middleware) for cart and auth                       |
| Forms   | React Hook Form + Zod                                                  |
| Quality | ESLint 10 (flat config), Prettier, Vitest + Testing Library, GitHub CI |
| Images  | AVIF and WebP at multiple widths via `sharp`, `srcset`, lazy loading   |

## Getting started

Requires **Node 22.18 or newer** (the SEO script imports TypeScript data files directly).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Script              | What it does                                                        |
| ------------------- | ------------------------------------------------------------------- |
| `npm run dev`       | Start the dev server                                                |
| `npm run build`     | Generate `sitemap.xml` / `robots.txt`, type-check, build to `dist/` |
| `npm run preview`   | Serve the production build at http://localhost:4173                 |
| `npm run lint`      | ESLint                                                              |
| `npm run format`    | Prettier (`format:check` to verify only)                            |
| `npm test`          | Run the Vitest suite once (`test:watch` for watch mode)             |
| `npm run typecheck` | TypeScript project build, no emit                                   |
| `npm run images`    | Regenerate the optimised images from `assets-src/`                  |

`node scripts/cut-out-viora.mjs` cuts the Viora bottle and its cap out of their backdrop; run it before `npm run images` if those originals change.

Copy `.env.example` to `.env.local` to configure the site URL used for canonical links, Open Graph tags and the sitemap. `VITE_MOCK_LATENCY_MS` adds artificial delay so you can see the loading skeletons.

## Project structure

```
src/
  components/   ui/ (design system), layout/, home/, product/, collection/, cart/, quiz/, auth/, motion/, seo/
  pages/        one file per route, lazy-loaded
  services/     products, auth, promo codes, preferences: async contracts + local implementations
  hooks/        TanStack Query hooks, URL-synced filters, page metadata
  store/        Zustand stores (cart, auth)
  lib/          pure logic: filtering, cart maths, quiz scoring, validation, timing constants
  data/         typed demo catalogue, brands, ingredients, testimonials
  types/        shared domain types
  assets/       generated images (originals live in assets-src/) and brand logos
scripts/        image cut-out and optimisation, OG image, sitemap and robots generation
```

## Design decisions

- **Services layer is the API seam.** Pages never touch the data files; they call hooks that call the services. Each is an interface with a local implementation. Moving to a real backend means implementing the interface with `fetch` and changing the single `export const xService = ...` line, without editing any page.
- **Filters in the URL.** `parseFilters` / `toSearchParams` turn query params into a typed filter object and back, ignoring invalid values and omitting defaults. The same pure functions are unit tested.
- **Persisted data is untrusted.** The cart store sanitises what it reads back (types, quantity range, duplicates), and prices come from the catalogue at render time, so edited storage can't change what an item costs. Only a promo code is stored; the promo service decides what it is worth.
- **Scroll effects stay out of the way.** Nothing intercepts the wheel or touch. Pinned sections use `position: sticky`, and moving parts animate `transform` and `opacity`.
- **Accessibility.** Skip link, focus moved to `<main>` after navigation, labelled form controls with `aria-invalid` / `aria-describedby`, visible focus rings, text contrast measured against the hero imagery.
- **SEO.** Per-page title, description, canonical and Open Graph tags; JSON-LD for the organisation, products and breadcrumbs; generated sitemap and robots. `aggregateRating` is deliberately left out of the product markup because the demo ratings are invented.

## Quality

**Lighthouse** (production build served locally, Chrome, median of 5 runs):

| Page       | Performance, mobile | Performance, desktop | Accessibility | Best practices | SEO |
| ---------- | :-----------------: | :------------------: | :-----------: | :------------: | :-: |
| Home       |         93          |         100          |      100      |      100       | 100 |
| Collection |         95          |         100          |      100      |      100       | 100 |
| Product    |         94          |         100          |      100      |      100       | 100 |

On the mobile profile the home page transfers 387 KB, with Largest Contentful Paint at 2.5 s and no layout shift. Lighthouse's performance score depends on CPU speed, mostly through Total Blocking Time, so expect it to move by several points between machines and runs.

**Accessibility:** axe-core reports no violations on 10 routes at both 375px and 1440px.

**Tests:** `npm test` runs 86 tests covering catalogue filtering and URL parsing, cart maths, discounts and sanitising, quiz scoring, validation, the cart store (including tampered and corrupt storage), the services (including failures), product titles, and the interactive components. GitHub Actions runs lint, format check, tests and build on pushes to `main` and on pull requests.

## Deploying

`vercel.json` sends every path to the app, so inner links open directly. Set `VITE_SITE_URL` to the public address before building; without it the sitemap and `robots.txt` carry a placeholder domain.

## Not implemented

Checkout and payments, a real backend, account persistence, order history, and a wishlist. The services layer is built so the backend can be added later without touching the UI.

## History

Viora started as a static HTML/CSS student project. The original files are preserved in git history (commit `8f483d1`), and this version was rebuilt phase by phase: audit, scaffold, design system, data model, pages, services, SEO and accessibility, performance, then tests and documentation.

## Author

**Taha Adnan Bashir Hefny** · [LinkedIn](https://www.linkedin.com/in/taha-adnan-b42308264) · [GitHub](https://github.com/t2ha4d)
