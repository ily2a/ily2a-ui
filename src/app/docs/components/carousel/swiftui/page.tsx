import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Slides you swipe or step through, with a marker that follows your finger."

export const metadata: Metadata = { title: "Carousel for SwiftUI", description: DESCRIPTION }

export default function CarouselSwiftPage() {
  return (
    <SwiftPage
      item="swift-carousel"
      web="/docs/components/carousel"
      title="Carousel"
      description={DESCRIPTION}
      clip={{ name: "carousel", label: "An arrow turns two slides, then two swipes go back. The marker under them stretches from dot to dot.", width: 1206, height: 838 }}
      clipCode={`Carousel("Projects") {
    ForEach(["Portfolio", "Library", "Notes", "Radio"], id: \\.self) { name in
        Text(name)
            .font(.title3.bold())
            .frame(maxWidth: .infinity, minHeight: 180)
            .background(.quaternary, in: .rect(cornerRadius: 12))
    }
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Carousel("Photos") {
            Image("Hills").resizable().scaledToFit()
            Image("Sea").resizable().scaledToFit()
        }
    }
}`}
      examples={[
        {
          title: "On its own",
          lead: "The marker fills with the time that's left, and a button pauses it.",
          file: "Stories.swift",
          code: `Carousel("Stories", autoplay: .seconds(5), loop: true) {
    ForEach(photos, id: \\.self) { Image($0).resizable().scaledToFit() }
}`,
        },
        {
          title: "Several at once",
          lead: "It goes by its own width: one slide on a phone held upright, more where there's room.",
          file: "Shelf.swift",
          code: `Carousel("Albums", perView: 3) {
    ForEach(photos, id: \\.self) { Image($0).resizable().scaledToFit() }
}`,
        },
      ]}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Names it for VoiceOver. Say what the slides are of. It comes first, without a name." },
        { name: "perView", type: "Int", default: "1", description: "How many show at once where there's room for them." },
        { name: "autoplay", type: "Duration?", default: "nil", description: "How long each slide stays before the next one comes. It shows a button that pauses it." },
        { name: "loop", type: "Bool", default: "false", description: "Goes round: after the last slide comes the first." },
        { name: "content", type: "() -> some View", default: "–", description: "The slides. Each view in it is one." },
      ]}
      differences={
        <>
          <li><Code>autoplay</Code> takes a time, in place of <Code>defaultPlaying</Code> and <Code>interval</Code>.</li>
          <li>The current slide is its own: there&apos;s no <Code>page</Code> to set or to follow.</li>
          <li>There&apos;s no <Code>align</Code>: a slide always comes to rest at the start.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver hears the carousel&apos;s name, and each slide says which it is, like 2 of 4. Only the ones on show can be reached.</li>
          <li>The arrows are named Previous slide and Next slide, and a three-finger swipe turns them too.</li>
          <li>It never turns by itself with VoiceOver or Reduce Motion on, and it stops for a finger.</li>
          <li>With Reduce Motion on, the arrows change the slide at once.</li>
        </>
      }
    />
  )
}
