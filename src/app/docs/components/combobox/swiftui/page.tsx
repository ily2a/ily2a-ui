import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "The Select, but you can type in it. For countries, cities, and anything too long to scroll."

export const metadata: Metadata = { title: "Combobox for SwiftUI", description: DESCRIPTION }

export default function ComboboxSwiftPage() {
  return (
    <SwiftPage
      item="swift-combobox"
      web="/docs/components/combobox"
      title="Combobox"
      description={DESCRIPTION}
      clip={{ name: "combobox", label: "Typing Li narrows the cities, and the letters that match light up. Lisbon is picked, then cleared.", width: 1206, height: 1000 }}
      clipCode={`@State private var city: String?

Combobox(
    "City", selection: $city,
    options: ["Amsterdam", "Berlin", "Casablanca", "Lisbon", "London", "Marrakesh", "Paris"],
    prompt: "Type to search"
)`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var city: String?

    var body: some View {
        Combobox("City", selection: $city, options: ["Lisbon", "London", "Paris"])
    }
}`}
      examples={[
        {
          title: "Groups and other words",
          lead: "keywords find an option by words it doesn't show: try sketch, or react.",
          file: "Tools.swift",
          code: `@State private var tool: String?

Combobox("Tool", selection: $tool, groups: [
    ComboboxGroup("Design", options: [
        ComboboxOption("Figma", keywords: ["sketch", "mockup"]),
        ComboboxOption("Paper"),
    ]),
    ComboboxGroup("Code", options: [
        ComboboxOption("Next.js", value: "next", keywords: ["react"]),
        ComboboxOption("SwiftUI", disabled: true),
    ]),
])`,
        },
      ]}
      propsLead="The matches unroll under the field, in the page, so the keyboard never covers them. Put it in a ScrollView, so there's room for them."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "The floating label. It comes first, without a name." },
        { name: "selection", type: "Binding<String?>", default: "–", description: "The value of the pick. A plain string is its own." },
        { name: "options", type: "[String] | [ComboboxOption]", default: "–", description: "Strings, or ComboboxOption(_ label, value:, keywords:, disabled:)." },
        { name: "groups", type: "[ComboboxGroup]", default: "–", description: "In place of options: ComboboxGroup(_ label, options:). Without a label, only a line sets it apart." },
        { name: "prompt", type: "LocalizedStringKey?", default: "nil", description: "Shown once the label has moved out of its way." },
        { name: "empty", type: "LocalizedStringKey", default: "\"Nothing matches.\"", description: "Shown when nothing matches." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the field." },
        { name: "error", type: "String?", default: "nil", description: "What's wrong. The field shows as invalid while it's set." },
      ]}
      differences={
        <>
          <li>The list pushes what&apos;s under it down, where the web&apos;s floats over the page.</li>
          <li>A value is always a String, and there&apos;s one pick at a time.</li>
          <li>It only takes what&apos;s in its list, with no <Code>allowCustomValue</Code>.</li>
          <li>The number of matches isn&apos;t read out as you type.</li>
        </>
      }
      a11y={
        <>
          <li>It&apos;s a real text field, named by its label, with the description or the error as its hint.</li>
          <li>Each match is a button that says when it&apos;s selected. Return takes the first one.</li>
          <li>Text that matches nothing goes back to the last pick when you leave.</li>
          <li>The buttons in the field are named Show the options and Clear.</li>
          <li>With Reduce Motion on, the list fades instead of unrolling.</li>
        </>
      }
    />
  )
}
