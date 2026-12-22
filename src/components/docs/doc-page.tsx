import type { ReactNode } from "react"
import { CopyPage } from "@/components/docs/copy-page"
import { JsonLd } from "@/components/json-ld"
import { docJsonLd } from "@/lib/json-ld"
import { TableOfContents, type TocItem } from "@/registry/table-of-contents/table-of-contents"

interface DocPageProps {
  /** What it's part of, like "Components". */
  group: string
  title: string
  description: string
  /** Under the description: tags, a preview… */
  intro?: ReactNode
  sections: TocItem[]
  children: ReactNode
}

// Every docs page: header, its sections, and "On this page" from xl.
export function DocPage({ group, title, description, intro, sections, children }: DocPageProps) {
  return (
    <>
      <main id="content" className="flex min-w-0 flex-1 flex-col gap-14">
        <header className="flex flex-col gap-3">
          <p className="text-caption text-muted-foreground">{group} / {title}</p>
          <div className="flex items-center justify-between gap-4">
            <h1 className="heading-page">{title}</h1>
            <CopyPage />
          </div>
          <Lead>{description}</Lead>
          {intro}
        </header>
        {children}
      </main>
      <aside className="sticky top-28 hidden w-50 shrink-0 self-start xl:block">
        <TableOfContents items={sections} offset={120} />
      </aside>
      <JsonLd data={docJsonLd({ title, description })} />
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

/** A numbered step: its number in a ring, a title, then its content. */
export function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-full border border-glass-border bg-glass-bg text-meta text-foreground"
      >
        {n}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-3 pt-1">
        <h3 className="heading-article">{title}</h3>
        {children}
      </div>
    </li>
  )
}

export function Steps({ children }: { children: ReactNode }) {
  return <ol className="flex flex-col gap-8">{children}</ol>
}
