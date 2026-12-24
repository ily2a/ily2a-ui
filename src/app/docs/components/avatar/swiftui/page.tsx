import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Somebody's picture, or their initials until it loads, alone or in a group that overlaps."

export const metadata: Metadata = { title: "Avatar for SwiftUI", description: DESCRIPTION }

export default function AvatarSwiftPage() {
  return (
    <SwiftPage
      item="swift-avatar"
      web="/docs/components/avatar"
      title="Avatar"
      description={DESCRIPTION}
      clip={{ name: "avatar", label: "Three avatars in three sizes, two with initials and one with a picture. Under them, a group of overlapping avatars that ends in a number.", width: 1206, height: 486, still: true }}
      clipCode={`HStack(spacing: 12) {
    Avatar("Ada Lovelace", size: .sm)
    Avatar("Grace Hopper")
    Avatar("Margaret Hamilton", image: Image("margaret"), size: .lg)
}
AvatarGroup("Who's here", max: 3) {
    Avatar("Ada Lovelace")
    Avatar("Grace Hopper")
    Avatar("Margaret Hamilton", image: Image("margaret"))
    Avatar("Katherine Johnson")
    Avatar("Radia Perlman")
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Avatar("Ada Lovelace", url: URL(string: "https://example.com/ada.jpg"))
    }
}`}
      examples={[
        {
          title: "Beside a name",
          lead: "When the name is written right there, hide the avatar from VoiceOver so it isn't said twice.",
          file: "Author.swift",
          code: `HStack(spacing: 12) {
    Avatar("Ada Lovelace", size: .sm)
        .accessibilityHidden(true)
    Text("Ada Lovelace")
}`,
        },
        {
          title: "A group",
          lead: "Each one is cut round the next, with nothing painted in the gap, so a group sits on glass, a card, or a picture. The rest become a number.",
          file: "Team.swift",
          code: `AvatarGroup("Who's here", max: 3, size: .lg) {
    ForEach(["Ada Lovelace", "Grace Hopper", "Kofi Mensah", "Radia Perlman", "Alan Kay"], id: \\.self) { name in
        Avatar(name)
    }
}`,
        },
      ]}
      propsLead="The first four are Avatar's, and the last three an AvatarGroup's."
      props={[
        { name: "name", type: "String", default: "–", description: "Whose it is, for VoiceOver and the initials. It comes first, without a name." },
        { name: "url", type: "URL?", default: "nil", description: "The picture. Their initials stand in until it loads, or if it doesn't." },
        { name: "image", type: "Image", default: "–", description: "In place of url: a picture that's already in the app." },
        { name: "size", type: ".sm | .default | .lg", default: ".default", description: "36, 44, or 56 points. In a group, the group's." },
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Names the group for VoiceOver. It comes first, without a name." },
        { name: "max", type: "Int", default: ".max", description: "How many to show before the rest become a number. One left over is shown: it takes no more room than +1." },
        { name: "size (group)", type: ".sm | .default | .lg", default: ".default", description: "The size of every avatar in it." },
      ]}
      differences={
        <>
          <li>A group doesn&apos;t make room for the one you point at: there&apos;s no pointer.</li>
          <li>There&apos;s no <Code>render</Code>. To make one a link or a button, put it in a NavigationLink or a Button.</li>
          <li>There&apos;s no <Code>alt</Code>. Hide it from VoiceOver when the name is beside it.</li>
        </>
      }
      a11y={
        <>
          <li>Each one reads as the person&apos;s name, whether it shows a picture or initials.</li>
          <li>A group is named by its label, and its number reads like &quot;and 3 more&quot;.</li>
          <li>The circle keeps its size with very large text, so the initials stop growing before they leave it.</li>
        </>
      }
    />
  )
}
