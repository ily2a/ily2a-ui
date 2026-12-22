import type { Metadata } from "next"
import { SearchDemo, SearchMenuDemo } from "@/components/demos/search-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { SearchBar } from "@/registry/search-bar/search-bar"

const DESCRIPTION = "A search to type in, or a button that looks like one and opens a command menu. Three heights, as wide as you give it."

export const metadata: Metadata = { title: "Search bar", description: DESCRIPTION }

const CODE = {
  menu: `import { CommandMenu, CommandMenuContent, CommandMenuKeys, CommandMenuTrigger } from "@/components/ily2a/command-menu"
import { SearchBarButton } from "@/components/ily2a/search-bar"

<CommandMenu>
  <CommandMenuTrigger render={<SearchBarButton />}>
    Find anything
    <CommandMenuKeys />
  </CommandMenuTrigger>
  <CommandMenuContent label="Find anything">…</CommandMenuContent>
</CommandMenu>`,
  sizes: `<SearchBar size="sm" label="Search" />
<SearchBar label="Search" />
<SearchBar size="lg" label="Search" />`,
  states: `<SearchBar label="Search" />
<SearchBar label="Search" defaultValue="black hole" />
<SearchBar label="Search" disabled />`,
  form: `<search>
  <form action="/search">
    <SearchBar label="Search the shop" name="q" />
  </form>
</search>`,
}

const SIZES = [["sm", "36px"], ["default", "44px"], ["lg", "56px"]] as const

export default function SearchBarPage() {
  return (
    <ItemPage
      name="search-bar"
      title="Search bar"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="The glass leans in when you point at the bar or type in it. The ✕ shows once there's something to clear. For a field with a prefix or a button inside it, like https:// and Copy, use the Input group."
      preview={<SearchDemo />}
      previewCode={`const [query, setQuery] = useState("")

<SearchBar
  label="Search the components"
  value={query}
  onValueChange={(value) => setQuery(value)}
/>`}
      install="It lands in components/ily2a/search-bar.tsx and installs UI SDK for you."
      usage={`"use client"

import { useState } from "react"
import { SearchBar } from "@/components/ily2a/search-bar"

export function People({ names }: { names: string[] }) {
  const [query, setQuery] = useState("")
  const found = names.filter((name) => name.toLowerCase().includes(query.toLowerCase()))

  return (
    <search>
      <SearchBar label="Search people" value={query} onValueChange={(value) => setQuery(value)} />
      <ul>
        {found.map((name) => <li key={name}>{name}</li>)}
      </ul>
    </search>
  )
}`}
      usageLabel="components/people.tsx"
      propsLead="SearchBar also takes every native input prop. SearchBarButton takes size, className and every button prop."
      props={[
        { name: "label", type: "string", default: "–", description: "Names the search for screen readers, and is its placeholder unless you write one. Required." },
        { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "36, 44 or 56px tall. The width is its container's." },
        { name: "value", type: "string", default: "–", description: "The text, when you hold it yourself. Use defaultValue to only set where it starts." },
        { name: "onValueChange", type: "(value, details) => void", default: "–", description: "Runs on every change, the ✕ included." },
        { name: "clearLabel", type: "string", default: '"Clear search"', description: "Names the ✕ for screen readers." },
      ]}
      a11y={
        <>
          <li>A native search field: phones show a search key on the keyboard.</li>
          <li>Escape empties it, like the ✕, and the focus stays in the field.</li>
          <li>Wrap it in &lt;search&gt; so screen readers can jump to it, and say how many results are left in a role=&quot;status&quot;.</li>
          <li>With reduced motion on, the glass only changes colour.</li>
        </>
      }
    >
      <Subsection title="Open a command menu" lead="SearchBarButton has the same look, but it's a button. Give it to the command menu's trigger, and its shortcut sits at the end. The search at the top of this site is one.">
        <Preview label="Command menu example" code={<CodeBlock code={CODE.menu} lang="tsx" label="components/search.tsx" />}>
          <SearchMenuDemo />
        </Preview>
      </Subsection>
      <Subsection title="Sizes" lead="The size is the height. The width always comes from the container, so put it in a narrower one or pass a max-w class.">
        <Preview label="Sizes example" code={<CodeBlock code={CODE.sizes} lang="tsx" label="sizes.tsx" />}>
          <div className="flex w-full max-w-90 flex-col gap-4">
            {SIZES.map(([size, height]) => (
              <SearchBar key={size} size={size} label={`Search, ${size}`} placeholder={`${size}, ${height}`} />
            ))}
          </div>
        </Preview>
      </Subsection>
      <Subsection title="States" lead="Empty, with something in it, and disabled. Hover, focus and the ✕ are live, so try them.">
        <Preview label="States example" code={<CodeBlock code={CODE.states} lang="tsx" label="states.tsx" />}>
          <div className="flex w-full max-w-90 flex-col gap-4">
            <SearchBar label="Search" />
            <SearchBar label="Search, filled" defaultValue="black hole" />
            <SearchBar label="Search, disabled" placeholder="Search" disabled />
          </div>
        </Preview>
      </Subsection>
      <Subsection title="Search on Enter" lead="Give it a name and put it in a form. Enter sends it to your results page, with no JavaScript of your own.">
        <CodeBlock code={CODE.form} lang="tsx" label="components/shop-search.tsx" />
      </Subsection>
    </ItemPage>
  )
}
