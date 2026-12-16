import type { Metadata } from "next"
import { CommandDemo } from "@/components/demos/command-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"

const DESCRIPTION = "A search over the page, for pages and actions. The highlight glides between results as you go."

export const metadata: Metadata = { title: "Command menu", description: DESCRIPTION }

export default function CommandMenuPage() {
  return (
    <ItemPage
      name="command-menu"
      title="Command menu"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      popup
      lead="This site's search is one: press ⌘K, or Ctrl+K. Skip letters if you like, it only needs them in order."
      preview={<CommandDemo />}
      previewCode={`<CommandMenu>
  <CommandMenuTrigger shortcut="mod+j" render={<Button variant="glass" />}>
    Find anything
    <CommandMenuKeys />
  </CommandMenuTrigger>
  <CommandMenuContent label="Find anything" onAction={(value) => run(value)}>
    <CommandMenuGroup label="Do">
      <CommandMenuItem value="new" icon={<FileIcon />} keywords={["create"]}>New note</CommandMenuItem>
      <CommandMenuItem value="duplicate" icon={<CopyIcon />}>Duplicate note</CommandMenuItem>
    </CommandMenuGroup>
    <CommandMenuGroup label="Go to">
      <CommandMenuItem value="home" icon={<HomeIcon />} hint="Page">Home</CommandMenuItem>
    </CommandMenuGroup>
  </CommandMenuContent>
</CommandMenu>`}
      install="It lands in components/ily2a/command-menu.tsx and installs UI SDK for you. The trigger takes any button."
      usage={`"use client"

import { Button } from "@/components/ily2a/button"
import {
  CommandMenu,
  CommandMenuContent,
  CommandMenuItem,
  CommandMenuKeys,
  CommandMenuTrigger,
} from "@/components/ily2a/command-menu"

export function Search() {
  return (
    <CommandMenu>
      <CommandMenuTrigger render={<Button variant="glass" />}>
        Search
        <CommandMenuKeys />
      </CommandMenuTrigger>
      <CommandMenuContent label="Search the app">
        <CommandMenuItem value="new" onSelect={() => createNote()}>New note</CommandMenuItem>
        <CommandMenuItem value="settings" render={<a href="/settings" />}>Settings</CommandMenuItem>
      </CommandMenuContent>
    </CommandMenu>
  )
}`}
      usageLabel="components/search.tsx"
      propsLead="These go on CommandMenuItem. Every part takes the props of the UI SDK Command or Dialog part it's built on."
      props={[
        { name: "value", type: "string", default: "–", description: "Names the item, and reaches the content's onAction when it's picked. Keep it unique." },
        { name: "icon", type: "ReactNode", default: "–", description: "An icon before the label." },
        { name: "hint", type: "ReactNode", default: "–", description: "A quiet word at the end of the row, like where it leads." },
        { name: "keywords", type: "string[]", default: "–", description: "Other words that should find it." },
        { name: "shortcut", type: "string", default: "–", description: 'Keys that run it while the menu is open, shown at the end, like "mod+d".' },
        { name: "onSelect", type: "(event) => void", default: "–", description: "Runs when it's picked. The menu closes after, unless you call event.preventDefault()." },
        { name: "render", type: "ReactElement", default: "–", description: "Your link, for an item that goes somewhere. Enter follows it." },
      ]}
      a11y={
        <>
          <li>The WAI-ARIA combobox pattern: focus stays in the search while the arrow keys move through the results and Enter picks one.</li>
          <li>Escape clears the search, then closes the menu and gives focus back.</li>
          <li>Screen readers hear how many results are left as you type.</li>
          <li>With reduced motion on, the highlight moves without gliding.</li>
        </>
      }
    >
      <Subsection title="The keys" lead="⌘K on a Mac and Ctrl+K elsewhere. Change them with shortcut on the trigger, and CommandMenuKeys follows.">
        <CodeBlock
          code={`<CommandMenuTrigger shortcut="mod+p" render={<Button variant="glass" />}>
  Search
  <CommandMenuKeys />
</CommandMenuTrigger>`}
          lang="tsx"
          label="components/search.tsx"
        />
      </Subsection>
      <Subsection title="Results from your server" lead="Turn the filter off and render what came back.">
        <CodeBlock
          code={`<CommandMenuContent label="Search notes" filter={false} onQueryChange={setQuery}>
  {notes.map((note) => (
    <CommandMenuItem key={note.id} value={note.id} render={<a href={note.url} />}>
      {note.title}
    </CommandMenuItem>
  ))}
</CommandMenuContent>`}
          lang="tsx"
          label="components/search.tsx"
        />
      </Subsection>
    </ItemPage>
  )
}
