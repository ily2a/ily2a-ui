"use client"

import Link from "next/link"
import { useState } from "react"
import { COMPONENT_GROUPS, DOCS_PARTS } from "@/constants/docs"
import {
  CommandMenu,
  CommandMenuContent,
  CommandMenuItem,
  CommandMenuKeys,
  CommandMenuTrigger,
} from "@/registry/command-menu/command-menu"
import { SearchBar, SearchBarButton } from "@/registry/search-bar/search-bar"

const PAGES = [...COMPONENT_GROUPS.flatMap((group) => group.items), ...DOCS_PARTS].map(({ title, href }) => ({ title, href }))
const SHOWN = 4

/** Searches the library itself. */
export function SearchDemo() {
  const [query, setQuery] = useState("")
  const wanted = query.trim().toLowerCase()
  const found = wanted ? PAGES.filter(({ title }) => title.toLowerCase().includes(wanted)) : []
  const more = found.length - SHOWN
  return (
    <search className="flex w-full max-w-120 flex-col gap-3">
      <SearchBar label="Search the components" placeholder="Try “button”" value={query} onValueChange={(value) => setQuery(value)} />
      <div className="flex min-h-6 flex-wrap gap-x-4 gap-y-1 text-meta text-muted-foreground">
        <p role="status" className={found.length ? "sr-only" : undefined}>
          {!wanted ? "It looks through this library." : found.length ? `${found.length} found` : "Nothing by that name. Yet."}
        </p>
        {found.slice(0, SHOWN).map(({ title, href }) => (
          <Link key={href} href={href} className="text-foreground underline underline-offset-4 mouse:hover:text-primary">{title}</Link>
        ))}
        {more > 0 && <span aria-hidden="true">+{more}</span>}
      </div>
    </search>
  )
}

export function SearchMenuDemo() {
  return (
    <CommandMenu>
      <CommandMenuTrigger shortcut="mod+j" render={<SearchBarButton className="max-w-90" />}>
        Find anything
        <CommandMenuKeys />
      </CommandMenuTrigger>
      <CommandMenuContent label="Find anything" placeholder="A component…">
        {PAGES.map(({ title, href }) => (
          <CommandMenuItem key={href} value={href} render={<Link href={href} />}>{title}</CommandMenuItem>
        ))}
      </CommandMenuContent>
    </CommandMenu>
  )
}
