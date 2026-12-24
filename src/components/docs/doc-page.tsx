import type { ReactNode } from "react"
import { CopyPage } from "@/components/docs/copy-page"
import { PagerArrows, PagerCards } from "@/components/docs/docs-pager"
import { PlatformSwitch } from "@/components/docs/platform-switch"
import { JsonLd } from "@/components/json-ld"
import { docJsonLd } from "@/lib/json-ld"
import { Step as LibraryStep, Steps as LibrarySteps } from "@/registry/steps/steps"
import { TableOfContents, type TocItem } from "@/registry/table-of-contents/table-of-contents"

interface DocPageProps {
  /** What it's part of, like "Components". */
  group: string
  title: string
  description: string
  /** Under the description: tags, a preview… */
  intro?: ReactNode
  sections: TocItem[]
  /** Its address, when the menu has no page of this title: a SwiftUI page. */
  href?: string
  children: ReactNode
}

// Every docs page: header, its sections, the pages either side, and "On this page" from xl.
export function DocPage({ group, title, description, intro, sections, href, children }: DocPageProps) {
  return (
    <>
      <main id="content" className="flex min-w-0 flex-1 flex-col gap-14">
        <header className="flex flex-col gap-3">
          {/* The arrows sit on this line, not by the title: on a phone the title needs that room. */}
          <div className="flex items-center justify-between gap-4">
            <p className="text-caption text-muted-foreground">{group} / {title}</p>
            <PagerArrows />
          </div>
          <div className="flex items-center justify-between gap-4">
            <h1 className="heading-page">{title}</h1>
            <CopyPage />
          </div>
          <PlatformSwitch />
          <Lead>{description}</Lead>
          {intro}
        </header>
        {children}
        <PagerCards />
      </main>
      <aside className="sticky top-28 hidden w-50 shrink-0 self-start xl:block">
        <TableOfContents items={sections} offset={120} />
      </aside>
      <JsonLd data={docJsonLd({ title, description, href })} />
    </>
  )
}

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-28 flex-col gap-4">
      <h2 id={`${id}-title`} className="heading-2">{title}</h2>
      {children}
    </section>
  )
}

export function Lead({ children }: { children: ReactNode }) {
  return <p className="max-w-lede text-md text-muted-foreground">{children}</p>
}

export function Subsection({ title, lead, children }: { title: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 pt-4">
      <h3 className="heading-article">{title}</h3>
      {lead && <Lead>{lead}</Lead>}
      {children}
    </div>
  )
}

/** A bulleted list; pass its <li> items as children. */
export function Bullets({ children }: { children: ReactNode }) {
  return <ul className="flex list-disc flex-col gap-2 pl-5 text-md text-muted-foreground">{children}</ul>
}

/** Inline code in running text. */
export function Code({ children }: { children: ReactNode }) {
  return <code className="text-inline-code">{children}</code>
}

/** A numbered step, from the Steps item: its number in a ring, a title, then its content. */
// n is for the Markdown copy: the list counts on its own.
export function Step({ title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <LibraryStep title={<span className="heading-article">{title}</span>}>
      {children}
    </LibraryStep>
  )
}

export function Steps({ children }: { children: ReactNode }) {
  return <LibrarySteps>{children}</LibrarySteps>
}
