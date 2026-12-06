import { MOCK_LATENCY_MS } from './config'

/** Resolves with `value` after the optional artificial latency, like a network response would. */
export function respond<T>(value: T, ms = MOCK_LATENCY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}
