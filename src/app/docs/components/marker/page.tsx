import type { Metadata } from "next"
import { MarkerDemo } from "@/components/demos/marker-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "A quiet line between messages, for a date or a short note."

export const metadata: Metadata = { title: "Marker", description: DESCRIPTION }

export default function MarkerPage() {
  return (
    <ItemPage
      name="marker"
      title="Marker"
      description={DESCRIPTION}
      tags={["shadcn registry"]}
      lead="It sits in the Conversation, between Messages. The lines are decoration. For the steps an assistant takes, use the Trace. For an answer that failed, use the Message."
      preview={<MarkerDemo />}
      previewCode={`<Marker>Today</Marker>`}
      install="It lands in components/ily2a/marker.tsx. No package to install."
      usage={`import { Conversation } from "@/components/ily2a/conversation"
import { Marker } from "@/components/ily2a/marker"
import { Message } from "@/components/ily2a/message"

export function Thread() {
  return (
    <Conversation className="h-96">
      <Message from="user">Send the files.</Message>
      <Marker>Today</Marker>
      <Message from="assistant">The files are in.</Message>
    </Conversation>
  )
}`}
      usageLabel="components/thread.tsx"
      propsLead="It also takes everything a div does. You write the date. It never reads the clock."
      props={[{ name: "children", type: "ReactNode", default: "–", description: "The date, or the note." }]}
      a11y={
        <>
          <li>The words are ordinary text. In a Conversation, a screen reader reads a new one out once, when it&apos;s done speaking. Anywhere else, it waits until it&apos;s reached.</li>
          <li>The lines on either side are hidden.</li>
        </>
      }
    />
  )
}
