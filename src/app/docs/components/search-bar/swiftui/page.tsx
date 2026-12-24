import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A search to type in, whose glass leans in while you do. Three heights, as wide as you give it."

export const metadata: Metadata = { title: "Search bar for SwiftUI", description: DESCRIPTION }

export default function SearchBarSwiftPage() {
  return (
    <SwiftPage
      item="swift-search-bar"
      web="/docs/components/search-bar"
      title="Search bar"
      description={DESCRIPTION}
      clip={{ name: "search-bar", label: "Typing a search: the magnifying glass leans in, and the ✕ clears it.", width: 1206, height: 252 }}
      clipCode={`@State private var query = ""

SearchBar("Search components", text: $query)`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var query = ""

    var body: some View {
        SearchBar("Search", text: $query)
    }
}`}
      examples={[
        {
          title: "Search on the keyboard's key",
          lead: "SwiftUI's onSubmit runs when the search key is pressed.",
          file: "Search.swift",
          code: `@State private var query = ""

SearchBar("Search songs", text: $query, prompt: "A song, or an artist")
    .onSubmit { search(query) }`,
        },
        {
          title: "Sizes",
          lead: "The size is the height. A small one still takes a 44-point tap.",
          file: "Sizes.swift",
          code: `@State private var query = ""

SearchBar("Search", text: $query, size: .sm)
SearchBar("Search", text: $query)
SearchBar("Search", text: $query, size: .lg)`,
        },
      ]}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Names the search for VoiceOver, and is its placeholder unless you give a prompt. It comes first, without a name." },
        { name: "text", type: "Binding<String>", default: "–", description: "What's typed." },
        { name: "prompt", type: "LocalizedStringKey?", default: "nil", description: "A placeholder of its own." },
        { name: "size", type: ".sm | .default | .lg", default: ".default", description: "36, 44, or 56 points tall. The width is its container's." },
      ]}
      differences={
        <>
          <li>There&apos;s no SearchBarButton, since there&apos;s no command menu here to open.</li>
          <li>The glass leans in while you type. There&apos;s no hover on a phone.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver hears a search field with your label&apos;s name.</li>
          <li>The ✕ is a button named Clear search. It empties the field and keeps the keyboard up.</li>
          <li>The text grows with the reader&apos;s text size, and the bar with it.</li>
          <li>With Reduce Motion on, the glass stays straight and the ✕ only fades.</li>
        </>
      }
    />
  )
}
