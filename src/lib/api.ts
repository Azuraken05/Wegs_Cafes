export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly data?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  token?: string | null
}

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

/**
 * Typed HTTP client stub for the future Cloudflare Workers (Hono + D1) API.
 * Phase 0–9 use in-memory mock repositories; Phase 10 swaps in calls through this client.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers)
  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`)
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  if (!response.ok) {
    let errorData: unknown = undefined
    try {
      errorData = await response.json()
    } catch {
      // Response body was not JSON
    }
    throw new ApiError(`Request failed with status ${response.status}`, response.status, errorData)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}
