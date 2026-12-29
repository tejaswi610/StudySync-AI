import { useMutation, useQueryClient } from '@tanstack/react-query'

/** A mutation that refreshes the named query groups after it succeeds. */
export function useAction<V = void, R = unknown>(
  action: (values: V) => Promise<R>, invalidates: readonly string[], onSuccess?: (result: R) => void,
) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: action,
    onSuccess: async (result) => {
      // Run first, so a page can leave before a deleted item is refetched.
      onSuccess?.(result)
      await Promise.all(invalidates.map((key) => client.invalidateQueries({ queryKey: [key] })))
    },
  })
}
