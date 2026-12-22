import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Switch } from "@/registry/switch/switch"

const DESCRIPTION = "For a setting that's on or off. The thumb stretches while it's held, and shows a tick once it's on."

export const metadata: Metadata = { title: "Switch", description: DESCRIPTION }

export default function SwitchPage() {
  return (
    <ItemPage
      name="switch"
      title="Switch"
      description={DESCRIPTION}
      lead={<>Hold it and the thumb stretches. Let go and it slides over, then draws its tick.</>}
      preview={
        <Switch label="Reduce the noise" description="Only replies and mentions." defaultChecked className="w-full max-w-80" />
      }
      previewCode={`<Switch
  label="Reduce the noise"
  description="Only replies and mentions."
  defaultChecked
/>`}
      install="It lands in components/ily2a/switch.tsx and installs Motion and UI SDK for you."
      usage={`import { Switch } from "@/components/ily2a/switch"

export default function Page() {
  return <Switch label="Weekly digest" name="digest" />
}`}
      usageLabel="app/settings/page.tsx"
      propsLead={<>Also takes UI SDK&apos;s Switch props: checked, defaultChecked, onCheckedChange, name, value…</>}
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "At the start of the row; clicking it flips the switch. Without one, give it an aria-label." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the label." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The switch shows as invalid while it's set." },
      ]}
      a11y={
        <>
          <li>A switch named by its label. Space and Enter flip it.</li>
          <li>The tick says on without the colour.</li>
          <li>With reduced motion on, it flips without sliding or drawing.</li>
        </>
      }
    >
      <Subsection title="Alone and disabled" lead="Without a label it's just the switch, so name it with aria-label.">
        <Preview label="Alone and disabled example" code={<CodeBlock code={`<Switch aria-label="Sound" />
<Switch aria-label="Location" defaultChecked disabled />`} lang="tsx" label="player.tsx" />}>
          <Switch aria-label="Sound" />
          <Switch aria-label="Location" defaultChecked disabled />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
