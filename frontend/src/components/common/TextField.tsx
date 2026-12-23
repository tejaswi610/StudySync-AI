import { useId, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type Props = ComponentProps<'input'> & { label: string; error?: string }

export function TextField({ label, error, className, ...props }: Props) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      <input id={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
        className={cn('h-10 w-full rounded-md border border-border bg-card px-3 read-only:bg-muted aria-invalid:border-destructive', className)}
        {...props} />
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  )
}
