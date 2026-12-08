import { API_BASE_URL } from './config'
import { ApiError } from './errors'

const UNREACHABLE = 'We could not reach the store. Please try again.'

/** Calls the API. Every failure becomes an ApiError that is safe to show. */
async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      ...(body === undefined
        ? {}
        : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    })
  } catch {
    throw new ApiError(UNREACHABLE, 503)
  }
  if (response.status === 204) return undefined as T
  let data: unknown
  try {
    data = await response.json()
  } catch {
    // For example an HTML page, when the API address is wrong.
    throw new ApiError(UNREACHABLE, response.ok ? 502 : response.status)
  }
  if (!response.ok) {
    // The API writes its 4xx messages for the visitor ("Wrong email or password.").
    const message = (data as { message?: unknown } | null)?.message
    const forVisitor = response.status < 500 && typeof message === 'string'
    throw new ApiError(forVisitor ? message : UNREACHABLE, response.status)
  }
  return data as T
}

export const getJson = <T>(path: string) => request<T>('GET', path)
export const postJson = <T>(path: string, body?: unknown) => request<T>('POST', path, body)
export const putJson = <T>(path: string, body?: unknown) => request<T>('PUT', path, body)
export const deleteJson = <T>(path: string, body?: unknown) => request<T>('DELETE', path, body)
