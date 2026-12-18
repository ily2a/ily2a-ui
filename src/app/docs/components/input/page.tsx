import type { Metadata } from "next"
import { Input, InputClear, PasswordInput } from "@/registry/input/input"
import { AgentPrompt } from "@/components/docs/agent-prompt"
import { CodeBlock } from "@/components/docs/code-block"
import { A11yList, REGISTRY_CONFIG, Tags } from "@/components/docs/component-page"
import { DocPage, Lead, Section, Subsection } from "@/components/docs/doc-page"
import { CloseIcon } from "@/components/docs/icons"
import { Preview } from "@/components/docs/preview"
import { PropsTable, type PropRow } from "@/components/docs/props-table"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"
import { ValidationDemo } from "./demos"

const DESCRIPTION =
  "ily2a.net's text field: a label that floats into a notch in the outline, and a password field that shows and hides. Built on UI SDK and Motion, coloured by your app's theme."

export const metadata: Metadata = { title: "Input", description: DESCRIPTION }

const SECTIONS: TocItem[] = [
  { id: "installation", title: "Installation" },
  { id: "usage", title: "Usage" },
  { id: "examples", title: "Examples" },
  { id: "api-reference", title: "API reference" },
  { id: "theming", title: "Theming" },
  { id: "accessibility", title: "Accessibility" },
]

const SHARED: PropRow[] = [
  { name: "label", type: "ReactNode", default: "–", description: "The floating label. It sits in the field, and moves into the outline on focus or once there's text." },
  { name: "description", type: "ReactNode", default: "–", description: "A line under the field." },
  { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The field shows as invalid while it's set." },
]

const INPUT_PROPS: PropRow[] = [
  ...SHARED,
  { name: "end", type: "ReactNode", default: "–", description: "Something at the end of the field, like an InputButton. It gets 44px." },
]

const PASSWORD_PROPS: PropRow[] = [
  ...SHARED,
  { name: "toggleLabel", type: "string", default: '"Show password"', description: "The toggle's name. It keeps it while the password shows: aria-pressed says which." },
  { name: "capsLockWarning", type: "ReactNode | false", default: '"Caps Lock is on."', description: "Shown under the field while Caps Lock is on and the field has focus. false turns it off." },
]

const CODE = {
  install: "npx shadcn add @ily2a/input",
  usage: `import { Input } from "@/components/ily2a/input"

export default function Page() {
  return <Input label="Email" name="email" type="email" autoComplete="email" />
}`,
  // Both fields, so an agent knows the password one is there.
  agents: `import { Input, PasswordInput } from "@/components/ily2a/input"

export default function Page() {
  return (
    <form className="flex flex-col gap-4">
      <Input label="Email" name="email" type="email" autoComplete="email" />
      <PasswordInput label="Password" name="password" autoComplete="current-password" />
    </form>
  )
}`,
  hero: `<Input label="Email" type="email" />
<PasswordInput label="Got the password?" />`,
  password: `import { PasswordInput } from "@/components/ily2a/input"

<PasswordInput label="Password" name="password" autoComplete="new-password" />`,
  end: `import { Input, InputClear } from "@/components/ily2a/input"

<Input
  label="Search"
  type="search"
  end={
    <InputClear aria-label="Clear search">
      <CloseIcon />
    </InputClear>
  }
/>`,
  error: `<Input
  label="Email"
  defaultValue="hi@ily2a.net"
  error="That email is already in use."
/>`,
  validation: `<form onSubmit={subscribe}>
  <Input label="Email" name="email" type="email" required />
  <Button type="submit">Subscribe</Button>
</form>`,
  disabled: `<Input label="Email" defaultValue="hi@ily2a.net" disabled />
<PasswordInput label="Password" defaultValue="hunter22" disabled />`,
  theme: `:root {
  --field: var(--card);
  --field-border: var(--border);
  --field-border-focus: var(--ring);
}`,
}

export default function InputPage() {
  return (
    <DocPage
      group="Components"
      title="Input"
      description={DESCRIPTION}
      sections={SECTIONS}
      intro={<Tags tags={["UI SDK", "Motion 15", "shadcn registry"]} />}
    >
      <Preview label="Input preview" className="min-h-70" code={<CodeBlock code={CODE.hero} lang="tsx" label="page.tsx" />} agents={<AgentPrompt name="input" usage={CODE.agents} />}>
        <div className="flex w-full max-w-90 flex-col gap-4">
          <Input label="Email" type="email" autoComplete="email" />
          <PasswordInput label="Got the password?" autoComplete="off" />
        </div>
      </Preview>

      <Section id="installation" title="Installation">
        <Lead>Add the @ily2a registry to your components.json once, if you haven&apos;t yet.</Lead>
        <CodeBlock code={REGISTRY_CONFIG} lang="json" label="components.json" />
        <Lead>
          Then add the input. It lands in components/ily2a/input.tsx, beside your own components/ui, and installs Motion
          and UI SDK for you.
        </Lead>
        <CodeBlock code={CODE.install} lang="bash" label="Terminal" />
      </Section>

      <Section id="usage" title="Usage">
        <CodeBlock code={CODE.usage} lang="tsx" label="app/page.tsx" />
      </Section>

      <Section id="examples" title="Examples">
        <Subsection
          title="Password"
          lead="The same field with a toggle that shows and hides what's typed. It keeps the caret where it was, hides the password again when the form submits, and says so under the field while Caps Lock is on."
        >
          <Preview label="Password example" code={<CodeBlock code={CODE.password} lang="tsx" label="sign-up.tsx" />}>
            <PasswordInput label="Password" autoComplete="new-password" className="w-full max-w-90" />
          </Preview>
        </Subsection>

        <Subsection title="Something at the end" lead="end holds an icon or a button, and the text stops short of it. InputClear empties the field and puts focus back in it; it shows only while there's text, and Escape does the same. For anything else, InputButton is the same boxless icon button. For a prefix in the frame, like https://, use the Input group.">
          <Preview label="End example" code={<CodeBlock code={CODE.end} lang="tsx" label="search.tsx" />}>
            <Input
              label="Search"
              type="search"
              className="w-full max-w-90"
              end={
                <InputClear aria-label="Clear search">
                  <CloseIcon />
                </InputClear>
              }
            />
          </Preview>
        </Subsection>

        <Subsection
          title="Your own error"
          lead="Pass error when your code decides, like a server that says no. The outline and the label turn --destructive and the message describes the field. Clear it once the visitor edits."
        >
          <Preview label="Error example" code={<CodeBlock code={CODE.error} lang="tsx" label="sign-up.tsx" />}>
            <Input label="Email" defaultValue="hi@ily2a.net" error="That email is already in use." className="w-full max-w-90" />
          </Preview>
        </Subsection>

        <Subsection
          title="The browser's checks"
          lead="required, type and pattern work as they do on any input. Errors show after a submit, in the page instead of the browser's bubble, and follow the value from then on. Try Subscribe empty."
        >
          <Preview label="Validation example" code={<CodeBlock code={CODE.validation} lang="tsx" label="newsletter.tsx" />}>
            <ValidationDemo />
          </Preview>
        </Subsection>

        <Subsection
          title="Disabled"
          lead="The whole field dims to half and can't be focused, and the form leaves its value out. On a password field the toggle goes with it."
        >
          <Preview label="Disabled example" code={<CodeBlock code={CODE.disabled} lang="tsx" label="settings.tsx" />}>
            <div className="flex w-full max-w-90 flex-col gap-4">
              <Input label="Email" defaultValue="hi@ily2a.net" disabled />
              <PasswordInput label="Password" defaultValue="hunter22" disabled />
            </div>
          </Preview>
        </Subsection>

        <Subsection
          title="Autofill"
          lead="When the browser fills a saved email or password, the field keeps its own fill and text colours instead of the browser's, and the label moves up out of the way, even before the browser hands the page the value."
        />
      </Section>

      <Section id="api-reference" title="API reference">
        <Subsection title="Input" lead="Also takes every UI SDK Input prop (value, defaultValue, onValueChange…) and native input prop (type, name, required…).">
          <PropsTable rows={INPUT_PROPS} />
        </Subsection>
        <Subsection
          title="InputClear"
          lead="A button for end that empties the field and returns focus to it. It renders only while the field holds text, and Escape in a filled field clears it too. Give it an aria-label."
        />
        <Subsection
          title="InputButton"
          lead="A native <button> for end, styled like the password toggle: the icon alone, lighter on hover, a 44px tap area. type defaults to button so it never submits the form. Give it an aria-label."
        />
        <Subsection title="PasswordInput" lead="Also takes UI SDK's Password Input props: value, onValueChange, visible, autoComplete, name, required…">
          <PropsTable rows={PASSWORD_PROPS} />
        </Subsection>
      </Section>

      <Section id="theming" title="Theming">
        <Lead>
          It reads your shadcn theme: foreground, muted-foreground, primary, destructive and your --radius. Three roles
          shadcn has no name for install into your :root, mixed from --primary and --input: the fill, the outline, and
          the outline on focus. Override them there.
        </Lead>
        <CodeBlock code={CODE.theme} lang="css" label="globals.css" />
      </Section>

      <Section id="accessibility" title="Accessibility">
        <A11yList>
          <li>A native &lt;input&gt; named by its &lt;label&gt;; clicking the label focuses it.</li>
          <li>The description and any error describe the field, and an invalid field has aria-invalid.</li>
          <li>Your own error is announced when it appears.</li>
          <li>The password toggle is a button named &quot;Show password&quot;; aria-pressed says whether it&apos;s showing. Its tap area is 44px.</li>
          <li>The Caps Lock warning is announced when it appears.</li>
          <li>With reduced motion on, the label moves without animating.</li>
          <li>The text is 16px, so iOS doesn&apos;t zoom the page when the field takes focus.</li>
        </A11yList>
      </Section>
    </DocPage>
  )
}
