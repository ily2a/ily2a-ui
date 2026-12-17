import { CodeBlock } from "@/components/docs/code-block"
import { componentPrompt } from "@/lib/agents"

/** A preview's Agents tab: a prompt that has a coding agent add this component. */
export function AgentPrompt({ name, usage }: { name: string; usage: string }) {
  return <CodeBlock code={componentPrompt(name, usage)} lang="text" label="Prompt" copyLabel="Copy for agents" />
}
