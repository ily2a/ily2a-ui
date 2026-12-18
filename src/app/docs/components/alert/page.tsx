import type { Metadata } from "next"
import { AlertDemo, ClosingAlertDemo } from "@/components/demos/alert-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A message that stays on the page, beside what it's about, with a glyph that draws itself on."

export const metadata: Metadata = { title: "Alert", description: DESCRIPTION }

export default function AlertPage() {
  return (
    <ItemPage
      name="alert"
      title="Alert"
      description={DESCRIPTION}
      tags={["shadcn registry"]}
      lead="For something that stays true until it's dealt with. For news that comes and goes use the Toast, for a question the Alert dialog, and for a list with nothing in it the Empty."
      preview={<AlertDemo />}
      previewCode={`<Alert title="Editing is off until Monday">
  We're moving the files. You can still read them.
</Alert>
<Alert type="success" title="Your domain is connected" />
<Alert type="warning" title="Your trial ends in three days">
  Add a card to keep your projects.
</Alert>
<Alert type="error" title="The payment didn't go through">
  Your bank said no. Try another card.
</Alert>`}
      install="It lands in components/ily2a/alert.tsx. No package to install, and it renders on the server."
      usage={`import { Alert } from "@/components/ily2a/alert"

export function PaymentFailed() {
  return (
    <Alert type="error" title="The payment didn't go through">
      Your bank said no. Try another card.
    </Alert>
  )
}`}
      usageLabel="components/payment-failed.tsx"
      propsLead="It also takes everything a div does."
      props={[
        { name: "type", type: '"info" | "success" | "warning" | "error"', default: '"info"', description: "Its glyph and its edge." },
        { name: "title", type: "ReactNode", default: "–", description: "What happened, in a few words." },
        { name: "children", type: "ReactNode", default: "–", description: "The rest of it, under the title." },
        { name: "action", type: "ReactNode", default: "–", description: "A button or a link: beside the text, or under it when there's no room." },
        { name: "onClose", type: "() => void", default: "–", description: "Shows a close button. Take the alert out of the page when it's called." },
        { name: "closeLabel", type: "string", default: '"Close"', description: "The close button's name." },
        { name: "role", type: "string", default: '"status", or "alert" for an error', description: "How screen readers hear it when it appears. An alert interrupts, a status waits." },
      ]}
      a11y={
        <>
          <li>An error that appears is read out at once, and the others when there&apos;s a pause.</li>
          <li>If it&apos;s there when the page loads, nothing just happened: pass role=&quot;note&quot;.</li>
          <li>The glyph is hidden, so say in the title what it is.</li>
          <li>With reduced motion on, the glyph is just there.</li>
        </>
      }
    >
      <Subsection title="With an action" lead="Give it one thing to do. Let people close it only if they can live without it.">
        <Preview
          label="With an action example"
          code={
            <CodeBlock
              code={`<Alert
  type="warning"
  title="Your trial ends in three days"
  action={<Button size="sm">Add a card</Button>}
  onClose={() => setOpen(false)}
>
  Your projects stay for a month after that.
</Alert>`}
              lang="tsx"
              label="trial.tsx"
            />
          }
        >
          <ClosingAlertDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
