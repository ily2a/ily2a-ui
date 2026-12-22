import type { ReactNode } from "react"
import { CopyButton } from "@/registry/copy-button/copy-button"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/registry/item/item"

// Hugeicons calendar-03, file-02 and search-01.
const icon = (...paths: string[]) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    {paths.map((d) => <path key={d} d={d} />)}
  </svg>
)

const ROWS: { name: string; title: string; text: string; icon: ReactNode }[] = [
  {
    name: "calendar",
    title: "Calendar",
    text: "A fill that slides to your day.",
    icon: icon("M16 2V6M8 2V6", "M13 4H11C7.22876 4 5.34315 4 4.17157 5.17157C3 6.34315 3 8.22876 3 12V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V12C21 8.22876 21 6.34315 19.8284 5.17157C18.6569 4 16.7712 4 13 4Z", "M3 10H21"),
  },
  {
    name: "file-upload",
    title: "File upload",
    text: "A ring that fills, then closes into a tick.",
    icon: icon("M8 17H16", "M8 13H12", "M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5M20 10.6569V14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V9.45584C4 6.21082 4 4.58831 4.88607 3.48933C5.06508 3.26731 5.26731 3.06508 5.48933 2.88607C6.58831 2 8.21082 2 11.4558 2C12.1614 2 12.5141 2 12.8372 2.11401C12.9044 2.13772 12.9702 2.165 13.0345 2.19575C13.3436 2.34355 13.593 2.593 14.0919 3.09188L18.8284 7.82843C19.4065 8.40649 19.6955 8.69552 19.8478 9.06306C20 9.4306 20 9.83935 20 10.6569Z"),
  },
  {
    name: "search-bar",
    title: "Search bar",
    text: "Type in it, or open a command menu with it.",
    icon: icon("M17 17L21 21", "M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z"),
  },
]

export function ItemDemo() {
  return (
    <ItemGroup className="w-full max-w-lg">
      {ROWS.map((row) => (
        <Item key={row.name}>
          <ItemMedia variant="icon">{row.icon}</ItemMedia>
          <ItemContent>
            <ItemTitle href={`/docs/components/${row.name}`}>{row.title}</ItemTitle>
            <ItemDescription>{row.text}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <CopyButton iconOnly text={`npx shadcn add @ily2a/${row.name}`} label={`Copy the command that adds the ${row.title}`} />
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  )
}

/** One row, for the docs' card. Its text takes less room before the row wraps, so it stays a row there. */
export function ItemRowDemo() {
  const row = ROWS[1]!
  return (
    <Item variant="outline" className="w-full max-w-72">
      <ItemMedia variant="icon">{row.icon}</ItemMedia>
      <ItemContent className="basis-28">
        <ItemTitle href={`/docs/components/${row.name}`}>{row.title}</ItemTitle>
        <ItemDescription>{row.text}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <CopyButton iconOnly text={`npx shadcn add @ily2a/${row.name}`} label={`Copy the command that adds the ${row.title}`} />
      </ItemActions>
    </Item>
  )
}
