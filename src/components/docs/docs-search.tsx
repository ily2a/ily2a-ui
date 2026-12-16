"use client"

import Link from "next/link"
import { useState } from "react"
import { IconButton } from "@/components/docs/icon-button"
import { SearchIcon } from "@/components/docs/icons"
import { DOCS_NAV, DOCS_PARTS, GITHUB_URL } from "@/constants/docs"
import {
  CommandMenu,
  CommandMenuContent,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuKeys,
  CommandMenuTrigger,
} from "@/registry/command-menu/command-menu"

export function DocsSearch() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <CommandMenu open={open} onOpenChange={setOpen}>
        <CommandMenuTrigger className="hidden h-9 w-56 cursor-pointer items-center gap-2.5 rounded-control border border-glass-border bg-glass-bg px-3 text-meta text-muted-foreground transition-colors mouse:hover:border-border-hover mouse:hover:text-foreground desk:flex">
          <SearchIcon width={16} height={16} />
          Search the docs
          <CommandMenuKeys className="ml-auto" />
        </CommandMenuTrigger>
        <CommandMenuContent label="Search the docs" placeholder="A component, or a page…" empty="Nothing by that name. Yet.">
          {DOCS_NAV.map((group) => (
            <CommandMenuGroup key={group.title} label={group.title}>
              {group.items.map((item) => (
                <CommandMenuItem key={item.href} value={item.href} keywords={item.keywords} render={<Link href={item.href} />}>
                  {item.title}
                </CommandMenuItem>
              ))}
            </CommandMenuGroup>
          ))}
          <CommandMenuGroup label="On those pages">
            {DOCS_PARTS.map((part) => (
              <CommandMenuItem key={part.href} value={part.href} hint={part.page} render={<Link href={part.href} />}>
                {part.title}
              </CommandMenuItem>
            ))}
          </CommandMenuGroup>
          <CommandMenuGroup label="Elsewhere">
            {/* eslint-disable-next-line jsx-a11y/anchor-has-content -- CommandMenuItem fills the link with its children */}
            <CommandMenuItem value="github" keywords={["source", "code", "repo"]} render={<a href={GITHUB_URL} />}>GitHub</CommandMenuItem>
          </CommandMenuGroup>
        </CommandMenuContent>
      </CommandMenu>
      <IconButton aria-label="Search the docs" aria-haspopup="dialog" className="desk:hidden" onClick={() => setOpen(true)}>
        <SearchIcon />
      </IconButton>
    </>
  )
}
