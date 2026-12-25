import type { Metadata } from "next"
import { OTPDemo } from "@/components/demos/otp-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { OTPInput } from "@/registry/otp-input/otp-input"

const DESCRIPTION = "The boxes for a login code. They shake when it's wrong, and show a tick when it's right."

export const metadata: Metadata = { title: "OTP input", description: DESCRIPTION }

export default function OTPInputPage() {
  return (
    <ItemPage
      name="otp-input"
      title="OTP input"
      description={DESCRIPTION}
      lead="It checks itself as soon as the last box fills, so there's no button to press. Pasting a whole code works, dashes and all."
      preview={<OTPDemo />}
      previewCode={`<OTPInput
  label="The code we sent you"
  onVerify={(code) => checkCode(code)}
  onVerified={() => router.push("/home")}
/>`}
      install="It lands in components/ily2a/otp-input.tsx, brings the Spinner, and installs Motion and UI SDK for you."
      usage={`"use client"

import { OTPInput } from "@/components/ily2a/otp-input"

export function SignInCode() {
  return (
    <OTPInput
      label="The code we sent you"
      onVerify={async (code) => {
        const response = await fetch("/api/code", { method: "POST", body: code })
        if (response.status === 401) return false
        if (!response.ok) throw new Error("Try again")
        return true
      }}
      onVerified={() => location.assign("/home")}
    />
  )
}`}
      usageLabel="components/sign-in-code.tsx"
      propsLead={<>Also takes UI SDK&apos;s OTP Input props: name, defaultValue, onValueChange, disabled, required…</>}
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "Above the boxes. Clicking it puts the caret in them." },
        { name: "length", type: "number", default: "6", description: "How many characters the code has." },
        { name: "onVerify", type: "(code) => Promise<boolean>", default: "–", description: "Checks the full code. true draws the tick, false shakes and empties the boxes. If it throws, the code stays so you can try again." },
        { name: "onVerified", type: "() => void", default: "–", description: "Runs once the tick has played." },
        { name: "pattern", type: '"digits" | "letters" | "alphanumeric" | RegExp', default: '"digits"', description: "What it takes. Anything else is ignored as you type or paste." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the boxes." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, for a code a form sends. The boxes show as invalid while it's set." },
        { name: "wrongMessage", type: "ReactNode", default: '"That\'s not the code. Try again."', description: "Shown when onVerify says false." },
        { name: "failedMessage", type: "ReactNode", default: '"That didn\'t go through. Try again."', description: "Shown when onVerify throws." },
      ]}
      a11y={
        <>
          <li>One real field under the boxes, so screen readers read one code, not six fields.</li>
          <li>Phones offer the code from the message, and password managers fill it.</li>
          <li>Checking, wrong and right are all said out loud, not only shown.</li>
          <li>Focus stays in the field after a wrong code, so you can type straight away.</li>
          <li>A code reads from left to right in every language.</li>
          <li>With reduced motion on, nothing shakes and the caret doesn&apos;t blink.</li>
        </>
      }
    >
      <Subsection title="In a form" lead="Leave onVerify out and give it a name. It submits like any field, and blocks the form while it's too short.">
        <Preview
          label="Form example"
          className="flex-col gap-6"
          code={
            <CodeBlock
              code={`<OTPInput label="PIN" name="pin" length={4} required />
<OTPInput label="Invite" name="invite" length={5} pattern="alphanumeric" defaultValue="PIG30" error="This one's been used." />`}
              lang="tsx"
              label="app/join/page.tsx"
            />
          }
        >
          <OTPInput label="PIN" name="pin" length={4} />
          <OTPInput label="Invite" name="invite" length={5} pattern="alphanumeric" defaultValue="PIG30" error="This one's been used." />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
