import type { Metadata } from "next"
import { AlignDemo, DaysDemo, StarDemo } from "@/components/demos/toggle-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Cell, Preview } from "@/components/docs/preview"
import { Toggle } from "@/registry/toggle/toggle"

const DESCRIPTION = "A button that stays on, and rows of them: one at a time, with a thumb that slides to your pick, or several."

export const metadata: Metadata = { title: "Toggle", description: DESCRIPTION }

export default function TogglePage() {
  return (
    <ItemPage
      name="toggle"
      title="Toggle"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For a button that's on or off, like a star or Bold. For a setting use the Switch, and to change what's on the page the Tabs. To join actions that do not stay on, use the Button group."
      preview={<AlignDemo />}
      previewCode={`<ToggleGroup aria-label="Align" defaultValue={["left"]}>
  <Toggle value="left" aria-label="Left"><LeftIcon /></Toggle>
  <Toggle value="center" aria-label="Centre"><CenterIcon /></Toggle>
  <Toggle value="right" aria-label="Right"><RightIcon /></Toggle>
</ToggleGroup>`}
      install="It lands in components/ily2a/toggle.tsx and installs UI SDK for you. Toggle and ToggleGroup are both in it."
      usage={`"use client"

import { useState } from "react"
import { Toggle, ToggleGroup } from "@/components/ily2a/toggle"

export function ViewSwitch() {
  const [view, setView] = useState(["grid"])

  return (
    <ToggleGroup aria-label="View" value={view} onValueChange={setView} deselectable={false}>
      <Toggle value="grid">Grid</Toggle>
      <Toggle value="list">List</Toggle>
    </ToggleGroup>
  )
}`}
      usageLabel="components/view-switch.tsx"
      propsLead="The first three go on Toggle, the next four on ToggleGroup, and size and disabled on either. A group sets the size of its toggles."
      props={[
        { name: "pressed", type: "boolean", default: "–", description: "Controls a toggle on its own, with onPressedChange. defaultPressed only sets how it starts." },
        { name: "value", type: "string", default: "–", description: "Names the toggle in its group's value." },
        { name: "aria-label", type: "string", default: "–", description: "Names it when there's only an icon." },
        { name: "value (group)", type: "string[]", default: "–", description: "The pressed toggles, with onValueChange. Always a list, even for one. defaultValue only sets how it starts." },
        { name: "multiple", type: "boolean", default: "false", description: "Lets several be on at once." },
        { name: "deselectable", type: "boolean", default: "true", description: "Whether pressing the one that's on turns it off. With false, one always stays on." },
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "vertical stacks them, and the thumb slides down." },
        { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "36, 44 or 56px tall." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and stops it." },
      ]}
      a11y={
        <>
          <li>Each one is a button that says whether it&apos;s pressed. Keep the same name on and off.</li>
          <li>Tab reaches the group once, and the arrow keys move inside it. Moving doesn&apos;t press anything.</li>
          <li>Name the group with aria-label.</li>
          <li>With reduced motion on, the thumb jumps instead of sliding and the icons stay still.</li>
        </>
      }
    >
      <Subsection title="On its own" lead="The icon dips under the press and springs back. Fill it while it's on if you like.">
        <Preview
          label="On its own example"
          code={
            <CodeBlock
              code={`<Toggle aria-label="Star" className="group/star">
  <StarIcon className="group-data-pressed/star:fill-current" />
</Toggle>`}
              lang="tsx"
              label="star.tsx"
            />
          }
        >
          <StarDemo />
        </Preview>
      </Subsection>
      <Subsection title="Several at once" lead="With multiple, each one keeps its own fill and there's no thumb.">
        <Preview
          label="Several at once example"
          code={
            <CodeBlock
              code={`<ToggleGroup multiple aria-label="Days I work" defaultValue={["Mon", "Tue", "Thu"]}>
  {DAYS.map((day) => (
    <Toggle key={day} value={day}>{day}</Toggle>
  ))}
</ToggleGroup>`}
              lang="tsx"
              label="days.tsx"
            />
          }
        >
          <DaysDemo />
        </Preview>
      </Subsection>
      <Subsection title="Sizes">
        <Preview
          label="Sizes example"
          className="items-end gap-8"
          code={<CodeBlock code={`<Toggle size="sm">Pin</Toggle>\n<Toggle>Pin</Toggle>\n<Toggle size="lg">Pin</Toggle>`} lang="tsx" label="sizes.tsx" />}
        >
          <Cell label="sm"><Toggle size="sm">Pin</Toggle></Cell>
          <Cell label="default"><Toggle>Pin</Toggle></Cell>
          <Cell label="lg"><Toggle size="lg">Pin</Toggle></Cell>
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
