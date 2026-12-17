import type { Metadata } from "next"
import { EmailsDemo, TagDemo, TopicsDemo } from "@/components/demos/tag-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "What you type closes into a tag. For skills, filters, or the people you invite."

export const metadata: Metadata = { title: "Tag input", description: DESCRIPTION }

export default function TagInputPage() {
  return (
    <ItemPage
      name="tag-input"
      title="Tag input"
      description={DESCRIPTION}
      popup
      lead="Type anything and press Enter: the box comes in around your words. Remove one, and the others slide over."
      preview={<TagDemo />}
      previewCode={`<TagInput
  label="Skills"
  defaultValue={["Figma", "Motion"]}
  suggestions={["Branding", "Figma", "Motion", "React"]}
  placeholder="Add a skill"
/>`}
      previewClassName="min-h-100 items-start"
      install="It lands in components/ily2a/tag-input.tsx, brings the Input for its field, and installs Motion and UI SDK for you."
      usage={`"use client"

import { useState } from "react"
import { TagInput } from "@/components/ily2a/tag-input"

export function Skills() {
  const [skills, setSkills] = useState<string[]>([])
  return (
    <TagInput
      label="Skills"
      name="skills"
      value={skills}
      onValueChange={setSkills}
    />
  )
}`}
      usageLabel="components/skills.tsx"
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "The floating label." },
        { name: "value, defaultValue", type: "string[]", default: "[]", description: "The tags. Pass value with onValueChange to control them." },
        { name: "onValueChange", type: "(tags, details) => void", default: "–", description: "Runs when a tag is added or removed. details.cancel() stops it." },
        { name: "suggestions", type: "string[]", default: "–", description: "Tags to pick from as you type. The ones already picked leave the list." },
        { name: "onlySuggestions", type: "boolean", default: "false", description: "Only takes tags from the suggestions." },
        { name: "validate", type: "(tag) => string | null", default: "–", description: "Return why a tag can't be added. The text stays, with the reason under it." },
        { name: "max", type: "number", default: "–", description: "The most tags it takes." },
        { name: "placeholder", type: "string", default: "–", description: "Shown in the empty field, once the label has moved out of its way." },
        { name: "description, error", type: "ReactNode", default: "–", description: "A line under the field, and your own error, like the server's." },
        { name: "name, form, required, disabled, readOnly", type: "as on an input", default: "–", description: "A form gets one value per tag: read them with formData.getAll(name)." },
        { name: "removeLabel, addedLabel, removedLabel, duplicateLabel", type: "(tag) => string", default: "English", description: "What it says about a tag, in your language." },
        { name: "fullLabel, empty", type: "string, ReactNode", default: "English", description: "Said at the maximum, and shown when nothing matches." },
      ]}
      a11y={
        <>
          <li>Enter, a comma, a semicolon or leaving the field adds what you typed. A pasted list becomes one tag each.</li>
          <li>Backspace in the empty field removes the last tag. The left arrow moves into the tags, and Backspace or Delete removes the one you&apos;re on.</li>
          <li>Screen readers hear each tag as it&apos;s added and removed, and why one wasn&apos;t.</li>
          <li>A tag that&apos;s already there isn&apos;t added twice, whatever its capitals: the first one nudges.</li>
          <li>With suggestions it&apos;s a combobox: the down arrow goes to the list, and Enter picks.</li>
          <li>With reduced motion on, tags come and go at once.</li>
        </>
      }
    >
      <Subsection title="Check each one" lead={<>Return a reason from <Code>validate</Code>, and the text stays in the field to fix. Try a name without an @.</>}>
        <Preview
          label="Emails example"
          code={
            <CodeBlock
              code={`<TagInput
  label="Invite people"
  description="Press Enter or a comma after each one, or paste a list."
  validate={(email) => (/^\\S+@\\S+\\.\\S+$/.test(email) ? null : \`\${email} isn't an email address.\`)}
/>`}
              lang="tsx"
              label="invite.tsx"
            />
          }
        >
          <EmailsDemo />
        </Preview>
      </Subsection>
      <Subsection title="Only from a list" lead={<>With <Code>onlySuggestions</Code>, only what&apos;s in the list goes in. <Code>max</Code> sets how many.</>}>
        <Preview
          label="Topics example"
          className="min-h-100 items-start"
          code={<CodeBlock code={`<TagInput label="Topics" suggestions={topics} onlySuggestions max={3} />`} lang="tsx" label="topics.tsx" />}
        >
          <TopicsDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
