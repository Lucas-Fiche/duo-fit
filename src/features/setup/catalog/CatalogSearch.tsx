import { Search, X } from 'lucide-react'

type Props = {
  value: string
  onChange: (value: string) => void
}

/**
 * Campo de busca do catálogo, com lupa e botão de limpar. Fica grudado no
 * topo da folha enquanto a lista rola. Fonte de 16px para o iPhone não dar zoom.
 */
export function CatalogSearch({ value, onChange }: Props) {
  return (
    // -top-5 = o respiro de cima da folha: assim a busca gruda rente à borda e a
    // lista não aparece numa faixa acima dela.
    <div className="sticky -top-5 z-10 -mx-5 -my-2 bg-surface-container-lowest px-5 py-2">
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-on-surface-variant"
          aria-hidden
        />
        <input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          aria-label="Buscar modalidade"
          placeholder="Buscar modalidade (ex.: corrida)"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-12 w-full rounded-md border-2 border-stroke bg-surface-container-low pr-11 pl-11 text-input text-on-surface outline-none placeholder:text-on-surface-variant/70 focus:border-coral focus:bg-surface-container-lowest"
        />
        {value && (
          <button
            type="button"
            aria-label="Limpar busca"
            onClick={() => onChange('')}
            className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-low"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>
    </div>
  )
}
