import { defineConfig } from 'vitest/config'

// Its own config, so Vitest does not pick up the storefront's from the parent folder.
export default defineConfig({ test: { environment: 'node', include: ['tests/**/*.test.ts'] } })
