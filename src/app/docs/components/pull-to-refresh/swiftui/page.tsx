import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A small light that stretches as you pull a page down, lets go, and breathes until it's loaded."

export const metadata: Metadata = { title: "Pull to refresh for SwiftUI", description: DESCRIPTION }

export default function PullToRefreshSwiftPage() {
  return (
    <SwiftPage
      item="swift-pull-to-refresh"
      web="/docs/components/pull-to-refresh"
      title="Pull to refresh"
      description={DESCRIPTION}
      clip={{ name: "pull-to-refresh", label: "A list is pulled down. A light stretches from its top, lets go, and breathes while the list loads, then a new letter comes in.", width: 1206, height: 1440 }}
      clipCode={`@State private var letters = ["Letter 1", "Letter 2"]

ScrollView {
    ForEach(letters, id: \\.self) { Text($0) }
}
.pullToRefresh {
    try? await Task.sleep(for: .seconds(1))
    letters.insert("A new letter", at: 0)
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        ScrollView {
            Text("Your letters")
        }
        .pullToRefresh {
            // Load them again.
        }
    }
}`}
      propsLead="It goes on a ScrollView. Apple's .refreshable shows Apple's spinner: use one or the other."
      props={[
        { name: "distance", type: "CGFloat", default: "88", description: "How far to pull before the light lets go, in points." },
        { name: "action", type: "() async -> Void", default: "–", description: "Loads the page again. The light breathes until it returns, for half a second at least." },
      ]}
      a11y={
        <>
          <li>With VoiceOver or Switch Control, a Refresh button stands at the top, since there&apos;s no pulling.</li>
          <li>VoiceOver says Refreshing, then Refreshed.</li>
          <li>You feel a tap when it lets go, and another when it&apos;s done.</li>
          <li>With Reduce Motion on, the light doesn&apos;t stretch or breathe.</li>
        </>
      }
    />
  )
}
