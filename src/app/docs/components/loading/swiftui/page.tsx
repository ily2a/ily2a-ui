import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A ring that ends as a tick, and grey shapes with a light passing over them, for what isn't there yet."

export const metadata: Metadata = { title: "Loading for SwiftUI", description: DESCRIPTION }

export default function LoadingSwiftPage() {
  return (
    <SwiftPage
      item="swift-spinner"
      web="/docs/components/loading"
      title="Loading"
      description={DESCRIPTION}
      clip={{ name: "spinner", label: "Three rings spin, in three sizes. A fourth fills in steps, closes, and turns into a tick.", width: 1206, height: 370 }}
      clipCode={`Spinner()
Spinner(size: 32)
Spinner(size: 48).foregroundStyle(.tint)

// It fills, then ends as a tick:
Spinner(size: 48, progress: 0.6)
Spinner(size: 48, done: true)`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Spinner(label: "Loading songs")
    }
}`}
      examples={[
        {
          title: "Only when it's slow",
          lead: "Quick work shouldn't flash a spinner. showsSpinner turns your state true once the work has taken 300ms, and keeps it true for at least 500ms. ily2a's Button does this by itself.",
          file: "Songs.swift",
          code: `@State private var isLoading = false
@State private var showsRing = false

Button("Load") {
    Task {
        isLoading = true
        await load()
        isLoading = false
    }
}
.overlay(alignment: .trailing) { if showsRing { Spinner() } }
.showsSpinner(while: isLoading, $showsRing)`,
        },
      ]}
      propsLead="These are Spinner's. It takes the colour of the text around it: set another with .foregroundStyle."
      props={[
        { name: "size", type: "CGFloat", default: "20", description: "How wide and tall it is, in points." },
        { name: "progress", type: "Double?", default: "nil", description: "From 0 to 1: the ring fills. Without it, the ring spins." },
        { name: "done", type: "Bool", default: "false", description: "Closes the ring and draws the tick." },
        { name: "label", type: "LocalizedStringKey?", default: "nil", description: "What VoiceOver says. Leave it out when the text beside it already says so." },
        { name: "hasTrack", type: "Bool", default: "true", description: "The quiet ring under it." },
        { name: ".showsSpinner(while:_:)", type: "(Bool, Binding<Bool>)", default: "–", description: "Turns the binding on and off with the work, late enough and long enough to never flash." },
      ]}
      more={[
        {
          id: "skeleton",
          title: "Skeleton",
          item: "swift-skeleton",
          lead: "Shape it like what's coming, so the page doesn't jump when it lands.",
          clip: { name: "skeleton", label: "A round shape and three lines with a light passing over them turn into an avatar, a name, and a sentence, then back.", width: 1206, height: 522 },
          code: `HStack(alignment: .top, spacing: 12) {
    Skeleton(radius: 20).frame(width: 40, height: 40)
    SkeletonText()
}`,
          examples: [
            {
              title: "A card",
              lead: "Give each shape the frame of what it stands for, and say Loading once.",
              file: "Card.swift",
              code: `VStack(alignment: .leading, spacing: 12) {
    Skeleton().frame(height: 160)
    SkeletonText(lines: 2)
}
.accessibilityElement()
.accessibilityLabel("Loading")`,
            },
          ],
          propsLead: "The first is Skeleton's, and the second SkeletonText's.",
          props: [
            { name: "radius", type: "CGFloat?", default: "nil", description: "Its corners. Without one, a little less than the theme's. Half the height makes a circle." },
            { name: "lines", type: "Int", default: "3", description: "How many lines. The last one stops short, like a real paragraph." },
          ],
        },
      ]}
      differences={
        <>
          <li>The Spinner takes the text&apos;s colour. On the web, it starts in your primary colour.</li>
          <li>There&apos;s no <Code>holdSpinner</Code>: <Code>showsSpinner</Code> keeps the ring up long enough, but doesn&apos;t hold your result back.</li>
          <li>A Skeleton takes its size from <Code>.frame</Code>, and its corners from <Code>radius</Code>.</li>
        </>
      }
      a11y={
        <>
          <li>With a label, VoiceOver hears the Spinner&apos;s name, and In progress, a percentage, or Done. Without one it&apos;s hidden, so nothing is said twice.</li>
          <li>With Reduce Motion on, the ring still spins, so it never looks stuck, but its filling and the tick don&apos;t animate.</li>
          <li>VoiceOver skips a Skeleton. Say Loading once, on what holds it.</li>
          <li>With Reduce Motion on, a Skeleton&apos;s light stays off.</li>
        </>
      }
    />
  )
}
