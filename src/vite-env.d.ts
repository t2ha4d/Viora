/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public origin of the deployed site (canonical URLs, Open Graph, sitemap). */
  readonly VITE_SITE_URL?: string
  /** Base URL of the future REST API, e.g. https://api.viora.example.com/v1. Unused while services are local. */
  readonly VITE_API_BASE_URL?: string
  /** Optional artificial delay (ms) for the local services, to preview loading states. */
  readonly VITE_MOCK_LATENCY_MS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
