import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "The boxes for a login code. They shake when it's wrong, and show a tick when it's right."

export const metadata: Metadata = { title: "OTP input for SwiftUI", description: DESCRIPTION }

export default function OtpInputSwiftPage() {
  return (
    <SwiftPage
      item="swift-otp-input"
      web="/docs/components/otp-input"
      title="OTP input"
      description={DESCRIPTION}
      clip={{ name: "otp-input", label: "A wrong code is typed: the boxes shake, empty, and turn red. The right one lights them up one by one, beside a tick.", width: 1206, height: 432 }}
      clipCode={`@State private var code = ""

OTPInput("Login code", code: $code, onVerify: { code in
    try await api.verify(code)
}, onVerified: {
    openApp()
})`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var code = ""

    var body: some View {
        OTPInput("Login code", code: $code, onVerify: { code in
            try await Task.sleep(for: .seconds(1))
            return code == "123456"
        })
    }
}`}
      examples={[
        {
          title: "Check it yourself",
          lead: "Leave onVerify out, and it's only a field. Your own error shows under it.",
          file: "Code.swift",
          code: `@State private var code = ""
@State private var error: String?

OTPInput("Code", code: $code, error: error)
    .onChange(of: code) { error = nil }
Button("Go on") { error = code.count == 6 ? nil : "It has six digits." }`,
        },
        {
          title: "Letters, and another length",
          file: "Invite.swift",
          code: `@State private var code = ""

OTPInput("Invite code", code: $code, length: 8, digitsOnly: false)`,
        },
      ]}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Above the boxes, and the field's name. It comes first, without a name." },
        { name: "code", type: "Binding<String>", default: "–", description: "What's typed." },
        { name: "length", type: "Int", default: "6", description: "How many characters the code has." },
        { name: "digitsOnly", type: "Bool", default: "true", description: "With false, it takes letters too." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the boxes." },
        { name: "error", type: "String?", default: "nil", description: "Your own error. The boxes show as invalid while it's set." },
        { name: "wrongMessage", type: "String", default: "\"That's not the code. Try again.\"", description: "Shown when onVerify says false." },
        { name: "failedMessage", type: "String", default: "\"That didn't go through. Try again.\"", description: "Shown when onVerify throws." },
        { name: "onVerify", type: "((String) async throws -> Bool)?", default: "nil", description: "Checks the full code. true draws the tick, and false shakes and empties the boxes. If it throws, the code stays." },
        { name: "onVerified", type: "() -> Void", default: "{}", description: "Runs once the tick has played. Move on here." },
      ]}
      differences={
        <>
          <li><Code>digitsOnly</Code> takes the place of <Code>pattern</Code>: digits, or letters and digits.</li>
          <li>The keyboard is the phone&apos;s number pad, or a plain one when it takes letters.</li>
        </>
      }
      a11y={
        <>
          <li>It&apos;s one real field under the boxes, so VoiceOver reads one code, not six fields.</li>
          <li>The phone offers the code from the message, and a pasted 123-456 works too.</li>
          <li>Checking, Verified, and an error are all read out, not only shown.</li>
          <li>After a wrong code the keyboard stays up, so you can type straight away.</li>
          <li>A code reads from left to right in every language.</li>
          <li>With Reduce Motion on, nothing shakes and the caret doesn&apos;t blink.</li>
        </>
      }
    />
  )
}
