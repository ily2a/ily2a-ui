import type { Metadata } from "next"
import Link from "next/link"
import { CodeBlock } from "@/components/docs/code-block"
import { Bullets, Code, DocPage, Lead, Section, Step, Steps } from "@/components/docs/doc-page"
import { AGENT_PROMPT, REGISTRY_ADD } from "@/lib/agents"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"
import { TextLink } from "@/registry/text-link/text-link"

const DESCRIPTION = "Let your coding agent do the setup. Paste it one line, or give it the shadcn MCP server to browse and install by name."

export const metadata: Metadata = { title: "Agents", description: DESCRIPTION }

const SECTIONS: TocItem[] = [
  { id: "paste-a-prompt", title: "Paste a prompt" },
  { id: "one-component", title: "One component" },
  { id: "mcp-server", title: "MCP server" },
  { id: "llms-txt", title: "llms.txt" },
  { id: "markdown", title: "Markdown" },
]

export default function AgentsPage() {
  return (
    <DocPage group="Getting started" title="Agents" description={DESCRIPTION} sections={SECTIONS}>
      <Section id="paste-a-prompt" title="Paste a prompt">
        <Lead>
          Works in any agent that can open a web page and run commands, like Claude Code, Grok Build, or Codex. It checks
          your app and its theme, then asks which components you want.
        </Lead>
        <CodeBlock code={AGENT_PROMPT} lang="text" label="Prompt" />
        <Lead>Know what you want already? Say so.</Lead>
        <CodeBlock code={`${AGENT_PROMPT}, then add the dialog and the toast`} lang="text" label="Prompt" />
      </Section>

      <Section id="one-component" title="One component">
        <Lead>
          Every component&apos;s preview has an Agents tab, next to its code, with a prompt to copy: the install
          command, an example, a link to the props, and the CSS line to move for popups. See it on the{" "}
          <TextLink variant="content" render={<Link href="/docs/components/dialog" />}>Dialog</TextLink>.
        </Lead>
        <Lead>
          The SwiftUI pages have one too. It tells your agent to check your app&apos;s iOS version first, like on the{" "}
          <TextLink variant="content" render={<Link href="/docs/components/dialog/swiftui" />}>Dialog for SwiftUI</TextLink>.
        </Lead>
      </Section>

      <Section id="mcp-server" title="MCP server">
        <Lead>
          shadcn&apos;s MCP server reads any shadcn registry, this one included. Your agent can then search the
          components and install them when you ask.
        </Lead>
        <Steps>
          <Step n={1} title="Add the registry">
            <Lead>Once per app. The server only searches the registries your app lists. It needs a <Code>components.json</Code>: run <Code>npx shadcn@latest init</Code> first if there isn&apos;t one.</Lead>
            <CodeBlock code={REGISTRY_ADD} lang="bash" label="Terminal" />
          </Step>
          <Step n={2} title="Add the server">
            <Lead>For Claude Code. For another agent, swap <Code>claude</Code> for <Code>vscode</Code>, <Code>codex</Code>, <Code>opencode</Code>, or <Code>cursor</Code>, which is still the word for Grok Build here.</Lead>
            <CodeBlock code="npx shadcn@latest mcp init --client claude" lang="bash" label="Terminal" />
          </Step>
          <Step n={3} title="Ask for it">
            <Lead>Restart your agent so it picks the server up, then ask in your own words.</Lead>
            <CodeBlock code="Add the ily2a slider to the settings page" lang="text" label="Prompt" />
          </Step>
        </Steps>
      </Section>

      <Section id="llms-txt" title="llms.txt">
        <Lead>
          What the prompt points at: the library on{" "}
          {/* eslint-disable-next-line jsx-a11y/anchor-has-content -- TextLink fills the link with its children */}
          <TextLink variant="content" render={<a href="/llms.txt" />}>one plain page</TextLink>, written for agents.
        </Lead>
        <Bullets>
          <li>The setup, step by step.</li>
          <li>Every component: its install name, what it does, and where its docs are.</li>
          <li>The same for SwiftUI, in its own part.</li>
          <li>House rules, like asking before they overwrite a component you changed.</li>
        </Bullets>
      </Section>

      <Section id="markdown" title="Markdown">
        <Lead>
          Every docs page comes as Markdown too: add <Code>.md</Code> to its address, like{" "}
          {/* eslint-disable-next-line jsx-a11y/anchor-has-content -- TextLink fills the link with its children */}
          <TextLink variant="content" render={<a href="/docs/components/dialog.md" />}>dialog.md</TextLink>. The Copy
          page button beside each title copies it, to paste in a chat.
        </Lead>
        <Bullets>
          <li>The words, the code, and the props. The live demos stay on the page, but their code is there.</li>
          <li>
            {/* eslint-disable-next-line jsx-a11y/anchor-has-content -- TextLink fills the link with its children */}
            <TextLink variant="content" render={<a href="/llms-full.txt" />}>llms-full.txt</TextLink> has every page in
            one file, for an agent that reads the whole library at once.
          </li>
        </Bullets>
      </Section>
    </DocPage>
  )
}
