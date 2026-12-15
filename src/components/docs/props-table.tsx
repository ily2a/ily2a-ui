export interface PropRow {
  name: string
  type: string
  default: string
  description: string
}

// A table from tab up; below it each row stacks, and the header hides.
export function PropsTable({ rows }: { rows: PropRow[] }) {
  return (
    <div className="overflow-hidden rounded-card border border-glass-border">
      <table className="w-full border-collapse text-left">
        <thead className="bg-glass-bg max-tab:sr-only">
          <tr>
            {["Prop", "Type", "Default", "Description"].map((head) => (
              <th key={head} scope="col" className="px-4 py-3 text-caption font-medium text-muted-foreground">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.name}
              className="border-b border-glass-border last:border-b-0 max-tab:flex max-tab:flex-col max-tab:gap-1 max-tab:py-3"
            >
              <th scope="row" className="px-4 py-3 align-top font-mono text-14 font-normal text-primary max-tab:py-0">
                {row.name}
              </th>
              <td className="px-4 py-3 align-top font-mono text-14 leading-160 text-foreground max-tab:py-0 tab:max-w-60">
                {row.type}
              </td>
              <td className="px-4 py-3 align-top font-mono text-14 leading-160 text-foreground max-tab:py-0">
                <span className="text-muted-foreground tab:hidden">Default: </span>
                {row.default}
              </td>
              <td className="px-4 py-3 align-top text-meta leading-150 font-normal text-muted-foreground max-tab:pt-1 max-tab:pb-0 tab:w-[40%]">
                {row.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
