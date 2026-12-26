import type { Metadata } from "next"
import { HoldButtonDemo, HoldSendDemo, HoldWaitDemo, HoldWideDemo } from "@/components/demos/hold-button-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A button for what can't be undone: it fills while you hold it, and acts once it's full."

export const metadata: Metadata = { title: "Hold to confirm", description: DESCRIPTION }

export default function HoldButtonPage() {
  return (
    <ItemPage
      name="hold-button"
      title="Hold to confirm"
      description={DESCRIPTION}
      lead="Let go early and it empties, with nothing done. A quick press only says to hold. For what needs more words than a button has room for, ask in a Dialog."
      preview={<HoldButtonDemo />}
      previewCode={`<HoldButton onConfirm={remove}>Hold to delete</HoldButton>
<HoldButton variant="primary" onConfirm={pay}>Hold to pay</HoldButton>`}
      install="It lands in components/ily2a/hold-button.tsx, with the Spinner, and installs UI SDK and Motion for you."
      usage={`"use client"

import { HoldButton } from "@/components/ily2a/hold-button"

export function DeleteProject({ id }: { id: string }) {
  return (
    <HoldButton onConfirm={() => fetch(\`/api/projects/\${id}\`, { method: "DELETE" })}>
      Hold to delete
    </HoldButton>
  )
}`}
      usageLabel="components/delete-project.tsx"
      propsLead="It takes a button's own attributes too, like disabled, name, and aria-describedby."
      props={[
        { name: "children", type: "ReactNode", default: "–", description: "What it says. Put the hold in it, like Hold to delete." },
        { name: "onConfirm", type: "() => void | Promise", default: "–", description: "Runs once it's full. Return a promise and it waits, with a spinner, before its tick." },
        { name: "variant", type: '"destructive" | "primary"', default: '"destructive"', description: "Its colour." },
        { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "36, 44, or 56px tall." },
        { name: "seconds", type: "number", default: "1.2", description: "How long to hold it." },
        { name: "hint", type: "string", default: '"Keep holding"', description: "Shown for a moment after a quick press." },
        { name: "againLabel", type: "string", default: '"Press again"', description: "Shown after a press from a screen reader or a voice, which can't hold. The next one confirms." },
        { name: "doneLabel", type: "string", default: '"Confirmed"', description: "What screen readers hear as the tick shows." },
        { name: "className", type: "string", default: "–", description: "For its width, like w-full." },
      ]}
      a11y={
        <>
          <li>With the keyboard, hold Space or Enter. Escape stops it, and so does leaving the button.</li>
          <li>A screen reader or a voice can&apos;t hold, so its first press asks for another, and the second one confirms. That goes for VoiceOver and TalkBack on a phone too.</li>
          <li>On a touch screen, a scroll that starts on the button never fills it, and the phone&apos;s own long-press menu stays closed.</li>
          <li>The fill isn&apos;t the only sign: it ends on a tick, and screen readers hear the hint and the end.</li>
          <li>With reduced motion on, it still fills, as that&apos;s how long is left, but it doesn&apos;t shrink under the finger, and the tick shows at once.</li>
        </>
      }
    >
      <Subsection title="Your own words and time" lead="The hint shows after a quick press. Keep the hold long enough to change your mind in.">
        <Preview
          label="Words and time example"
          code={
            <CodeBlock
              code={`<HoldButton variant="primary" seconds={0.8} hint="A little longer" onConfirm={send}>
  Hold to send
</HoldButton>`}
              lang="tsx"
              label="send.tsx"
            />
          }
        >
          <HoldSendDemo />
        </Preview>
      </Subsection>
      <Subsection
        title="While it works"
        lead={<>Return a promise from <Code>onConfirm</Code> and the tick waits for it. If it fails, the button empties, ready to be held again: say what went wrong yourself, in a Toast.</>}
      >
        <Preview
          label="Waiting example"
          code={
            <CodeBlock
              code={`<HoldButton
  onConfirm={async () => {
    const answer = await fetch("/api/project", { method: "DELETE" })
    if (!answer.ok) throw new Error("The project wasn't deleted.")
  }}
>
  Hold to delete the project
</HoldButton>`}
              lang="tsx"
              label="delete.tsx"
            />
          }
        >
          <HoldWaitDemo />
        </Preview>
      </Subsection>
      <Subsection title="Full width" lead="As wide as what it's in, like a Button at the foot of a Dialog.">
        <Preview
          label="Full width example"
          code={
            <CodeBlock
              code={`<HoldButton size="lg" className="w-full" onConfirm={remove}>
  Hold to delete your account
</HoldButton>`}
              lang="tsx"
              label="account.tsx"
            />
          }
        >
          <HoldWideDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
