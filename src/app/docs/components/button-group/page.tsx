import type { Metadata } from "next"
import { ButtonGroupDemo } from "@/components/demos/button-group-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "Joins a few buttons into one control, with a line between clusters of them."

export const metadata: Metadata = { title: "Button group", description: DESCRIPTION }

export default function ButtonGroupPage() {
  return (
    <ItemPage
      name="button-group"
      title="Button group"
      description={DESCRIPTION}
      tags={["shadcn registry"]}
      lead="For actions that sit together, like copy and archive. Each press does its own thing and does not stay on. For a choice that stays on, use the Toggle, and for an editor's many controls behind one tab stop, the Toolbar."
      preview={<ButtonGroupDemo />}
      previewCode={`<ButtonGroup aria-label="Invoice">
  <Button variant="surface">Copy</Button>
  <Button variant="surface">Archive</Button>
  <ButtonGroupSeparator />
  <Button variant="surface">Delete</Button>
</ButtonGroup>`}
      install="It lands in components/ily2a/button-group.tsx. No package to install. The buttons come from the Button."
      usage={`"use client"

import { Button } from "@/components/ily2a/button"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ily2a/button-group"

export function InvoiceActions() {
  return (
    <ButtonGroup aria-label="Invoice">
      <Button variant="surface" onClick={() => copy()}>Copy</Button>
      <Button variant="surface" onClick={() => archive()}>Archive</Button>
      <ButtonGroupSeparator />
      <Button variant="surface" onClick={() => remove()}>Delete</Button>
    </ButtonGroup>
  )
}`}
      usageLabel="components/invoice-actions.tsx"
      propsLead="Name the group. orientation stacks it. Between buttons with an edge of their own, the separator looks like any place two of them meet. Between buttons without one, like primary ones, it draws the line."
      props={[
        { name: "aria-label", type: "string", default: "–", description: "Names the group for screen readers." },
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "A row, or a stack." },
        { name: "className", type: "string", default: "–", description: "On the group, or on the separator." },
      ]}
      a11y={
        <>
          <li>A group with a name. Each button keeps its own name and its own place in the tab order.</li>
          <li>The line between clusters is hidden.</li>
          <li>Nothing stays pressed. A choice that stays on is a Toggle.</li>
        </>
      }
    />
  )
}
