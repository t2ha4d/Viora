import 'dotenv/config'
import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Migrations need the direct connection. `prisma generate` needs none, so it may be unset.
  datasource: { url: process.env.DIRECT_URL ?? '' },
})
