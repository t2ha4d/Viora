# Viora

A luxury perfume storefront built with **React, TypeScript and Tailwind CSS**. Browse a catalogue of 15 fragrances, filter and search it, open a product page, and manage a persistent cart. The gold and navy identity comes from the original student project this one grew out of.

> **This is a non-commercial demo project, not a real store.**
>
> - **The data is illustrative.** Prices, sizes, ratings, review counts, descriptions, notes and testimonials are made up for the demo.
> - **Login and signup are simulated.** There is no backend and no account database. Any valid input succeeds, the password is discarded and never stored, and only a name and email are kept in `localStorage`.
> - **There is no checkout.** The cart is real; paying is not.
> - Product images and brand names belong to their respective owners and are used here for demonstration only.

|                       Desktop                        |                       Mobile                       |
| :--------------------------------------------------: | :------------------------------------------------: |
| ![Home, desktop](docs/screenshots/home-desktop.webp) | ![Home, mobile](docs/screenshots/home-mobile.webp) |

<details>
<summary>More screenshots</summary>

|                             Desktop                              |                             Mobile                             |
| :--------------------------------------------------------------: | :------------------------------------------------------------: |
| ![Collection, desktop](docs/screenshots/collection-desktop.webp) | ![Collection, mobile](docs/screenshots/collection-mobile.webp) |
|    ![Product, desktop](docs/screenshots/product-desktop.webp)    |    ![Product, mobile](docs/screenshots/product-mobile.webp)    |
|       ![Cart, desktop](docs/screenshots/cart-desktop.webp)       |       ![Cart, mobile](docs/screenshots/cart-mobile.webp)       |
|      ![Login, desktop](docs/screenshots/login-desktop.webp)      |      ![Login, mobile](docs/screenshots/login-mobile.webp)      |

</details>

## Features

- **Collection** with text search (name, brand, concentration, scent family, notes), brand / gender / price filters and six sort orders. Filters live in the URL, so every filtered view can be shared and the back button works.
- **Product pages** with size selector, fragrance pyramid (top, heart, base notes) and related products.
- **Cart** persisted in `localStorage`, synced across tabs, with free-shipping threshold logic. Prices are always read from the catalogue, never from storage.
- **Login and signup** with schema validation, inline errors, show/hide password and form-level error handling.
- **Brands page**, a 404 page, loading skeletons and retryable error states.
- **Mobile first**: tested at 375px and 1440px with no horizontal overflow.

## Stack

| Area    | Choice                                                                 |
| ------- | ---------------------------------------------------------------------- |
| Build   | Vite 8                                                                 |
| UI      | React 19, TypeScript (strict)                                          |
| Styling | Tailwind CSS v4 with design tokens in `src/index.css`                  |
| Routing | React Router 7 (data router, lazy-loaded routes)                       |
| Data    | TanStack Query over an async services layer                            |
| State   | Zustand (`persist` middleware) for cart and auth                       |
| Forms   | React Hook Form + Zod                                                  |
| Quality | ESLint 10 (flat config), Prettier, Vitest + Testing Library, GitHub CI |
| Images  | WebP at multiple widths via `sharp`, `srcset`, lazy loading            |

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
| `npm run images`    | Regenerate optimised WebP images from `assets-src/`                 |

Copy `.env.example` to `.env.local` to configure the site URL used for canonical links, Open Graph tags and the sitemap. `VITE_MOCK_LATENCY_MS` adds artificial delay so you can see the loading skeletons.

## Project structure

```
src/
  components/   ui/ (design system), layout/, home/, product/, collection/, auth/, seo/
  pages/        one file per route, lazy-loaded
  services/     productService, authService: async contracts + local implementations
  hooks/        TanStack Query hooks, URL-synced filters, page metadata
  store/        Zustand stores (cart, auth)
  lib/          pure logic: filtering, cart maths, validation schemas, formatting
  data/         typed demo catalogue, brands, testimonials
  types/        shared domain types
  assets/       generated WebP images (originals live in assets-src/)
scripts/        image optimisation, OG image, sitemap and robots generation
```

## Design decisions

- **Services layer is the API seam.** Pages never touch the data files; they call hooks that call `productService` and `authService`. Both are interfaces with a local implementation. Moving to a real backend means implementing the interface with `fetch` and changing the single `export const xService = ...` line, without editing any page.
- **Filters in the URL.** `parseFilters` / `toSearchParams` turn query params into a typed filter object and back, ignoring invalid values and omitting defaults. The same pure functions are unit tested.
- **Persisted data is untrusted.** The cart store sanitises what it reads back (types, quantity range, duplicates), and prices come from the catalogue at render time, so edited storage can't change what an item costs.
- **Accessibility.** Skip link, focus moved to `<main>` after navigation, labelled form controls with `aria-invalid` / `aria-describedby`, visible focus rings, text contrast measured against the hero imagery.
- **SEO.** Per-page title, description, canonical and Open Graph tags; JSON-LD for the organisation, products and breadcrumbs; generated sitemap and robots. `aggregateRating` is deliberately left out of the product markup because the demo ratings are invented.

## Quality

**Lighthouse** (production build, mobile profile, Chrome, median of 3 runs):

| Page       | Performance (before, after) | Accessibility | Best practices | SEO |
| ---------- | :-------------------------: | :-----------: | :------------: | :-: |
| Home       |           79 → 93           |      100      |      100       | 100 |
| Collection |           86 → 95           |      100      |      100       | 100 |
| Product    |           75 → 97           |      100      |      100       | 100 |

"Before" is the app with the original unoptimised images; "after" uses responsive WebP, a trimmed logo and latin-only fonts (home page: 1029 KB to 325 KB transferred, LCP 3.9 s to 2.6 s). The performance scores were taken on a machine that was not under load; Lighthouse's performance score is sensitive to CPU speed, mostly through Total Blocking Time, so expect numbers to move by several points between machines and runs. The other three categories are not CPU-sensitive.

**Accessibility:** axe-core reports no violations on 10 routes at both 375px and 1440px.

**Tests:** `npm test` runs 52 tests covering catalogue filtering and URL parsing, cart maths and sanitising, the validation schemas, cart store persistence (including tampered and corrupt storage), the services (including the failing-transport path), the login form error alert, and an accessible component. GitHub Actions runs lint, format check, tests and build on every push and pull request.

## Not implemented

Checkout and payments, a real backend, account persistence, order history, and a wishlist. The services layer is built so the backend can be added later without touching the UI.

## History

Viora started as a static HTML/CSS student project. The original files are preserved in git history (commit `7bdea17`), and this version was rebuilt phase by phase: audit, scaffold, design system, data model, pages, services, SEO and accessibility, performance, then tests and documentation.

## Author

**Taha Adnan Bashir Hefny** · [LinkedIn](https://www.linkedin.com/in/taha-adnan-b42308264) · [GitHub](https://github.com/t2ha4d)
