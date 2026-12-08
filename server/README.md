# Viora API

Express + TypeScript + Prisma on PostgreSQL. It serves the catalogue. See the [main README](../README.md) for the architecture.

| Request                | Returns                |
| ---------------------- | ---------------------- |
| `GET /api/health`      | `{ "ok": true }`       |
| `GET /api/brands`      | all brands             |
| `GET /api/products`    | all products and sizes |
| `GET /api/ingredients` | signature ingredients  |

## Run it locally

1. `npm install` in this folder.
2. Copy `.env.example` to `.env` and paste your two connection strings.
3. `npm run db:deploy` creates the tables, `npm run db:seed` fills them.
4. `npm run dev` starts the API on port 3001.
5. In the repository root, put `VITE_API_BASE_URL=/api` in `.env.local`, then `npm run dev`.

The seed copies `../src/data`. Running it again resets those records to the files' values.
