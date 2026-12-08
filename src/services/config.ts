/**
 * Where the data comes from. With VITE_API_BASE_URL set, the catalogue comes from the API
 * (server/); the other services are still local demos.
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

const latency = Number(import.meta.env.VITE_MOCK_LATENCY_MS)
export const MOCK_LATENCY_MS = Number.isFinite(latency) && latency > 0 ? latency : 0
