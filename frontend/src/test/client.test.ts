import { AxiosError, type AxiosAdapter } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { api, setAccessToken, setSessionExpiredHandler } from '@/services/api/client'
import { toApiError } from '@/services/api/errors'

const reply = (status: number, data: unknown): AxiosAdapter => async (config) => {
  const response = { status, data, config, headers: {}, statusText: '' }
  if (status >= 400) throw new AxiosError('failed', undefined, config, undefined, response)
  return response
}

afterEach(() => setAccessToken(null))

describe('api client', () => {
  it('sends the bearer token only when signed in', async () => {
    const seen: unknown[] = []
    const adapter: AxiosAdapter = (config) => {
      seen.push(config.headers.Authorization)
      return reply(200, {})(config)
    }
    await api.get('/a', { adapter })
    setAccessToken('abc')
    await api.get('/a', { adapter })
    expect(seen).toEqual([undefined, 'Bearer abc'])
  })

  it('ends the session on 401 with a token, but not on a failed login', async () => {
    const expired = vi.fn()
    setSessionExpiredHandler(expired)
    await expect(api.post('/api/auth/login', {}, { adapter: reply(401, {}) })).rejects.toThrow()
    expect(expired).not.toHaveBeenCalled()
    setAccessToken('abc')
    await expect(api.get('/a', { adapter: reply(403, {}) })).rejects.toThrow()
    expect(expired).not.toHaveBeenCalled()
    await expect(api.get('/a', { adapter: reply(401, {}) })).rejects.toThrow()
    expect(expired).toHaveBeenCalledOnce()
  })

  it('maps the backend error body', async () => {
    const body = { message: 'Validation failed', validationErrors: { title: 'must not be blank' } }
    const error = await api.get('/a', { adapter: reply(400, body) }).catch((e: unknown) => e)
    expect(toApiError(error)).toEqual({ status: 400, message: 'Validation failed', fieldErrors: body.validationErrors })
  })
})
