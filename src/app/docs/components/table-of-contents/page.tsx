import type { Metadata } from "next"
import { TableOfContents, type TocItem } from "@/registry/table-of-contents/table-of-contents"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemSection, REGISTRY_CONFIG, Tags } from "@/components/docs/component-page"
import { DocPage, Lead, Section } from "@/components/docs/doc-page"

const DESCRIPTION =
  "The list beside an article: it marks the section you're reading and glides to the one you click. These docs use it too."

export const metadata: Metadata = { title: "Table of contents", description: DESCRIPTION }

const SECTIONS: TocItem[] = [
  { id: "installation", title: "Installation" },
  { id: "table-of-contents", title: "Table of contents" },
]

export default function TableOfContentsPage() {
  return (
    <DocPage
      group="Components"
      title="Table of contents"
      description={DESCRIPTION}
      sections={SECTIONS}
      intro={<Tags tags={["Motion 15", "shadcn registry"]} />}
    >
      <Section id="installation" title="Installation">
        <Lead>Add the @ily2a registry to your components.json once, if you haven&apos;t yet.</Lead>
        <CodeBlock code={REGISTRY_CONFIG} lang="json" label="components.json" />
      </Section>

      <ItemSection
        name="table-of-contents"
        title="Table of contents"
        lead="This one is wired to the page you're on. Click an item, or scroll and watch it follow."
        preview={<TableOfContents items={SECTIONS} label="Contents" offset={120} className="w-50" />}
        previewCode={`<TableOfContents
  label="Contents"
  items={[
    { id: "installation", title: "Installation" },
    { id: "table-of-contents", title: "Table of contents" },
  ]}
/>`}
        install="It lands in components/ily2a/table-of-contents.tsx and installs Motion for you."
        usage={`import { TableOfContents, type TocItem } from "@/components/ily2a/table-of-contents"

const SECTIONS: TocItem[] = [
  { id: "problem", title: "The problem" },
  { id: "research", title: "Research" },
  { id: "interviews", title: "Interviews", level: 3 },
]

<aside className="sticky top-24 self-start">
  <TableOfContents items={SECTIONS} />
</aside>

<h2 id="problem" className="scroll-mt-20">The problem</h2>`}
        usageLabel="app/blog/post.tsx"
        props={[
          { name: "items", type: "TocItem[]", default: "–", description: "{ id, title, level? } in page order. id is the heading's or section's; level 3 indents it. Keep the array outside the component." },
          { name: "label", type: "string", default: '"On this page"', description: "The title over the list." },
          { name: "offset", type: "number", default: "96", description: "Px from the top of the window where a section becomes current. Keep it a little more than your scroll margin." },
        ]}
        a11y={
          <>
            <li>A named nav landmark, with the current item marked aria-current.</li>
            <li>Real #links: they work before the script loads, and open in a new tab with Ctrl or ⌘.</li>
            <li>A click moves focus to the section, so the next Tab carries on from there.</li>
            <li>Scrolling, touching or pressing a key stops the glide. With reduced motion on, it jumps.</li>
          </>
        }
      />
    </DocPage>
  )
}
