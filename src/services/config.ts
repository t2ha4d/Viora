/**
 * Where the data comes from. With VITE_API_BASE_URL set, the catalogue, accounts, cart and orders
 * come from the API (server/); without it they are local demos.
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

const latency = Number(import.meta.env.VITE_MOCK_LATENCY_MS)
export const MOCK_LATENCY_MS = Number.isFinite(latency) && latency > 0 ? latency : 0
