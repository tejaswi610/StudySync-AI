import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { describe, expect, it, vi } from 'vitest'
import { routes } from '@/app/routes'

vi.mock('@/features/auth/AuthContext', async (original) => ({
  ...(await original()),
  useAuth: () => ({ user: { fullName: 'Teju', role: 'STUDENT' }, notice: null, logout: () => {} }),
}))
vi.mock('@/features/overview/api', () => ({
  getHealth: () => Promise.resolve({ status: 'UP', application: 'StudySync AI Backend' }),
}))

function open(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<QueryClientProvider client={new QueryClient()}><RouterProvider router={router} /></QueryClientProvider>)
}

describe('layout and routing', () => {
  it('shows the server status on the overview', async () => {
    open('/')
    expect(await screen.findByText(/reports UP/)).toBeInTheDocument()
  })

  it('handles unknown addresses', () => {
    open('/nope')
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })

  it('navigates from the drawer and closes it', async () => {
    const user = userEvent.setup()
    open('/')
    await user.click(screen.getByRole('button', { name: 'Open navigation' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'Notes' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Notes' })).toBeInTheDocument()
  })
})
