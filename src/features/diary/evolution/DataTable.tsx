type DataTableProps = {
  caption: string
  columns: string[]
  rows: (string | number)[][]
}

/** "Ver em tabela": os mesmos dados do gráfico em texto (acessibilidade). */
export function DataTable({ caption, columns, rows }: DataTableProps) {
  return (
    <details className="text-body-sm text-on-surface-variant">
      <summary className="cursor-pointer text-label-sm text-on-surface-variant select-none">Ver em tabela</summary>
      <table className="mt-2 w-full text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="border-b border-outline-variant py-1.5 font-semibold text-on-surface">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={String(row[0])}>
              {row.map((cell, index) => (
                <td key={index} className="border-b border-outline-variant/60 py-1.5">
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
