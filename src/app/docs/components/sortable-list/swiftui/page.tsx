import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A list you put in order, by its grip or by holding a row. The others glide out of its way."

export const metadata: Metadata = { title: "Sortable list for SwiftUI", description: DESCRIPTION }

export default function SortableListSwiftPage() {
  return (
    <SwiftPage
      item="swift-sortable-list"
      web="/docs/components/sortable-list"
      title="Sortable list"
      description={DESCRIPTION}
      clip={{ name: "sortable-list", label: "Songs are dragged up and down the list. The one that's held lifts, and the others glide out of its way.", width: 1206, height: 852 }}
      clipCode={`struct Song: Identifiable { let id: String }
@State private var songs = ["Kiss Land", "Adaptation", "Belong to the World", "Wanderlust"].map(Song.init)

SortableList("Up next", items: $songs) { song in
    Text(song.id)
}`}
      usage={`import SwiftUI

struct ContentView: View {
    struct Chore: Identifiable { let id: String }
    @State private var chores = ["Water the plants", "Call home", "Bake bread"].map(Chore.init)

    var body: some View {
        SortableList("Today", items: $chores) { chore in
            Text(chore.id)
        }
    }
}`}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Names the list for VoiceOver, like Up next. It comes first, without a name." },
        { name: "items", type: "Binding<[Item]>", default: "–", description: "The items, in order. Each one is Identifiable. It changes once, when a row drops." },
        { name: "row", type: "(Item) -> some View", default: "–", description: "What a row says, beside its grip. Words and pictures, not buttons: VoiceOver reads a row whole." },
      ]}
      differences={
        <>
          <li>It keeps your items themselves, not their keys.</li>
          <li>A row moves at once by its grip, and anywhere else after you hold it for a moment, so a quick swipe still scrolls.</li>
          <li>Near the edge of the screen, the page scrolls along.</li>
          <li>You feel a tap when a row lifts, and one for each place it passes.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver reads each row with its place, like 2 of 5.</li>
          <li>Its actions move a row up, down, to the top, or to the bottom, and the new place is read out.</li>
          <li>With Reduce Motion on, the rows take their places at once.</li>
        </>
      }
    />
  )
}
