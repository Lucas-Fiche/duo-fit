import { Hammer } from 'lucide-react'
import { Card } from '@/components/ui'
import { PageHeader } from './PageHeader'

/** Placeholder das telas que serão implementadas nas próximas etapas. */
export function ComingSoon({ eyebrow, title }: { eyebrow?: string; title: string }) {
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} />
      <main className="px-4">
        <Card className="flex flex-col items-center gap-2 py-10 text-center">
          <Hammer className="size-8 text-on-surface-variant" aria-hidden />
          <p className="text-title-md font-display">Em construção</p>
          <p className="text-body-sm text-on-surface-variant">Esta tela chega na próxima etapa.</p>
        </Card>
      </main>
    </>
  )
}
