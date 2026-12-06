/**
 * Where the data comes from. Services read from local files today; when a backend exists,
 * set VITE_API_BASE_URL and swap the implementation behind each service interface.
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

const latency = Number(import.meta.env.VITE_MOCK_LATENCY_MS)
export const MOCK_LATENCY_MS = Number.isFinite(latency) && latency > 0 ? latency : 0
