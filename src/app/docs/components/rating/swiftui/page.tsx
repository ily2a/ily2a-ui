import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Stars that draw themselves as your finger passes, and fill when you let go. Or a score to read."

export const metadata: Metadata = { title: "Rating for SwiftUI", description: DESCRIPTION }

export default function RatingSwiftPage() {
  return (
    <SwiftPage
      item="swift-rating"
      web="/docs/components/rating"
      title="Rating"
      description={DESCRIPTION}
      clip={{ name: "rating", label: "A finger slides from the third star to the fifth: each one draws its outline, then they fill. Then it's back to three.", width: 1206, height: 306 }}
      clipCode={`@State private var stars = 3

Rating("Your stay", value: $stars, size: .lg)`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var stars = 0

    var body: some View {
        Rating("Your stay", value: $stars)
    }
}`}
      examples={[
        {
          title: "An average",
          lead: "Give it a score and nobody can change it. The last star is filled just as far.",
          file: "Average.swift",
          code: `Rating("Guests say", score: 4.3, size: .sm, description: "212 reviews")`,
        },
        {
          title: "Error and another count",
          file: "Difficulty.swift",
          code: `@State private var difficulty = 0

Rating(
    "Difficulty", value: $difficulty, count: 3,
    error: difficulty == 0 ? "Pick one to go on." : nil
)`,
        },
      ]}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Above the stars, and its name. It comes first, without a name." },
        { name: "value", type: "Binding<Int>", default: "–", description: "From 1 to count, or 0 while there's none." },
        { name: "score", type: "Double", default: "–", description: "In place of value: a score to read, like 4.3." },
        { name: "count", type: "Int", default: "5", description: "How many stars." },
        { name: "size", type: ".sm | .default | .lg", default: ".default", description: "36, 44, or 56 points tall. A score you can only read is as tall as its stars." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the stars." },
        { name: "error", type: "String?", default: "nil", description: "What's wrong. The rating shows as invalid while it's set." },
      ]}
      differences={
        <>
          <li>No score is 0, not <Code>null</Code>.</li>
          <li>People pick whole stars. Half ones are only for a score you show.</li>
          <li>A swipe up or down that starts on the stars scrolls the page, and picks nothing.</li>
          <li>Tapping the score you gave always takes it back, as <Code>deselectable</Code> does on the web.</li>
          <li>A score to read is <Code>score</Code>, in place of <Code>readOnly</Code>.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver hears one thing: the label, and 3 out of 5 or Not rated. A swipe up or down changes it.</li>
          <li>The description, or the error when there is one, is its hint.</li>
          <li>With Reduce Motion on, the stars light up without drawing.</li>
        </>
      }
    />
  )
}
