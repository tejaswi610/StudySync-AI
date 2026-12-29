import * as Dialog from '@radix-ui/react-dialog'
import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { toApiError } from '@/services/api/errors'

export function ActionError({ error }: { error: unknown }) {
  return error ? <p role="alert" className="text-sm text-destructive">{toApiError(error).message}</p> : null
}

export function ProgressBar({ value, name }: { value: number; name: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between gap-2 text-sm"><span>{name}</span><span>{Math.round(value)}%</span></div>
      <div role="progressbar" aria-label={name} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}
        className="h-2 rounded-full bg-muted">
        <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.min(value, 100)}%` }} />
      </div>
    </div>
  )
}

export function Stat({ name, value }: { name: string; value: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <dt className="text-sm text-muted-foreground">{name}</dt>
      <dd className="text-2xl font-bold">{value}</dd>
    </div>
  )
}

export function Pagination({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (page: number) => void }) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center gap-3">
      <Button variant="outline" disabled={page === 0} onClick={() => onPage(page - 1)}>Previous</Button>
      <span className="text-sm">Page {page + 1} of {totalPages}</span>
      <Button variant="outline" disabled={page + 1 >= totalPages} onClick={() => onPage(page + 1)}>Next</Button>
    </nav>
  )
}

/** A destructive button that asks first. Stays open and shows the reason if the server refuses. */
export function ConfirmButton({ trigger, title, description, onConfirm }: {
  trigger: string; title: string; description: string; onConfirm: () => Promise<unknown>
}) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)

  const confirm = async () => {
    setBusy(true)
    setError(null)
    try {
      await onConfirm()
      setOpen(false)
    } catch (reason) {
      setError(reason)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={(next) => { setOpen(next); setError(null) }}>
      <Dialog.Trigger asChild><Button variant="ghost">{trigger}</Button></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-20 bg-black/40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-30 w-[min(24rem,90vw)] -translate-1/2 space-y-3 rounded-xl border border-border bg-card p-5">
          <Dialog.Title className="text-lg font-bold">{title}</Dialog.Title>
          <Dialog.Description>{description}</Dialog.Description>
          <ActionError error={error} />
          <div className="flex justify-end gap-2">
            <Dialog.Close asChild><Button variant="outline">Cancel</Button></Dialog.Close>
            <Button disabled={busy} onClick={() => void confirm()}>Confirm</Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
