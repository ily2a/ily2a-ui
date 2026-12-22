import type { Metadata } from "next"
import { PopoverDemo, SettingsPopoverDemo } from "@/components/demos/popover-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A panel that grows out of its button and holds anything: a form, a few settings, a note."

export const metadata: Metadata = { title: "Popover", description: DESCRIPTION }

export default function PopoverPage() {
  return (
    <ItemPage
      name="popover"
      title="Popover"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      popup
      lead="For something small that shouldn't take over the page. For a list of actions use the Dropdown menu, for a bigger job the Dialog, and for a preview of where a link goes the Hover card."
      preview={<PopoverDemo />}
      previewCode={`<Popover>
  <PopoverTrigger render={<Button variant="glass" />}>Invite</PopoverTrigger>
  <PopoverContent>
    <PopoverTitle>Invite somebody</PopoverTitle>
    <PopoverDescription>They get a link by email.</PopoverDescription>
    <Input label="Email" type="email" />
    <PopoverClose render={<Button />}>Send it</PopoverClose>
  </PopoverContent>
</Popover>`}
      install="It lands in components/ily2a/popover.tsx and installs UI SDK for you. The trigger takes any button."
      usage={`import { Button } from "@/components/ily2a/button"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ily2a/popover"

export function WhatsNew() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="glass" />}>What's new</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Threads</PopoverTitle>
        <PopoverDescription>You can now answer a comment under the comment.</PopoverDescription>
      </PopoverContent>
    </Popover>
  )
}`}
      usageLabel="components/whats-new.tsx"
      propsLead="The first three go on Popover, the rest on PopoverContent. Every part takes the props of the UI SDK Popover part it's built on."
      props={[
        { name: "open", type: "boolean", default: "–", description: "Controls it, with onOpenChange. Leave both out and it looks after itself." },
        { name: "modal", type: 'boolean | "trap-focus"', default: "false", description: "Keeps focus inside and the page behind out of reach while it's open." },
        { name: "dismissible", type: "boolean", default: "true", description: "Whether Escape or a press outside can close it. Turn it off while it holds unsaved work." },
        { name: "side", type: '"top" | "right" | "bottom" | "left"', default: '"bottom"', description: "Where it opens. It flips when there's no room." },
        { name: "align", type: '"start" | "center" | "end"', default: '"center"', description: "How it lines up with its button." },
        { name: "className", type: "string", default: "–", description: "Its width, like w-96. It's 18rem without it." },
      ]}
      a11y={
        <>
          <li>Focus moves in when it opens and goes back to the button when it closes. Escape closes it, and so does leaving it.</li>
          <li>PopoverTitle names it and PopoverDescription describes it. Without a title, put an aria-label on PopoverContent.</li>
          <li>It never gets taller than the room it has. What doesn&apos;t fit scrolls.</li>
          <li>With reduced motion on, it fades instead of growing.</li>
        </>
      }
    >
      <Subsection title="Beside its button" lead="side and align place it, and className sets its width.">
        <Preview
          label="Beside its button example"
          code={
            <CodeBlock
              code={`<PopoverContent side="right" align="start" aria-label="Notify me about" className="w-56">
  <Switch label="Replies" defaultChecked />
  <Switch label="Releases" />
</PopoverContent>`}
              lang="tsx"
              label="notify-me.tsx"
            />
          }
        >
          <SettingsPopoverDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
