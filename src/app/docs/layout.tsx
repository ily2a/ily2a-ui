import type { ReactNode } from "react"
import { BackToTop } from "@/registry/back-to-top/back-to-top"
import { DocsBar } from "@/components/docs/docs-bar"
import { SideNav } from "@/components/docs/side-nav"

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-dialog focus:rounded-control focus:bg-card focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <DocsBar />
      <div className="mx-auto flex w-full max-w-page gap-14 px-5 pt-8 pb-20 tab:px-8 tab:pt-10 xl:px-20 xl:pt-12">
        <aside className="sticky top-16 hidden max-h-[calc(100svh-4rem)] w-50 shrink-0 self-start overflow-y-auto overscroll-contain pb-8 desk:-mt-10 desk:block desk:pt-10 xl:-mt-12 xl:pt-12">
          <SideNav />
        </aside>
        {children}
      </div>
      <BackToTop />
    </>
  )
}
