import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A text field whose label sits in it, then moves up into the outline. A password field comes with it."

export const metadata: Metadata = { title: "Input for SwiftUI", description: DESCRIPTION }

export default function InputSwiftPage() {
  return (
    <SwiftPage
      item="swift-input"
      web="/docs/components/input"
      title="Input"
      description={DESCRIPTION}
      clip={{ name: "input", label: "Typing a name: the label floats into the outline. An email that's missing its dot shows an error until it's fixed, then the eye shows and hides a password.", width: 1206, height: 766 }}
      clipCode={`@State private var name = ""
@State private var email = ""
@State private var password = ""

Input("Name", text: $name, prompt: "Ada Lovelace")
Input("Email", text: $email, error: email.contains(".") ? nil : "Enter a full email address.")
    .keyboardType(.emailAddress)
    .textInputAutocapitalization(.never)
PasswordInput("Password", text: $password)`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var email = ""

    var body: some View {
        Input("Email", text: $email)
            .keyboardType(.emailAddress)
            .textContentType(.emailAddress)
            .textInputAutocapitalization(.never)
    }
}`}
      examples={[
        {
          title: "Password",
          lead: "The same field with an eye that shows what's typed. Tell the phone which password it is, and it offers to fill in a saved one or make a new one.",
          file: "SignUp.swift",
          code: `@State private var password = ""

PasswordInput("Password", text: $password, description: "Eight characters or more.")
    .textContentType(.newPassword)`,
        },
        {
          title: "Your own error",
          lead: "Pass error when your code decides, like a server that says no. Clear it once the text changes.",
          file: "SignUp.swift",
          code: `@State private var email = "hi@ily2a.net"
@State private var error: String? = "That email is already in use."

Input("Email", text: $email, error: error)
    .onChange(of: email) { error = nil }`,
        },
        {
          title: "Disabled",
          lead: "It dims to half and can't be typed in.",
          file: "Settings.swift",
          code: `@State private var email = "hi@ily2a.net"

Input("Email", text: $email)
    .disabled(true)`,
        },
      ]}
      propsLead="The first five are Input's. PasswordInput takes the same ones, without a prompt. SwiftUI's own modifiers for a text field, like .keyboardType, .onSubmit, and .submitLabel, work on both."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "The floating label. It comes first, without a name." },
        { name: "text", type: "Binding<String>", default: "–", description: "What's typed." },
        { name: "prompt", type: "LocalizedStringKey?", default: "nil", description: "An example, shown on focus while the field is empty." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the field." },
        { name: "error", type: "String?", default: "nil", description: "What's wrong. The field shows as invalid while it's set." },
      ]}
      differences={
        <>
          <li>There&apos;s no <Code>end</Code> slot, so no InputClear and no InputButton. For a search with a clear button, use the Search bar.</li>
          <li>There&apos;s no form that checks fields for you, as <Code>required</Code> does in a browser. Set <Code>error</Code> yourself.</li>
          <li>There&apos;s no Caps Lock warning.</li>
          <li><Code>prompt</Code> is an example inside the field, like a browser&apos;s placeholder.</li>
        </>
      }
      a11y={
        <>
          <li>It&apos;s Apple&apos;s text field, named by its label. The description, or the error when there is one, is its hint.</li>
          <li>VoiceOver reads an error out the moment it&apos;s set.</li>
          <li>The eye keeps its name, Show password, and VoiceOver says when it&apos;s selected. Its tap area is 44 points.</li>
          <li>The text and the label grow with the reader&apos;s text size, and the field with them.</li>
          <li>With Reduce Motion on, the label moves without animating.</li>
        </>
      }
    />
  )
}
