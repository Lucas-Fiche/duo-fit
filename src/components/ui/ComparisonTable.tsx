import { cn } from '@/lib/cn'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { PartnerColor } from '@/types/domain'

type Props = {
  /** Quem está sendo comparado (pessoas ou casais), cada um na sua cor. */
  columns: { id: string; name: string; color: PartnerColor }[]
  rows: { label: string; valueOf: (id: string) => string }[]
}

/** Números lado a lado: uma linha por estatística, uma coluna por pessoa ou casal. */
export function ComparisonTable({ columns, rows }: Props) {
  return (
    <table className="w-full text-left">
      <thead>
        <tr className="font-display text-label-lg">
          <th scope="col" className="sr-only">
            Estatística
          </th>
          {columns.map((column) => (
            <th
              key={column.id}
              scope="col"
              className={cn('max-w-28 pb-2 pl-2 text-right align-bottom font-extrabold break-words', PARTNER_STYLES[column.color].text)}
            >
              {column.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className="border-t-2 border-stroke">
            <th scope="row" className="py-2.5 text-body-md font-normal text-on-surface-variant">
              {row.label}
            </th>
            {columns.map((column) => (
              <td
                key={column.id}
                className="tabular py-2.5 pl-2 text-right font-display text-title-md font-extrabold whitespace-nowrap text-on-surface"
              >
                {row.valueOf(column.id)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
