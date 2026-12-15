import type { Metadata } from "next"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"
import { DeviceDemo } from "@/components/demos/device-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemSection, REGISTRY_CONFIG, Tags } from "@/components/docs/component-page"
import { DocPage, Lead, Section, Subsection } from "@/components/docs/doc-page"

const DESCRIPTION =
  "A phone or a browser window around a live screen. The screen is built at its real size and scaled to fit, so your project runs inside your page."

export const metadata: Metadata = { title: "Device frame", description: DESCRIPTION }

const SECTIONS: TocItem[] = [
  { id: "installation", title: "Installation" },
  { id: "device-frame", title: "Device frame" },
]

export default function DeviceFramePage() {
  return (
    <DocPage
      group="Components"
      title="Device frame"
      description={DESCRIPTION}
      sections={SECTIONS}
      intro={<Tags tags={["Motion 15", "shadcn registry"]} />}
    >
      <Section id="installation" title="Installation">
        <Lead>Add the @ily2a registry to your components.json once, if you haven&apos;t yet.</Lead>
        <CodeBlock code={REGISTRY_CONFIG} lang="json" label="components.json" />
      </Section>

      <ItemSection
        name="device-frame"
        title="Device frame"
        lead="Tick something, then switch. Both frames hold the same screen, so nothing inside resets, full screen included."
        preview={<DeviceDemo />}
        previewCode={`const [device, setDevice] = useState<Device>("browser")
const [fullscreen, setFullscreen] = useState(false)

<DeviceSwitch value={device} onValueChange={setDevice} />
<Button variant="glass" onClick={() => setFullscreen(true)}>Full screen</Button>

<DeviceFrame
  device={device}
  url="ily2a.net/launch"
  fullscreen={fullscreen}
  onFullscreenChange={setFullscreen}
>
  <Checklist />
</DeviceFrame>`}
        install="It lands in components/ily2a/device-frame.tsx, and brings the ily2a Button for its close button."
        usage={`import { DeviceFrame } from "@/components/ily2a/device-frame"

<DeviceFrame device="phone">
  <MyApp />
</DeviceFrame>`}
        usageLabel="app/page.tsx"
        props={[
          { name: "device", type: '"phone" | "browser"', default: '"phone"', description: "Which frame to draw." },
          { name: "screen", type: "{ width, height }", default: "393 × 852, 1440 × 1024", description: "The size your content is laid out at, in px. The frame scales it to fit." },
          { name: "url", type: "string", default: "–", description: "The address in the browser's bar." },
          { name: "clearance", type: "number", default: "48", description: "Px of the window's height to leave free, for a header or a floating nav." },
          { name: "fullscreen", type: "boolean", default: "false", description: "Shows the screen alone, over the whole page." },
          { name: "onFullscreenChange", type: "(open: boolean) => void", default: "–", description: "Runs when the visitor closes full screen." },
          { name: "label", type: "string", default: '"Full screen preview"', description: "Names the full-screen view for screen readers." },
        ]}
        a11y={
          <>
            <li>What&apos;s inside stays live: links, fields and buttons work and keep their place in the tab order.</li>
            <li>Full screen is a modal dialog: the page behind can&apos;t be reached, Escape closes it, and focus returns to the button that opened it.</li>
            <li>The switch is two buttons that say which one is pressed.</li>
            <li>A 1440px screen scaled down to a phone is tiny. Offer the phone frame there.</li>
          </>
        }
      >
        <Subsection
          title="Layouts inside the frame"
          lead="Viewport breakpoints (md:, lg:) read the visitor's window, not the frame. Use container queries inside, and a screen adapts to the phone or the browser it's in."
        >
          <CodeBlock
            code={`<div className="@container">
  <div className="grid grid-cols-1 @3xl:grid-cols-3">…</div>
</div>`}
            lang="tsx"
            label="my-app.tsx"
          />
        </Subsection>
        <Subsection
          title="DeviceSwitch"
          lead="The Web / Mobile switch comes with it. It takes value, onValueChange, className, and label, which names the pair for screen readers."
        />
      </ItemSection>
    </DocPage>
  )
}
