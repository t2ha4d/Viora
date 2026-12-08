import { API_BASE_URL } from './config'
import { ApiError } from './errors'

const UNREACHABLE = 'We could not reach the store. Please try again.'

/** GETs JSON from the API. Every failure becomes an ApiError that is safe to show. */
export async function getJson<T>(path: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`)
  } catch {
    throw new ApiError(UNREACHABLE, 503)
  }
  if (!response.ok) throw new ApiError(UNREACHABLE, response.status)
  try {
    return (await response.json()) as T
  } catch {
    // For example an HTML page, when the API address is wrong.
    throw new ApiError(UNREACHABLE, 502)
  }
}
