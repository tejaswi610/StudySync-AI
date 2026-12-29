import { useId, type ComponentProps } from 'react'

const control = 'w-full rounded-md border border-border bg-card px-3 aria-invalid:border-destructive'

export function SelectField({ label, error, children, ...props }: ComponentProps<'select'> & { label: string; error?: string }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      <select id={id} aria-invalid={Boolean(error)} className={`${control} h-10`} {...props}>{children}</select>
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  )
}

export function TextArea({ label, error, ...props }: ComponentProps<'textarea'> & { label: string; error?: string }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      <textarea id={id} rows={4} aria-invalid={Boolean(error)} className={`${control} py-2`} {...props} />
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  )
}
