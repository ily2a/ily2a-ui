import type { Metadata } from "next"
import { ShimmerDemo } from "@/components/demos/shimmer-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "A line that says what's being worked on, like Drafting a reply…, with a light sweeping across it."

export const metadata: Metadata = { title: "Shimmer", description: DESCRIPTION }

export default function ShimmerPage() {
  return (
    <ItemPage
      name="shimmer"
      title="Shimmer"
      description={DESCRIPTION}
      tags={["shadcn registry"]}
      lead="For the line that says what's happening while it happens, in a chat or a long job. The words do the work: the light only says it isn't stuck. For something that has a shape before it loads, use the Skeleton, and for a heading that comes in once, the Text reveal."
      preview={<ShimmerDemo />}
      previewCode={`<Shimmer className="text-lg font-medium">Drafting a reply…</Shimmer>
<Shimmer className="text-sm" duration={2.6}>Searching the docs for dialog…</Shimmer>`}
      install="It lands in components/ily2a/shimmer.tsx, and adds its keyframes to your CSS. No packages: it's CSS."
      usage={`import { Shimmer } from "@/components/ily2a/shimmer"

export function Status({ step }: { step: string | null }) {
  return <p role="status">{step && <Shimmer>{step}</Shimmer>}</p>
}`}
      usageLabel="components/status.tsx"
      propsLead="It takes the props of a span."
      props={[
        { name: "duration", type: "number", default: "2", description: "Seconds for one sweep." },
        { name: "className", type: "string", default: "–", description: "For the size and weight, like text-lg font-medium. The colours come from --muted-foreground and --foreground." },
      ]}
      a11y={
        <>
          <li>The words are ordinary text: screen readers read them, and they can be selected and copied.</li>
          <li>The resting colour is --muted-foreground, which already reads against your background. The light only brightens it.</li>
          <li>To have a change read out, put it in a role=&quot;status&quot; that&apos;s in the page from the start.</li>
          <li>With reduced motion on, the light stays still. In Windows High Contrast, it&apos;s plain text in the system&apos;s colour.</li>
        </>
      }
    />
  )
}
