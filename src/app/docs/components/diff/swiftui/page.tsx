import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION = "What changed in a file. What's new is lit, what's gone is quiet, and the lines that stayed the same fold away."

export const metadata: Metadata = { title: "Diff for SwiftUI", description: DESCRIPTION }

export default function DiffSwiftPage() {
  return (
    <SwiftPage
      item="swift-diff"
      web="/docs/components/diff"
      title="Diff"
      description={DESCRIPTION}
      clip={{ name: "diff", label: "A Swift file with three lines added and four removed, each with its sign, and the word that changed in one of them marked. A tap on 4 unchanged lines opens the first lines of the file. Then a finger slides the code sideways and back.", width: 1206, height: 1810 }}
      clipCode={`Diff(before: before, after: after, title: "SaveButton.swift")`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Diff(before: "let retries = 1", after: "let retries = 3", title: "Network.swift")
    }
}`}
      examples={[
        {
          title: "A patch from git",
          lead: <>Pass what <Code>git diff</Code> gives for one file. With several, only the first shows, so give each its own Diff. A patch doesn&apos;t carry the lines it skips, so those folds say how many there are and don&apos;t open. When a model miscounts the lines in a header, every change still shows.</>,
          file: "Review.swift",
          code: `Diff(patch: patch, wrap: true)`,
        },
        {
          title: "Highlighting",
          lead: "It doesn't highlight on its own. Pass your highlighter's colours for the new version. The lines that are gone stay plain on purpose, so your eye goes to what replaced them.",
          file: "Song.swift",
          code: `Diff(before: before, after: after, title: "Song.swift", highlighted: highlighted)`,
        },
        {
          title: "Green and red",
          lead: <>New lines take your theme&apos;s primary. For the usual colours, change these four in <Code>Diff.swift</Code>. The bars beside the lines stay your primary and your destructive.</>,
          file: "Diff.swift",
          code: `private nonisolated extension Ily2aTheme {
    var diffAdded: Color { .green.opacity(0.13) }
    var diffAddedMark: Color { .green.opacity(0.4) }
    var diffRemoved: Color { .red.opacity(0.1) }
    var diffRemovedMark: Color { .red.opacity(0.3) }
}`,
        },
        {
          title: "Before it's applied",
          lead: "In a chat, put it inside an Approval: people read the change, then allow it.",
          file: "Ask.swift",
          code: `Approval("Change SaveButton.swift?") {
    Diff(before: before, after: after, title: "SaveButton.swift", maxLines: 8)
} onAnswer: { answer in
    try await send(answer)
}`,
        },
      ]}
      propsLead="Pass before and after, or patch."
      props={[
        { name: "before", type: "String", default: "–", description: "The file as it was. Empty for a new one." },
        { name: "after", type: "String", default: "–", description: "The file as it is now. The copy button copies this one." },
        { name: "patch", type: "String", default: "–", description: "One file's patch, as git writes it, in place of before and after. The copy button copies the patch." },
        { name: "title", type: "String?", default: "the patch's file", description: "The file's name. The count of lines added and removed goes beside it." },
        { name: "highlighted", type: "AttributedString?", default: "nil", description: "The new version in your highlighter's colours. The code is plain until its words are the same as after's. With before and after only." },
        { name: "context", type: "Int", default: "3", description: "How many unchanged lines stay in view round a change. With before and after only." },
        { name: "wrap", type: "Bool", default: "false", description: "Long lines wrap instead of scrolling sideways." },
        { name: "maxLines", type: "Int?", default: "nil", description: "How many lines show before it scrolls." },
        { name: "copyLabel", type: "LocalizedStringKey", default: '"Copy the new version"', description: "What VoiceOver says for the copy button. With a patch, it's Copy the patch." },
        { name: "emptyLabel", type: "LocalizedStringKey", default: '"No lines changed"', description: "Shown when both versions are the same, or the patch only renames the file." },
      ]}
      differences={
        <>
          <li>Your highlighter&apos;s output is an AttributedString, not HTML.</li>
          <li>What a fold says, and Added and Removed, are translated in your app&apos;s String Catalog, not with a prop each.</li>
          <li>You can&apos;t select a piece of the code. The copy button takes all of it.</li>
          <li>The colours of the lines are in <Code>Diff.swift</Code>, not in your theme.</li>
        </>
      }
      a11y={
        <>
          <li>Colour never works alone: every changed line has a + or a −, and VoiceOver says Added or Removed before it.</li>
          <li>VoiceOver reads it a line at a time, and knows it&apos;s source code. The count beside the name is read as Added 3, Removed 4.</li>
          <li>A fold is a button. When it opens, VoiceOver goes to the first line it showed.</li>
          <li>The code grows with the reader&apos;s text size, and reads from left to right in every language.</li>
          <li>With Reduce Motion on, the lines a fold hides are there at once.</li>
        </>
      }
    />
  )
}
