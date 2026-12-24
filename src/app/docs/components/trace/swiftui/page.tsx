import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "What an assistant did before it answered. A light moves down the steps, then they fold into one line."

export const metadata: Metadata = { title: "Trace for SwiftUI", description: DESCRIPTION }

export default function TraceSwiftPage() {
  return (
    <SwiftPage
      item="swift-trace"
      web="/docs/components/trace"
      title="Trace"
      description={DESCRIPTION}
      clip={{ name: "trace", label: "A light glides down four steps, and each one draws its tick. Then they fold into one line: Looked in 3 places.", width: 1206, height: 684 }}
      clipCode={`Trace("Looking it up…", running: true) {
    TraceStep("Read the question")
    TraceStep("Search the docs", description: "Found 4 pages.")
    TraceStep("Open the best one", status: .running)
    TraceStep("Write it down", status: .pending)
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Trace("Looked in 2 places") {
            TraceStep("Read the question")
            TraceStep("Search the docs", description: "Found 4 pages.")
        }
    }
}`}
      examples={[
        {
          title: "Tools, and one that failed",
          lead: "Put a tool's input or output inside its step. It stays folded until somebody asks.",
          file: "Tools.swift",
          code: `Trace("Looked in 2 places") {
    TraceStep("Search the docs", description: "Found 4 pages.") {
        Text("theme, colours, radius")
    }
    TraceStep("Open the changelog", status: .failed, description: "It didn't answer.")
}`,
        },
      ]}
      propsLead="The first three are the Trace's, and the rest a TraceStep's."
      props={[
        { name: "title", type: "String", default: "–", description: "What it's doing, then what it did. It comes first, without a name." },
        { name: "running", type: "Bool", default: "false", description: "Still at work. The steps are open meanwhile." },
        { name: "content", type: "() -> some View", default: "–", description: "The steps." },
        { name: "title (step)", type: "String", default: "–", description: "What this step does, in a few words. It comes first, without a name." },
        { name: "status", type: ".pending | .running | .done | .failed", default: ".done", description: "Where it is." },
        { name: "description", type: "String?", default: "nil", description: "What it found, or why it failed." },
        { name: "detail", type: "() -> some View", default: "–", description: "The rest, like a tool's input. It opens from the title. It can be left out." },
      ]}
      differences={
        <>
          <li>Open or folded is its own: it&apos;s open while it runs and folds when it&apos;s done, unless somebody opened or closed it.</li>
          <li>A failed step is <Code>.failed</Code>, not <Code>error</Code>.</li>
        </>
      }
      a11y={
        <>
          <li>The title is a button that says Expanded or Collapsed.</li>
          <li>Each step says its state after its title: running, done, failed.</li>
          <li>The ticks and the light are hidden.</li>
          <li>With Reduce Motion on, the ticks are just there, and nothing glides.</li>
        </>
      }
    />
  )
}
