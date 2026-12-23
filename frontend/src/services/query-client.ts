import { QueryClient } from '@tanstack/react-query'
import { toApiError } from './api/errors'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Client errors (4xx) will not fix themselves, so only retry other failures once.
      retry: (count, error) => {
        const { status } = toApiError(error)
        return count < 1 && (status === null || status >= 500)
      },
    },
  },
})
