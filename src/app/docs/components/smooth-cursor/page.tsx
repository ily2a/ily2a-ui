import type { Metadata } from "next"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"
import { CursorDemo } from "@/components/demos/cursor-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemSection, REGISTRY_CONFIG, Tags } from "@/components/docs/component-page"
import { DocPage, Lead, Section, Subsection } from "@/components/docs/doc-page"

const DESCRIPTION =
  "A small glass square on a spring in place of the arrow. Over the elements you name, it opens into a label."

export const metadata: Metadata = { title: "Smooth cursor", description: DESCRIPTION }

const SECTIONS: TocItem[] = [
  { id: "installation", title: "Installation" },
  { id: "smooth-cursor", title: "Smooth cursor" },
]

export default function SmoothCursorPage() {
  return (
    <DocPage
      group="Components"
      title="Smooth cursor"
      description={DESCRIPTION}
      sections={SECTIONS}
      intro={<Tags tags={["Motion 15", "shadcn registry"]} />}
    >
      <Section id="installation" title="Installation">
        <Lead>Add the @ily2a registry to your components.json once, if you haven&apos;t yet.</Lead>
        <CodeBlock code={REGISTRY_CONFIG} lang="json" label="components.json" />
      </Section>

      <ItemSection
        name="smooth-cursor"
        title="Smooth cursor"
        lead="Turn it on here to try it on the whole page."
        preview={<CursorDemo />}
        previewCode={`<SmoothCursor />

<a href="/work/one" data-cursor-label="View project">…</a>`}
        install="It lands in components/ily2a/smooth-cursor.tsx and installs Motion for you."
        usage={`import { SmoothCursor } from "@/components/ily2a/smooth-cursor"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <SmoothCursor />
      </body>
    </html>
  )
}`}
        usageLabel="app/layout.tsx"
        propsLead="It has no props. Elements talk to it through one attribute."
        props={[
          { name: "data-cursor-label", type: "string", default: "–", description: "On any element: the label the cursor opens into over it." },
        ]}
        a11y={
          <>
            <li>Only with a mouse or trackpad, and never with reduced motion on. Everyone else keeps their own cursor.</li>
            <li>Text fields keep the text cursor, and the native one comes back over an element with keyboard focus.</li>
            <li>The label is hidden from screen readers, so never put anything there that the element doesn&apos;t say itself.</li>
            <li>It drops any cursor size or colour the visitor set for themselves, so keep it for sites where the show is the point, like a portfolio.</li>
          </>
        }
      >
        <Subsection
          title="Over dialogs and iframes"
          lead="Dialogs and popovers open above everything on the page, this cursor included, and an iframe keeps the mouse to itself. Over both, the native cursor takes over."
        />
      </ItemSection>
    </DocPage>
  )
}
