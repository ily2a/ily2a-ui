import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Textarea } from "@/registry/textarea/textarea"

const DESCRIPTION = "The Input's floating label and notched outline, on a box that grows with what's typed."

export const metadata: Metadata = { title: "Textarea", description: DESCRIPTION }

export default function TextareaPage() {
  return (
    <ItemPage
      name="textarea"
      title="Textarea"
      description={DESCRIPTION}
      tags={["UI SDK","Motion 15","shadcn registry"]}
      lead={<>The label rests on the first line and floats into the outline, like the Input&apos;s. The box grows with the text, up to 320px, then scrolls. Drag the corner to set the height yourself, and double-click it to go back. For a name, an email and a message together, use the Contact form.</>}
      preview={
        <Textarea label="Your message" className="w-full max-w-90" />
      }
      previewCode={`<Textarea label="Your message" />`}
      install="It lands in components/ily2a/textarea.tsx and brings the Input along, whose label and outline it shares."
      usage={`import { Textarea } from "@/components/ily2a/textarea"

export default function Page() {
  return <Textarea label="Your message" name="message" required />
}`}
      usageLabel="app/contact/page.tsx"
      propsLead={<>Also takes every UI SDK Textarea prop (value, onValueChange, onSubmit, submitShortcut…) and native textarea prop.</>}
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "The floating label." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the field." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The field shows as invalid while it's set." },
        { name: "rows", type: "number", default: "4", description: "How many lines it shows when it's empty." },
        { name: "autoResize", type: "boolean", default: "true", description: "Grows and shrinks with the text. false keeps its height and scrolls." },
        { name: "resizable", type: "boolean", default: "true", description: "The grip in the corner: drag it, with a mouse or a finger, to set the height. Double-click to go back." },
      ]}
      a11y={
        <>
          <li>A native &lt;textarea&gt; named by its &lt;label&gt;; clicking the label focuses it.</li>
          <li>The description and any error describe the field, and your own error is announced when it appears.</li>
          <li>The grip is for pointers only, and nothing depends on it: the box grows with the text, then scrolls.</li>
          <li>With reduced motion on, the label moves without animating.</li>
        </>
      }
    >
      <Subsection title="With a description and an error" lead="The same props as the Input.">
        <Preview label="With a description and an error example" code={<CodeBlock code={`<Textarea
  label="Why do you want in?"
  description="Two or three lines is plenty."
  error="Tell us a bit more."
  defaultValue="Because."
/>`} lang="tsx" label="apply.tsx" />}>
          <Textarea label="Why do you want in?" description="Two or three lines is plenty." error="Tell us a bit more." defaultValue="Because." className="w-full max-w-90" />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
