import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Cards in a pile: swipe the top one away and the next comes up."

export const metadata: Metadata = { title: "Card stack for SwiftUI", description: DESCRIPTION }

export default function CardStackSwiftPage() {
  return (
    <SwiftPage
      item="swift-card-stack"
      web="/docs/components/card-stack"
      title="Card stack"
      description={DESCRIPTION}
      clip={{ name: "card-stack", label: "The top card is swiped left, then the next right, then the last left. Each time, the one under it comes up, and the first is on top again.", width: 1206, height: 820 }}
      clipCode={`struct Quote: Identifiable {
    let id = UUID()
    let words: String
}
let quotes = [Quote(words: "I read the source in one sitting."), Quote(words: "It answers before I ask.")]

CardStack("What people say", items: quotes) { quote in
    Text(quote.words)
        .frame(maxWidth: .infinity, minHeight: 180)
        .background(.background, in: .rect(cornerRadius: 18))
}`}
      usage={`import SwiftUI

struct ContentView: View {
    struct Quote: Identifiable {
        let id = UUID()
        let words: String
    }
    let quotes = [Quote(words: "I read the source in one sitting."), Quote(words: "It answers before I ask.")]

    var body: some View {
        CardStack("What people say", items: quotes) { quote in
            Text(quote.words)
                .frame(maxWidth: .infinity, minHeight: 180)
                .background(.background, in: .rect(cornerRadius: 18))
        }
    }
}`}
      examples={[
        {
          title: "Keep or skip",
          lead: "With loops off, a card you swipe is gone, and names say what each side means.",
          file: "Sort.swift",
          code: `CardStack("Quotes", items: quotes, loops: false, names: ("Skip", "Keep")) { quote in
    Text(quote.words).frame(maxWidth: .infinity, minHeight: 180)
} onSwipe: { quote, side in
    if side == .right { print("Kept", quote.words) }
}`,
        },
      ]}
      propsLead="Give the cards a background, or the ones under them show through, and all the same height."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Names the pile for VoiceOver. It comes first, without a name." },
        { name: "items", type: "[Item]", default: "–", description: "What's on the cards. Each needs an id." },
        { name: "loops", type: "Bool", default: "true", description: "A card you swipe goes back under the pile." },
        { name: "names", type: "(left:, right:)", default: "(\"Swipe left\", \"Swipe right\")", description: "What each side means, for VoiceOver." },
        { name: "card", type: "(Item) -> some View", default: "–", description: "One card. Words and pictures: VoiceOver reads it whole, so it can't reach a button in it." },
        { name: "onSwipe", type: "((Item, CardSide) -> Void)?", default: "nil", description: "Runs when a card has gone, with the side: .left or .right." },
      ]}
      differences={
        <>
          <li>There are no buttons under the pile, and no 1 of 5: you swipe it, and VoiceOver has both sides in its actions.</li>
          <li>Nothing takes the pile&apos;s place when it&apos;s empty. Show your own words once <Code>onSwipe</Code> has the last card.</li>
          <li><Code>onSwipe</Code> gives you the card&apos;s item, not its number.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver reads the top card and its place, like 1 of 5. The two sides are in its actions, by their names.</li>
          <li>A swipe that starts up or down scrolls the page.</li>
          <li>With Reduce Motion on, a card fades where it is instead of flying off, and doesn&apos;t turn.</li>
        </>
      }
    />
  )
}
