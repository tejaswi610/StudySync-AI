import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { useTheme } from '@/components/layout/theme'

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  useTheme() // Applies the saved theme outside the app layout.
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-8">
      <div className="w-full max-w-sm">
        <p className="mb-4 text-xl font-bold"><span className="bg-marker px-1">StudySync AI</span></p>
        <Card className="p-6">
          <h1 className="mb-4 text-2xl font-bold">{title}</h1>
          {children}
        </Card>
      </div>
    </main>
  )
}
