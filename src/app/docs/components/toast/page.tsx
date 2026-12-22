import type { Metadata } from "next"
import { ToastDemo } from "@/components/demos/toast-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"

const DESCRIPTION = "A short message that comes and goes: saved, sent, failed. It draws the copy button's tick."

export const metadata: Metadata = { title: "Toast", description: DESCRIPTION }

export default function ToastPage() {
  return (
    <ItemPage
      name="toast"
      title="Toast"
      description={DESCRIPTION}
      popup
      lead="Press a few. They stack, open up under the pointer, and swipe away. For a message that stays until it's dealt with, use the Alert."
      preview={<ToastDemo />}
      previewCode={`<Button onClick={() => { toast.success("Changes saved") }}>Save</Button>`}
      install="It lands in components/ily2a/toast.tsx and installs Motion and UI SDK for you."
      usage={`import { Toaster } from "@/components/ily2a/toast"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  )
}`}
      usageLabel="app/layout.tsx"
      propsLead="These go on Toaster. It takes UI SDK's other Toast Region props too."
      props={[
        { name: "side", type: '"bottom" | "top"', default: '"bottom"', description: "The edge of the window they come from." },
        { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "Where along that edge." },
        { name: "maxVisible", type: "number", default: "3", description: "How many show at once. The rest wait their turn." },
        { name: "closeLabel", type: "string", default: '"Close"', description: "The close button's name for screen readers." },
      ]}
      a11y={
        <>
          <li>Each message is announced: an error right away, the others at the next pause.</li>
          <li>The timer stops while the pointer or focus is on them. F6 jumps to them and back.</li>
          <li>Escape or a swipe dismisses one. Never put the only way to do something in a toast.</li>
          <li>With reduced motion on, they fade, with no drawing and no ring.</li>
        </>
      }
    >
      <Subsection title="From anywhere" lead="Call toast() in a click, after a fetch, or outside React. The plain one has no icon.">
        <CodeBlock
          code={`import { toast } from "@/components/ily2a/toast"

toast("Project deleted")
toast.success("Changes saved")
toast.error("Couldn't save", { description: "You're offline." })`}
          lang="tsx"
          label="save.ts"
        />
      </Subsection>
      <Subsection title="Follow a promise" lead="It spins until the promise settles, then turns into the tick or the error.">
        <CodeBlock
          code={`toast.promise(sendMessage(form), {
  loading: "Sending your message…",
  success: "Message sent",
  error: "It didn't send",
})`}
          lang="tsx"
          label="contact.tsx"
        />
      </Subsection>
      <Subsection title="An action" lead="One button, like Undo. Pressing it closes the toast.">
        <CodeBlock
          code={`toast("Project deleted", {
  action: { label: "Undo", onAction: () => restore(project) },
})`}
          lang="tsx"
          label="delete.tsx"
        />
      </Subsection>
    </ItemPage>
  )
}
