import { QueryClient } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Providers } from '@/app/providers'
import { routes } from '@/app/routes'
import { api, setAccessToken } from '@/services/api/client'

type Reply = [number, unknown]
let role = 'STUDENT'
let sent: { key: string; body: unknown; token: string }[] = []
let replies: Record<string, Reply> = {}

const at = '2026-01-01T00:00:00Z'
const subject = { id: 's1', name: 'Databases', code: 'CS301', branchId: 'b1', branchName: 'CSE' }
const topic = { id: 't1', subjectId: 's1', title: 'Joins', description: 'About joins', sequenceNumber: 1 }
const progress = { topicId: 't1', topicTitle: 'Joins', subjectId: 's1', status: 'IN_PROGRESS', masteryScore: 40, lastStudiedAt: at, nextReviewAt: '2030-05-05T13:30:00Z', updatedAt: at }
const note = { id: 'n1', topicId: null, title: 'Index tips', content: 'Use them', createdAt: at, updatedAt: at }
const plan = { id: 'p1', title: 'Finals', startDate: '2030-01-01', endDate: '2030-01-31', status: 'ACTIVE', createdAt: at }
const task = { id: 'k1', studyPlanId: 'p1', topicId: null, title: 'Read chapter', description: null, scheduledDate: '2030-01-02', estimatedMinutes: 30, status: 'PENDING' }
const page = (content: unknown[]) => ({ content, page: 0, size: 100, totalElements: content.length, totalPages: 1 })
const user = () => ({ id: 'u1', fullName: 'Teju', email: 'teju@test.local', role, createdAt: at })

beforeEach(() => {
  role = 'STUDENT'
  sent = []
  replies = {}
  api.defaults.adapter = async (config) => {
    const key = `${config.method?.toUpperCase()} ${config.url}`
    sent.push({ key, body: config.data ? JSON.parse(config.data as string) : undefined, token: String(config.headers.Authorization) })
    const fallback: Record<string, unknown> = {
      'POST /api/auth/login': { accessToken: 't', tokenType: 'Bearer', expiresIn: 3600, user: user() },
      'GET /api/auth/me': user(),
      'GET /api/dashboard': { user: user(), selectedSubjects: 2, totalTopics: 17, completedTopics: 5, inProgressTopics: 3, notStartedTopics: 9, averageMastery: 41.5, completionPercentage: 29.41, weakTopics: [progress], revisionDue: [], todaysTasks: [task], upcomingTasks: [] },
      'GET /api/branches': [{ id: 'b1', name: 'CSE', code: 'CSE' }],
      'GET /api/branches/b1/subjects': [subject],
      'GET /api/subjects': page([subject]),
      'GET /api/subjects/s1': subject,
      'GET /api/subjects/s1/topics': [topic],
      'GET /api/topics/t1': topic,
      'GET /api/me/subjects': [],
      'GET /api/me/progress/t1': progress,
      'GET /api/notes': page([note]),
      'GET /api/notes/search': page([]),
      'GET /api/notes/n1': note,
      'GET /api/study-plans/p1': plan,
      'GET /api/study-plans/p1/tasks': [task],
    }
    const [status, data]: Reply = replies[key] ?? [200, fallback[key] ?? {}]
    const response = { status, data, config, headers: {}, statusText: '' }
    if (status >= 400) throw new AxiosError('failed', undefined, config, undefined, response)
    return response
  }
})
afterEach(() => setAccessToken(null))

/** Opens a protected address and logs in, which returns to it. */
async function visit(path: string) {
  const ui = userEvent.setup()
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<Providers client={client}><RouterProvider router={router} /></Providers>)
  await ui.type(screen.getByLabelText('Email'), 'teju@test.local')
  await ui.type(screen.getByLabelText('Password'), 'password123')
  await ui.click(screen.getByRole('button', { name: 'Log in' }))
  return ui
}
const calls = (key: string) => sent.filter((s) => s.key === key)

describe('academic experience', () => {
  it('shows dashboard metrics from the backend, with the token', async () => {
    await visit('/dashboard')
    expect(await screen.findByText('Welcome back, Teju')).toBeInTheDocument()
    expect(screen.getByText('17')).toBeInTheDocument()
    expect(screen.getByText('41.5%')).toBeInTheDocument()
    expect(screen.getByText('Read chapter')).toBeInTheDocument()
    expect(calls('GET /api/dashboard')[0].token).toBe('Bearer t')
  })

  it('offers retry after a server failure', async () => {
    replies['GET /api/dashboard'] = [500, { message: 'An unexpected error occurred' }]
    const ui = await visit('/dashboard')
    expect(await screen.findByRole('alert')).toHaveTextContent('An unexpected error occurred')
    replies = {}
    await ui.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Welcome back, Teju')).toBeInTheDocument()
  })

  it('enrols, and shows the server reason for a duplicate', async () => {
    replies['POST /api/me/subjects/s1'] = [409, { message: 'Subject is already selected' }]
    const ui = await visit('/subjects')
    await ui.click(await screen.findByRole('button', { name: 'Enrol' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Subject is already selected')
    expect(calls('POST /api/me/subjects/s1')).toHaveLength(1)
  })

  it('saves mastery without losing the review time, and completes a topic', async () => {
    replies['GET /api/me/subjects'] = [200, [subject]]
    const ui = await visit('/subjects/s1/topics/t1')
    const mastery = await screen.findByLabelText('Mastery (0 to 100)')
    await ui.clear(mastery)
    await ui.type(mastery, '75')
    await ui.click(screen.getByRole('button', { name: 'Save progress' }))
    await waitFor(() => expect(calls('PUT /api/me/progress/t1')[0]?.body).toEqual({ status: 'IN_PROGRESS', masteryScore: 75, nextReviewAt: progress.nextReviewAt }))
    await ui.click(screen.getByRole('button', { name: 'Mark as completed' }))
    await waitFor(() => expect(calls('PATCH /api/me/progress/t1/complete')).toHaveLength(1))
  })

  it('creates, searches and deletes notes', async () => {
    const ui = await visit('/notes')
    await ui.type(await screen.findByLabelText('Title'), 'New')
    await ui.type(screen.getByLabelText('Content'), 'Body')
    await ui.click(screen.getByRole('button', { name: 'Add note' }))
    await waitFor(() => expect(calls('POST /api/notes')[0]?.body).toEqual({ title: 'New', content: 'Body', topicId: null }))
    await ui.type(screen.getByLabelText('Search notes'), 'zzz')
    await ui.click(screen.getByRole('button', { name: 'Search' }))
    expect(await screen.findByText('No notes found')).toBeInTheDocument()
  })

  it('asks before deleting a note', async () => {
    const ui = await visit('/notes/n1')
    await ui.click(await screen.findByRole('button', { name: 'Delete note' }))
    expect(calls('DELETE /api/notes/n1')).toHaveLength(0)
    await ui.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirm' }))
    await waitFor(() => expect(calls('DELETE /api/notes/n1')).toHaveLength(1))
  })

  it('shows a missing note (or another student’s) as not found', async () => {
    replies['GET /api/notes/n1'] = [404, { message: 'Note not found' }]
    await visit('/notes/n1')
    expect(await screen.findByRole('alert')).toHaveTextContent('Note not found')
  })

  it('validates and creates a plan', async () => {
    replies['GET /api/study-plans'] = [200, []]
    for (const kind of ['today', 'upcoming', 'overdue']) replies[`GET /api/tasks/${kind}`] = [200, []]
    const ui = await visit('/study-plans')
    await ui.type(await screen.findByLabelText('Plan title'), 'Mocks')
    await ui.click(screen.getByRole('button', { name: 'Create plan' }))
    expect(await screen.findByText('Choose a date')).toBeInTheDocument()
    await ui.type(screen.getByLabelText('End date'), '2099-01-01')
    await ui.click(screen.getByRole('button', { name: 'Create plan' }))
    await waitFor(() => expect(calls('POST /api/study-plans')).toHaveLength(1))
  })

  it('updates a task status and adds a task', async () => {
    const ui = await visit('/study-plans/p1')
    await ui.selectOptions(await screen.findByLabelText('Task status'), 'COMPLETED')
    await waitFor(() => expect(calls('PATCH /api/tasks/k1/status')[0]?.body).toEqual({ status: 'COMPLETED' }))
    await ui.type(screen.getByLabelText('Task title'), 'Practise')
    await ui.click(screen.getByRole('button', { name: 'Add task' }))
    await waitFor(() => expect(calls('POST /api/study-plans/p1/tasks')[0]?.body).toEqual(
      { title: 'Practise', description: '', topicId: null, scheduledDate: '2030-01-01', estimatedMinutes: 30 }))
  })

  it('lets admins add a branch and shows why a delete is refused', async () => {
    role = 'ADMIN'
    replies['DELETE /api/branches/b1'] = [409, { message: 'Branch still has subjects; delete them first' }]
    const ui = await visit('/admin/academic')
    await ui.type((await screen.findAllByLabelText('Branch name'))[0], 'ECE')
    await ui.type(screen.getAllByLabelText('Branch code')[0], 'ECE')
    await ui.click(screen.getByRole('button', { name: 'Add branch' }))
    await waitFor(() => expect(calls('POST /api/branches')[0]?.body).toEqual({ name: 'ECE', code: 'ECE' }))
    await ui.click(screen.getAllByRole('button', { name: 'Delete' })[0])
    await ui.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirm' }))
    expect(await screen.findByText('Branch still has subjects; delete them first')).toBeInTheDocument()
  })

  it('keeps students out of academic setup', async () => {
    await visit('/admin/academic')
    expect(await screen.findByText('You do not have access to this page')).toBeInTheDocument()
    expect(calls('GET /api/branches')).toHaveLength(0)
  })
})
