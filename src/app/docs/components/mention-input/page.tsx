import type { Metadata } from "next"
import { MentionInputDemo, MentionSendDemo } from "@/components/demos/mention-input-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A text field where @, /, or any character you choose brings up suggestions, and a pick lands as a chip that moves and deletes as one piece."

export const metadata: Metadata = { title: "Mention input", description: DESCRIPTION }

export default function MentionInputPage() {
  return (
    <ItemPage
      name="mention-input"
      title="Mention input"
      description={DESCRIPTION}
      popup
      lead="For comments, messages, and prompts: @ for people, / for commands, # for channels or files. The list opens at the caret and narrows as you type. For a field that only holds tags, use the Tag input."
      preview={<MentionInputDemo />}
      previewCode={`<MentionInput
  label="Comment"
  placeholder="Type @ to mention someone, or / for a command"
  triggers={[
    {
      char: "@",
      items: [
        { value: "ines", label: "Inès Moreau", description: "Design" },
        { value: "kofi", label: "Kofi Mensah", description: "Engineering" },
      ],
    },
    {
      char: "/",
      type: "command",
      boundary: "start",
      items: [{ value: "status", label: "status", description: "Say you're away or busy" }],
    },
  ]}
/>`}
      install="It lands in components/ily2a/mention-input.tsx, brings the Input for its field, and installs Motion and UI SDK for you."
      usage={`import { MentionInput } from "@/components/ily2a/mention-input"

const people = [
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
]

export default function Page() {
  return (
    <form action="/comments" method="post">
      <MentionInput label="Comment" name="comment" triggers={[{ char: "@", items: people }]} />
    </form>
  )
}`}
      usageLabel="app/comments/page.tsx"
      propsLead={
        <>
          The value is text and chips in one list, like <Code>{`["Ask ", { type: "mention", value: "ines", label: "Inès Moreau" }]`}</Code>. toLabel
          writes it as people read it, toText as <Code>[@Inès Moreau](mention:ines)</Code>, which reads back into chips; both come
          with the component. Also takes UI SDK&apos;s Token Input props: controller, submitShortcut, tokenDeletion, codec, copy…
        </>
      }
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "The floating label." },
        { name: "triggers", type: "MentionTrigger[]", default: "–", description: "Each character that brings up a list: { char, type, items }, and boundary: \"start\" for one that only works at the start, like /." },
        { name: "items", type: "MentionEntry[] | (query) => Promise", default: "–", description: "In a trigger: strings, or { value, label, description, icon, keywords, disabled }, with groups and separators. A function loads them for what's typed after the character." },
        { name: "value", type: "MentionValue", default: "–", description: "Text and chips, with onValueChange. defaultValue only sets where it starts." },
        { name: "name", type: "string", default: "–", description: "Sends the text with its form, chips written as [@label](type:value)." },
        { name: "onSubmit", type: "(value) => void", default: "–", description: "Runs on Enter, unless the list is open. Shift and Enter starts a new line. Without it, Enter sends the form it's in." },
        { name: "placeholder", type: "string", default: "–", description: "Shown in the empty field once the label has moved out of its way." },
        { name: "empty", type: "ReactNode", default: "–", description: "Shown when nothing matches. Without it, the list closes until something does, so an email address doesn't open it." },
        { name: "onSelect", type: "(value, details) => void", default: "–", description: "Runs when a suggestion is picked, before it lands in the text." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the field." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The field shows as invalid while it's set." },
      ]}
      a11y={
        <>
          <li>The field is a multiline text box named by its label. Focus stays in it while the up and down arrows move through the list, Enter or Tab picks, and Escape closes it. Control and Space opens it again, and so does typing the character again.</li>
          <li>Screen readers hear how many suggestions there are once you pause, and each chip reads as its name and its kind, like &quot;Inès Moreau mention&quot;.</li>
          <li>A chip moves and deletes as one piece: the arrows step over it, and Backspace takes it out whole.</li>
          <li>Copy and paste keep the chips, and Control or Command and Z undoes a pick.</li>
          <li>With reduced motion on, the list fades instead of unrolling.</li>
        </>
      }
    >
      <Subsection
        title="Send on Enter"
        lead={<>With onSubmit, Enter sends and Shift and Enter starts a new line. Here # brings up channels, and empty says when nothing matches.</>}
      >
        <Preview
          label="Send on Enter example"
          code={
            <CodeBlock
              code={`const [sent, setSent] = useState("")
const [message] = useState(createTokenInputController)

<MentionInput
  label="Message"
  triggers={[people, { char: "#", type: "channel", items: ["design", "engineering", "general"] }]}
  empty="Nothing matches."
  controller={message}
  onSubmit={(value) => {
    setSent(toLabel(value))
    message.clear()
  }}
/>`}
              lang="tsx"
              label="message.tsx"
            />
          }
        >
          <MentionSendDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
