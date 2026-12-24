"use client"

import Link from "next/link"
import { useState } from "react"
import { IconButton } from "@/components/docs/icon-button"
import { SearchIcon } from "@/components/docs/icons"
import { usePlatform } from "@/components/docs/use-platform"
import { DOCS_NAV, DOCS_PARTS, GITHUB_URL } from "@/constants/docs"
import { platformHref, SWIFT_ONLY, swiftHref } from "@/constants/swift"
import {
  CommandMenu,
  CommandMenuContent,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuKeys,
  CommandMenuTrigger,
} from "@/registry/command-menu/command-menu"
import { SearchBarButton } from "@/registry/search-bar/search-bar"

export function DocsSearch() {
  const [open, setOpen] = useState(false)
  const [platform] = usePlatform()
  return (
    <>
      <CommandMenu open={open} onOpenChange={setOpen}>
        <CommandMenuTrigger render={<SearchBarButton size="sm" className="hidden w-56 desk:flex" />}>
          Search the docs
          <CommandMenuKeys />
        </CommandMenuTrigger>
        <CommandMenuContent label="Search the docs" placeholder="A component, or a page…" empty="Nothing by that name. Yet.">
          {DOCS_NAV.map((group) => (
            <CommandMenuGroup key={group.title} label={group.title}>
              {group.items.map((item) => {
                // It finds every page, whatever the menu shows. With SwiftUI on, a component opens there when it can.
                const href = platformHref(item.href, platform)
                return (
                  <CommandMenuItem key={item.href} value={item.href} keywords={item.keywords} hint={href === item.href ? undefined : "SwiftUI"} render={<Link href={href} />}>
                    {item.title}
                  </CommandMenuItem>
                )
              })}
              {SWIFT_ONLY[group.title]?.map((item) => (
                <CommandMenuItem key={item.href} value={item.href} keywords={item.keywords} hint="SwiftUI" render={<Link href={swiftHref(item.href)} />}>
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
