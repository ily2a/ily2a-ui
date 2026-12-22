import type { Metadata } from "next"
import { SingleTooltipDemo, TooltipDemo } from "@/components/demos/tooltip-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A glass hint on hover and keyboard focus. In a group, one tooltip glides from button to button."

export const metadata: Metadata = { title: "Tooltip", description: DESCRIPTION }

export default function TooltipPage() {
  return (
    <ItemPage
      name="tooltip"
      title="Tooltip"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      popup
      lead="Move along the row: it's one tooltip, and it follows you. For anything to press or type in, use the Popover, and for a preview of where a link goes, the Hover card."
      preview={<TooltipDemo />}
      previewCode={`<TooltipGroup type="label">
  <ToggleGroup multiple aria-label="Text style">
    <Tooltip label="Bold" shortcut="mod+b">
      <Toggle value="bold" aria-label="Bold"><BoldIcon /></Toggle>
    </Tooltip>
    <Tooltip label="Italic" shortcut="mod+i">
      <Toggle value="italic" aria-label="Italic"><ItalicIcon /></Toggle>
    </Tooltip>
    <Tooltip label="Underline" shortcut="mod+u">
      <Toggle value="underline" aria-label="Underline"><UnderlineIcon /></Toggle>
    </Tooltip>
  </ToggleGroup>
</TooltipGroup>`}
      install="It lands in components/ily2a/tooltip.tsx and installs UI SDK for you. It goes round any button."
      usage={`import { Button } from "@/components/ily2a/button"
import { Tooltip } from "@/components/ily2a/tooltip"

export function ShareButton() {
  return (
    <Tooltip label="Anyone with the link can look.">
      <Button variant="glass">Share</Button>
    </Tooltip>
  )
}`}
      usageLabel="components/share-button.tsx"
      propsLead="TooltipGroup takes side, align, sideOffset, delay and type for all its tooltips, and theirs stop counting."
      props={[
        { name: "label", type: "ReactNode", default: "required", description: "A few words of plain text." },
        { name: "shortcut", type: "string", default: "–", description: 'Keys shown after the label, like "mod+b": ⌘B on a Mac, Ctrl+B elsewhere. It shows them, and doesn\'t bind them.' },
        { name: "side", type: '"top" | "right" | "bottom" | "left"', default: '"top"', description: "Where it opens. It flips when there's no room." },
        { name: "delay", type: "number", default: "300", description: "Milliseconds of hover before it opens. Straight after another tooltip, there's no wait." },
        { name: "type", type: '"label" | "description"', default: "guessed", description: "Whether it names the button or describes it. An icon with no name gets named, the rest get described." },
        { name: "toggleable", type: "boolean", default: "false", description: "A press opens it too, so it works on touch. For info buttons that do nothing else. Not in a group." },
      ]}
      a11y={
        <>
          <li>The WAI-ARIA tooltip pattern: keyboard focus opens it at once, Escape closes it, and the pointer can move onto it.</li>
          <li>In a group, give each button its own name, with text or an aria-label. Add type=&quot;label&quot; when the tooltips repeat those names, so they aren&apos;t read twice.</li>
          <li>Screen readers hear a pause between the label and its shortcut.</li>
          <li>Touch screens have no hover, so never put anything in it that people need.</li>
          <li>With reduced motion on, it fades and jumps instead of growing and gliding.</li>
        </>
      }
    >
      <Subsection title="On its own" lead="Without a group it opens and closes with its button.">
        <Preview
          label="On its own example"
          code={
            <CodeBlock
              code={`<Tooltip label="Anyone with the link can look." side="right">
  <Button variant="glass">Share</Button>
</Tooltip>`}
              lang="tsx"
              label="share-button.tsx"
            />
          }
        >
          <SingleTooltipDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
