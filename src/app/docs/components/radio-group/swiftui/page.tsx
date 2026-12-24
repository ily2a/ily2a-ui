import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "One choice out of a few, with a dot that pops into the one you pick."

export const metadata: Metadata = { title: "Radio group for SwiftUI", description: DESCRIPTION }

export default function RadioGroupSwiftPage() {
  return (
    <SwiftPage
      item="swift-radio-group"
      web="/docs/components/radio-group"
      title="Radio group"
      description={DESCRIPTION}
      clip={{ name: "radio-group", label: "Phone is picked, then Text, then Email again. The dot pops into each.", width: 1206, height: 658 }}
      clipCode={`@State private var reply: String? = "email"

RadioGroup("Reply by", selection: $reply) {
    Radio("Email", value: "email", description: "Within a day.")
    Radio("Phone", value: "phone", description: "On weekdays, from 9 to 5.")
    Radio("Text", value: "text", description: "At any hour.")
}`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var reply: String? = "email"

    var body: some View {
        RadioGroup("Reply by", selection: $reply) {
            Radio("Email", value: "email")
            Radio("A call", value: "call")
        }
    }
}`}
      examples={[
        {
          title: "Values of your own",
          lead: "A value can be anything Hashable, like an enum. Every Radio's has to be of the same type as the selection.",
          file: "Sharing.swift",
          code: `enum Sharing {
    case anyone, link, me
}

@State private var sharing: Sharing? = .link

RadioGroup("Who can see it", selection: $sharing) {
    Radio("Anyone", value: Sharing.anyone, description: "It shows up in search.")
    Radio("Anyone with the link", value: Sharing.link)
    Radio("Just me", value: Sharing.me)
}`,
        },
        {
          title: "Error",
          lead: "Start with nothing picked, and say so if it matters.",
          file: "Reply.swift",
          code: `@State private var reply: String?

RadioGroup("Reply by", selection: $reply, error: reply == nil ? "Pick one to go on." : nil) {
    Radio("Email", value: "email")
    Radio("A call", value: "call")
}`,
        },
      ]}
      propsLead="The first four are RadioGroup's, and the rest a Radio's. .disabled works on either."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Above the group, and its name. It comes first, without a name." },
        { name: "selection", type: "Binding<Value?>", default: "–", description: "The picked value, or nil." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the group." },
        { name: "error", type: "String?", default: "nil", description: "What's wrong. The group shows as invalid while it's set." },
        { name: "Radio", type: "(_ label, value:, description:)", default: "–", description: "One choice. Its value is of the selection's type." },
      ]}
      differences={
        <>
          <li>The selection is always yours, in a binding. There&apos;s no <Code>defaultValue</Code>: set where your state starts.</li>
        </>
      }
      a11y={
        <>
          <li>The group is named by its label. Each radio is a button that says when it&apos;s selected, with its description as the hint.</li>
          <li>The whole row is the tap, and it&apos;s never less than 44 points tall.</li>
          <li>VoiceOver reads an error out the moment it&apos;s set.</li>
          <li>The circle grows with the reader&apos;s text size, up to half as big again.</li>
          <li>With Reduce Motion on, the dot appears without popping.</li>
        </>
      }
    />
  )
}
