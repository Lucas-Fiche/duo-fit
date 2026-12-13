import type { ReactNode } from 'react'
import { Card } from '@/components/ui'

/** Card numerado do Setup ("1. Básico", "2. Recompensas"...). */
export function SetupSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="flex flex-col gap-4">
      <h2 className="font-display text-title-md">{title}</h2>
      {children}
    </Card>
  )
}
