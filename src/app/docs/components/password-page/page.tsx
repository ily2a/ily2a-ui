import type { Metadata } from "next"
import { PasswordDemo } from "@/components/demos/password-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Lead, Subsection } from "@/components/docs/doc-page"

const DESCRIPTION = "ily2a.net's page for private projects: a password field under a lock, which shakes when the password is wrong."

export const metadata: Metadata = { title: "Password page", description: DESCRIPTION }

export default function PasswordPagePage() {
  return (
    <ItemPage
      name="password-page"
      title="Password page"
      description={DESCRIPTION}
      tags={["Motion 15", "shadcn registry"]}
      lead="It asks and shows the answer. Your server checks the password and keeps the project back until it's right."
      preview={<PasswordDemo />}
      previewCode={`<PasswordPage onUnlock={unlock} onUnlocked={() => router.refresh()} />`}
      install="It lands in components/ily2a/password-page.tsx, brings the Input and the Button along and installs Motion for you."
      usage={`"use client"

import { useRouter } from "next/navigation"
import { PasswordPage } from "@/components/ily2a/password-page"
import { unlock } from "./actions"

export function Locked() {
  const router = useRouter()
  return (
    <PasswordPage onUnlock={unlock} onUnlocked={() => router.refresh()}>
      No password? <a href="mailto:you@example.com">Ask me</a>
    </PasswordPage>
  )
}`}
      usageLabel="app/work/secret/locked.tsx"
      props={[
        { name: "onUnlock", type: "(password) => Promise", default: "–", description: 'Checks the password on your server. true unlocks, false is wrong, "limited" means too many tries. If it throws, failedMessage shows.' },
        { name: "onUnlocked", type: "() => void", default: "–", description: "Runs once the tick has played. Load the real page here." },
        { name: "title", type: "ReactNode", default: '"This one\'s locked."', description: "The heading." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the title." },
        { name: "label", type: "ReactNode", default: '"Got the password?"', description: "The field's label." },
        { name: "submitLabel", type: "ReactNode", default: '"Unlock"', description: "The button. checkingLabel is what it says while it checks." },
        { name: "wrongMessage", type: "ReactNode", default: '"Wrong password. Try again."', description: "Under the field after false. limitedMessage and failedMessage are the other two." },
        { name: "background", type: "ReactNode", default: "–", description: "Fills the page behind the form, like a picture or a canvas." },
        { name: "children", type: "ReactNode", default: "–", description: "Under the form, like a way to ask you for the password." },
        { name: "headingLevel", type: "1 to 4", default: "1", description: "The title's heading level." },
      ]}
      a11y={
        <>
          <li>A wrong password is announced, the field empties and focus goes back to it.</li>
          <li>While it checks, the field locks and keeps the focus. The caret stays, and typing waits.</li>
          <li>The field keeps its show and hide toggle and its Caps Lock warning.</li>
          <li>Opening is announced too, since the tick is only a picture.</li>
          <li>With reduced motion on, the lock doesn&apos;t shake and the tick appears without drawing.</li>
        </>
      }
    >
      <Subsection
        title="Keep the project on the server"
        lead="The lock is only as good as what's behind it: anything you send to the browser can be read, whatever covers it. So the page checks a cookie and sends the project or the lock, never both."
      >
        <CodeBlock
          code={`import "server-only"
import { createHash, createHmac, timingSafeEqual } from "node:crypto"

// WORK_PASSWORD is in your host's environment variables, never in the code.
const secret = () => {
  const password = process.env.WORK_PASSWORD
  if (!password) throw new Error("WORK_PASSWORD is missing")
  return password
}
const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest())

export const isPassword = (guess: string) => same(guess, secret())
export const workToken = () => createHmac("sha256", secret()).update("work").digest("hex")
export const isUnlocked = (token: string | undefined) => same(token ?? "", workToken())`}
          lang="tsx"
          label="lib/work-lock.ts"
        />
        <CodeBlock
          code={`"use server"

import { cookies } from "next/headers"
import { isPassword, workToken } from "@/lib/work-lock"

export async function unlock(password: string) {
  if (!isPassword(String(password))) return false
  const jar = await cookies()
  jar.set("work", workToken(), { httpOnly: true, secure: true, sameSite: "lax", path: "/work" })
  return true
}`}
          lang="tsx"
          label="app/work/secret/actions.ts"
        />
        <CodeBlock
          code={`import { cookies } from "next/headers"
import { isUnlocked } from "@/lib/work-lock"
import { CaseStudy } from "./case-study"
import { Locked } from "./locked"

export default async function Page() {
  const jar = await cookies()
  return isUnlocked(jar.get("work")?.value) ? <CaseStudy /> : <Locked />
}`}
          lang="tsx"
          label="app/work/secret/page.tsx"
        />
        <Lead>
          Pictures in your public folder still open for anyone with their address. And a short password can be guessed by
          trying: count the tries on your server, and return &quot;limited&quot; after a few.
        </Lead>
      </Subsection>
    </ItemPage>
  )
}
