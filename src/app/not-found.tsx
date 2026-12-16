import type { Metadata } from "next"
import Link from "next/link"
import { BlackHoleBackground } from "@/registry/black-hole-background/black-hole-background"
import { Button } from "@/registry/button/button"
import { DocsBar } from "@/components/docs/docs-bar"

export const metadata: Metadata = { title: "Page not found", description: "There's no page at this address." }

export default function NotFound() {
  return (
    <>
      <DocsBar />
      <main id="content">
        <section className="relative isolate flex min-h-[calc(100svh-4.0625rem)] overflow-hidden">
          <BlackHoleBackground />
          <div className="relative mx-auto flex w-full max-w-page flex-col items-start px-5 pt-20 pb-16 tab:items-center tab:justify-center-safe tab:px-8 tab:py-16">
            <div data-hero-text="" className="flex w-full max-w-170 flex-col">
              <h1 className="heading-page text-foreground">This page fell in</h1>
              <p className="text-hero-lead mt-5.5 max-w-120 text-foreground md:mt-5.25 lg:mt-5">
                There&apos;s nothing at this address. Every component is in the docs.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button render={<Link href="/docs#components" />}>See the components</Button>
                <Button variant="glass" render={<Link href="/" />}>Back to home</Button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
