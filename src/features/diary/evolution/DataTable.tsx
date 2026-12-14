type DataTableProps = {
  caption: string
  columns: string[]
  rows: (string | number)[][]
}

/** "Ver em tabela": os mesmos dados do gráfico em texto (acessibilidade). */
export function DataTable({ caption, columns, rows }: DataTableProps) {
  return (
    <details className="text-body-sm text-on-surface-variant">
      <summary className="cursor-pointer font-display text-label-lg font-extrabold text-on-surface-variant select-none">Ver em tabela</summary>
      <table className="mt-2 w-full text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="border-b-2 border-stroke py-1.5 font-display font-extrabold text-on-surface">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={String(row[0])}>
              {row.map((cell, index) => (
                <td key={index} className="tabular border-b border-stroke py-1.5">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}
