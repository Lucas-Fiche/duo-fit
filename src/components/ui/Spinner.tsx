import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/cn'

// O tamanho fica numa prop (e não no className) porque o cn() não resolve
// conflitos: um "size-4" passado de fora perderia para o "size-5" da base.
const SIZES = { md: 'size-5', lg: 'size-8' } as const

export function Spinner({ size = 'md', className }: { size?: keyof typeof SIZES; className?: string }) {
  return <LoaderCircle aria-hidden className={cn(SIZES[size], 'animate-spin', className)} />
}
