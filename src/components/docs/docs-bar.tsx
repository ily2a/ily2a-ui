import Link from "next/link"
import { IconButton } from "@/components/docs/icon-button"
import { GithubIcon } from "@/components/docs/icons"
import { DocsSearch } from "@/components/docs/docs-search"
import { MobileNav } from "@/components/docs/mobile-nav"
import { GITHUB_URL } from "@/constants/docs"
import { SITE_NAME } from "@/constants/site"

const link = "text-meta text-muted-foreground transition-colors mouse:hover:text-foreground"

export function DocsBar() {
  return (
    <header className="sticky top-0 z-float border-b border-border bg-surface-glass backdrop-blur-bar">
      <div className="mx-auto flex h-16 max-w-page items-center justify-between px-5 tab:px-8">
        <div className="flex items-center gap-2">
          <Link href="/" className="heading-article text-foreground">{SITE_NAME}</Link>
          <span className="rounded-chip border border-tag-border px-2 py-0.5 text-tag">beta</span>
        </div>
        <div className="flex items-center gap-6">
          <nav aria-label="Site" className="hidden items-center gap-6 desk:flex">
            <Link href="/docs" className={link}>Docs</Link>
            <Link href="/#components" className={link}>Components</Link>
          </nav>
          <div className="flex items-center gap-1">
            <DocsSearch />
            {/* eslint-disable-next-line jsx-a11y/anchor-has-content -- IconButton fills the link with its children */}
            <IconButton aria-label="GitHub" render={<a href={GITHUB_URL} />}>
              <GithubIcon />
            </IconButton>
            <div className="desk:hidden">
              <MobileNav />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
