import { QueryClient } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Providers } from '@/app/providers'
import { routes } from '@/app/routes'
import { api, setAccessToken } from '@/services/api/client'

const user = { id: '1', fullName: 'Teju', email: 'teju@test.local', role: 'STUDENT', createdAt: '2026-01-01T00:00:00Z' }
let calls: string[] = []
let overrides: Record<string, [number, unknown]> = {}

// A fake backend behind the real Axios instance, so the interceptors run too.
beforeEach(() => {
  calls = []
  overrides = {}
  api.defaults.adapter = async (config) => {
    const key = `${config.method?.toUpperCase()} ${config.url}`
    calls.push(`${key} ${config.headers.Authorization ?? ''}`.trim())
    const session = { accessToken: 't1', tokenType: 'Bearer', expiresIn: 3600, user }
    const body = config.data ? (JSON.parse(config.data as string) as object) : {}
    const defaults: Record<string, [number, unknown]> = {
      'POST /api/auth/login': [200, session],
      'POST /api/auth/register': [201, session],
      'GET /api/auth/me': [200, user],
      'GET /api/users/me': [200, user],
      'PATCH /api/users/me': [200, { ...user, ...body }],
      'GET /api/health': [200, { status: 'UP', application: 'StudySync AI Backend' }],
    }
    const [status, data] = overrides[key] ?? defaults[key]
    const response = { status, data, config, headers: {}, statusText: '' }
    if (status >= 400) throw new AxiosError('failed', undefined, config, undefined, response)
    return response
  }
})
afterEach(() => {
  setAccessToken(null)
  vi.useRealTimers()
})

function open(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<Providers client={client}><RouterProvider router={router} /></Providers>)
  return userEvent.setup()
}

async function logIn(ui: ReturnType<typeof userEvent.setup>) {
  await ui.type(screen.getByLabelText('Email'), 'teju@test.local')
  await ui.type(screen.getByLabelText('Password'), 'password123')
  await ui.click(screen.getByRole('button', { name: 'Log in' }))
}

describe('authentication', () => {
  it('redirects a protected route to login, then returns there with the token', async () => {
    const ui = open('/profile')
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument()
    await logIn(ui)
    expect(await screen.findByDisplayValue('teju@test.local')).toBeInTheDocument()
    expect(calls).toContain('GET /api/users/me Bearer t1')
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('registers and signs in', async () => {
    const ui = open('/register')
    await ui.type(screen.getByLabelText('Full name'), 'Teju')
    await ui.type(screen.getByLabelText('Email'), 'teju@test.local')
    await ui.type(screen.getByLabelText(/^Password/), 'password123')
    await ui.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Account created. You are signed in.')).toBeInTheDocument()
  })

  it('validates before sending and shows a duplicate email on its field', async () => {
    overrides['POST /api/auth/register'] = [409, { message: 'Email is already registered' }]
    const ui = open('/register')
    await ui.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Enter your full name')).toBeInTheDocument()
    expect(calls).toEqual([])
    await ui.type(screen.getByLabelText('Full name'), 'Teju')
    await ui.type(screen.getByLabelText('Email'), 'teju@test.local')
    await ui.type(screen.getByLabelText(/^Password/), 'password123')
    await ui.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Email is already registered')).toBeInTheDocument()
  })

  it('reports invalid credentials', async () => {
    overrides['POST /api/auth/login'] = [401, { message: 'x' }]
    await logIn(open('/login'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.')
  })

  it('logs out and clears access', async () => {
    const ui = open('/login')
    await logIn(ui)
    await ui.click(await screen.findByRole('button', { name: 'Log out' }))
    expect(await screen.findByText('You are logged out.')).toBeInTheDocument()
    await api.get('/api/health')
    expect(calls.at(-1)).toBe('GET /api/health')
  })

  it('ends the session when the server rejects the token', async () => {
    overrides['GET /api/users/me'] = [401, {}]
    const ui = open('/profile')
    await logIn(ui)
    expect(await screen.findByText('Your session expired. Log in again.')).toBeInTheDocument()
  })

  it('ends the session when the token lifetime passes', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const ui = open('/login')
    await logIn(ui)
    await screen.findByRole('button', { name: 'Log out' })
    await act(() => vi.advanceTimersByTimeAsync(3_600_000))
    expect(screen.getByText('Your session expired. Log in again.')).toBeInTheDocument()
  })

  it('hides admin navigation from students and blocks the address', async () => {
    const ui = open('/admin/academic')
    await logIn(ui)
    expect(await screen.findByText('You do not have access to this page')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Academic setup' })).not.toBeInTheDocument()
  })

  it('shows admin navigation to admins', async () => {
    const admin = { ...user, role: 'ADMIN' }
    overrides['POST /api/auth/login'] = [200, { accessToken: 't2', tokenType: 'Bearer', expiresIn: 3600, user: admin }]
    overrides['GET /api/auth/me'] = [200, admin]
    await logIn(open('/login'))
    expect(await screen.findByRole('link', { name: 'Academic setup' })).toBeInTheDocument()
  })

  it('saves a profile change and updates the header', async () => {
    const ui = open('/profile')
    await logIn(ui)
    const name = await screen.findByLabelText('Full name')
    await ui.clear(name)
    await ui.type(name, 'Tejaswi')
    await ui.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Changes saved.')).toBeInTheDocument()
    expect(await screen.findByText('Tejaswi')).toBeInTheDocument()
  })
})
