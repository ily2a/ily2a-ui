import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION = "Where an answer comes from: small numbers in the text that preview their page, and the whole list folded under it."

export const metadata: Metadata = { title: "Sources for SwiftUI", description: DESCRIPTION }

export default function SourcesSwiftPage() {
  return (
    <SwiftPage
      item="swift-sources"
      web="/docs/components/sources"
      title="Sources"
      description={DESCRIPTION}
      clip={{ name: "sources", label: "An answer with small numbers in its text. A tap on the first one opens a preview of its page, with a button that opens it. The preview closes, then a tap on 3 sources, under the answer, unfolds the list of them.", width: 1206, height: 1044 }}
      clipCode={`Message(answer, from: .assistant) { CitedText($0, sources: sources) }
SourceList(sources)`}
      usage={`import SwiftUI

struct ContentView: View {
    private let sources = [
        Source("Opening hours", url: "https://example.com/hours", description: "Open every day from nine to five."),
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            CitedText("They open at nine [1].", sources: sources)
            SourceList(sources)
        }
    }
}`}
      examples={[
        {
          title: "In a message",
          lead: <>Give a Message its words through a CitedText. They still come in evenly, with the light under them until the last one, but they don&apos;t fade in one by one. Half a number, like <Code>[1</Code>, waits for the rest, so it never flashes.</>,
          file: "Answer.swift",
          code: `Message(answer, from: .assistant, status: status) { CitedText($0, sources: sources) }`,
        },
        {
          title: "A source",
          lead: <>Its <Code>site</Code> is the address&apos;s domain unless you set it. Models can make addresses up, so only <Code>http</Code> and <Code>https</Code> ones become links. The rest stay as plain text.</>,
          file: "Source.swift",
          code: `Source(
    "OTP input", url: "https://ui.ily2a.net/docs/components/otp-input",
    description: "The boxes for a login code, where paste and autofill work.", site: "ily2a/ui"
)`,
        },
        {
          title: "A number on its own",
          lead: "If you draw the answer yourself, for its headings or its tables, put a SourceLink where a source belongs.",
          file: "Number.swift",
          code: `SourceLink(1, source: sources[0])`,
        },
      ]}
      propsLead="text goes on CitedText, number and source on SourceLink, title and open on SourceList, and sources on CitedText and SourceList. The last four are a Source's."
      props={[
        { name: "text", type: "String", default: "–", description: "The answer, with [1] where the first source belongs. It comes first, without a name." },
        { name: "sources", type: "[Source]", default: "–", description: "Where the answer comes from, in the order of their numbers. On SourceList it comes first, without a name." },
        { name: "number", type: "Int", default: "–", description: "Its number in the list, from 1. It comes first, without a name." },
        { name: "source", type: "Source", default: "–", description: "The page it's about." },
        { name: "title", type: "LocalizedStringKey?", default: '"3 sources"', description: "The line the list folds into." },
        { name: "open", type: "Bool", default: "false", description: "Starts open." },
        { name: "title", type: "String", default: "–", description: "The page's name. It comes first, without a name." },
        { name: "url", type: "String", default: "–", description: "Its whole address, with http or https." },
        { name: "description", type: "String?", default: "nil", description: "A line from the page, or about it. It's in the preview." },
        { name: "site", type: "String?", default: "the address's domain", description: "Who published it." },
      ]}
      differences={
        <>
          <li>Nothing hovers on a phone, so a tap on a number opens the preview, and the link to the page is in it.</li>
          <li>A source has a <Code>url</Code>, not an <Code>href</Code>, and it has to be a whole address: an app has no pages of its own for a short one, like <Code>/docs</Code>, to go to.</li>
          <li>Pages open as links do in your app: in Safari, or as your own <Code>openURL</Code> says.</li>
          <li>Its words, like Source 1 and Open, are translated in your app&apos;s String Catalog, not with a prop each.</li>
        </>
      }
      a11y={
        <>
          <li>Each number is a button named by its page, so VoiceOver says Source 1: Opening hours rather than 1.</li>
          <li>The answer is read whole, without the numbers. They come after it, in order.</li>
          <li>The link in the preview says which site it opens, whatever the source calls itself.</li>
          <li>The numbers can be pressed a little past their edge, so they&apos;re easier to hit.</li>
          <li>The list says whether it&apos;s open, and each page in it is a link.</li>
          <li>With Reduce Motion on, the preview fades instead of growing, and the list opens at once.</li>
        </>
      }
    />
  )
}
