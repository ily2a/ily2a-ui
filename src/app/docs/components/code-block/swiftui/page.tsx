import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Code, terminal output, or a tool's result, with a title and a copy button."

export const metadata: Metadata = { title: "Code block for SwiftUI", description: DESCRIPTION }

export default function CodeBlockSwiftPage() {
  return (
    <SwiftPage
      item="swift-code-block"
      web="/docs/components/code-block"
      title="Code block"
      description={DESCRIPTION}
      clip={{ name: "code-block", label: "A Swift file with numbered lines. Its copy button turns into a tick. Under it, two terminal commands behind a $.", width: 1206, height: 1044 }}
      clipCode={`CodeBlock("""
struct Hello: View {
    var body: some View {
        Text("Hello")
    }
}
""", title: "Hello.swift", lineNumbers: true)

CodeBlock("npx shadcn add button\\nnpx shadcn add input", prompt: "$")`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        CodeBlock("print(\\"Hello\\")", title: "Hello.swift")
    }
}`}
      examples={[
        {
          title: "Highlighting",
          lead: "It doesn't highlight on its own. Pass your highlighter's colours, for the same code.",
          file: "Song.swift",
          code: `CodeBlock("let songs = 12", title: "Song.swift", highlighted: highlighted)`,
        },
        {
          title: "A tool's result",
          lead: "In a chat, under a Trace step. maxLines keeps a long one short, and wrap keeps it from scrolling sideways.",
          file: "Result.swift",
          code: `CodeBlock(log, title: "search_docs", wrap: true, maxLines: 8)`,
        },
      ]}
      props={[
        { name: "code", type: "String", default: "–", description: "What the copy button copies, and what shows without highlighted. It comes first, without a name." },
        { name: "title", type: "String?", default: "nil", description: "A file name, Terminal, or a tool's name." },
        { name: "highlighted", type: "AttributedString?", default: "nil", description: "The same code in your highlighter's colours." },
        { name: "lineNumbers", type: "Bool", default: "false", description: "Numbers every line." },
        { name: "prompt", type: "String?", default: "nil", description: "Shown before every line, like $. It's left out of the copy." },
        { name: "wrap", type: "Bool", default: "false", description: "Long lines wrap instead of scrolling sideways." },
        { name: "maxLines", type: "Int?", default: "nil", description: "How many lines show before it scrolls." },
        { name: "copyLabel", type: "LocalizedStringKey", default: "\"Copy code\"", description: "What VoiceOver says for the copy button." },
      ]}
      differences={
        <>
          <li>Your highlighter&apos;s output is an AttributedString, and nothing is mapped to your theme for you.</li>
        </>
      }
      a11y={
        <>
          <li>It&apos;s named by its title, or Code without one.</li>
          <li>VoiceOver reads the code as one thing, and knows it&apos;s source code. Line numbers and prompts are left out.</li>
          <li>The copy button says what it does, and that it&apos;s done.</li>
          <li>Code reads from left to right in every language.</li>
        </>
      }
    />
  )
}
