import type { ReactNode } from "react"
import { AgentPrompt } from "@/components/docs/agent-prompt"
import { CodeBlock } from "@/components/docs/code-block"
import { DocPage, Lead, Section, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { PropsTable, type PropRow } from "@/components/docs/props-table"
import { REGISTRY_URL } from "@/constants/site"

export function Tags({ tags }: { tags: string[] }) {
  return (
    <ul role="list" className="flex flex-wrap gap-1.5 pt-1" aria-label="Built with">
      {tags.map((tag) => (
        <li key={tag} className="rounded-chip border border-tag-border px-3 py-1.25 text-tag">{tag}</li>
      ))}
    </ul>
  )
}

export const REGISTRY_CONFIG = `"registries": {\n  "@ily2a": "${REGISTRY_URL}/{name}.json"\n}`

export const POPUP_CSS = `@import "@ui-sdk/core/layer.css";
@import "tailwindcss";`

export function A11yList({ children }: { children: ReactNode }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 text-md text-muted-foreground marker:text-muted-foreground">{children}</ul>
  )
}

interface ItemSectionProps {
  /** The registry item: the section's id and the install command. */
  name: string
  title: string
  lead: ReactNode
  /** The live preview and the code its Code tab shows. */
  preview: ReactNode
  previewCode: string
  /** The preview's frame, like more height for a list that opens in it. */
  previewClassName?: string
  /** What the item lands as and brings along. */
  install: ReactNode
  /** Popups need UI SDK's layer above Tailwind's. */
  popup?: boolean
  usage: string
  usageLabel: string
  /** Examples and notes, between usage and the API. */
  children?: ReactNode
  props: PropRow[]
  propsLead?: ReactNode
  a11y: ReactNode
}

/** A component that shares a page with its family: everything about it under one heading. */
export function ItemSection({
  name,
  title,
  lead,
  preview,
  previewCode,
  previewClassName,
  install,
  popup,
  usage,
  usageLabel,
  children,
  props,
  propsLead,
  a11y,
}: ItemSectionProps) {
  return (
    <Section id={name} title={title}>
      <Lead>{lead}</Lead>
      <Preview
        label={`${title} preview`}
        className={previewClassName}
        code={<CodeBlock code={previewCode} lang="tsx" label="example.tsx" />}
        agents={<AgentPrompt name={name} usage={usage} />}
      >
        {preview}
      </Preview>
      <Subsection title="Installation" lead={install}>
        <CodeBlock code={`npx shadcn add @ily2a/${name}`} lang="bash" label="Terminal" />
        {popup && (
          <>
            <Lead>
              It opens over the page, so UI SDK&apos;s layer has to come before Tailwind&apos;s. shadcn adds the line to
              your global CSS below Tailwind&apos;s import: move it to the top.
            </Lead>
            <CodeBlock code={POPUP_CSS} lang="css" label="globals.css" />
          </>
        )}
      </Subsection>
      <Subsection title="Usage">
        <CodeBlock code={usage} lang="tsx" label={usageLabel} />
      </Subsection>
      {children}
      <Subsection title="API reference" lead={propsLead}>
        <PropsTable rows={props} />
      </Subsection>
      <Subsection title="Accessibility">
        <A11yList>{a11y}</A11yList>
      </Subsection>
    </Section>
  )
}

interface ItemPageProps extends ItemSectionProps {
  description: string
  tags?: string[]
}

/** A page for one registry item: the registry setup, then everything about the item. */
export function ItemPage({ description, tags = ["UI SDK", "Motion 15", "shadcn registry"], ...item }: ItemPageProps) {
  return (
    <DocPage
      group="Components"
      title={item.title}
      description={description}
      sections={[
        { id: "installation", title: "Installation" },
        { id: item.name, title: item.title },
      ]}
      intro={<Tags tags={tags} />}
    >
      <Section id="installation" title="Installation">
        <Lead>Add the @ily2a registry to your components.json once, if you haven&apos;t yet.</Lead>
        <CodeBlock code={REGISTRY_CONFIG} lang="json" label="components.json" />
      </Section>
      <ItemSection {...item} />
    </DocPage>
  )
}
