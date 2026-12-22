import type { Metadata } from "next"
import { FileTreeDemo } from "@/components/demos/file-tree-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"

const DESCRIPTION = "Folders and files from a list of paths. Folders open by their height, and the arrow keys move through it all from one tab stop."

export const metadata: Metadata = { title: "File tree", description: DESCRIPTION }

export default function FileTreePage() {
  return (
    <ItemPage
      name="file-tree"
      title="File tree"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For a project's files, or any pages that nest. For an app's main pages, use the Sidebar."
      preview={<FileTreeDemo />}
      previewCode={`<FileTree
  aria-label="Project"
  paths={["app/layout.tsx", "app/page.tsx", "components/ily2a/button.tsx", "lib/utils.ts", "package.json"]}
  defaultExpanded={["app"]}
  defaultValue="app/page.tsx"
  activation="automatic"
  onValueChange={(file) => setFile(file)}
/>`}
      install="It lands in components/ily2a/file-tree.tsx and installs UI SDK for you."
      usage={`import { FileTree } from "@/components/ily2a/file-tree"

export function ProjectFiles() {
  return (
    <FileTree
      aria-label="Project"
      paths={["app/layout.tsx", "app/page.tsx", "components/ily2a/button.tsx", "package.json"]}
      defaultExpanded={["app"]}
    />
  )
}`}
      usageLabel="components/project-files.tsx"
      propsLead="FileTree takes the props of UI SDK's Tree too, like onAction, which runs when a file is opened with Enter or a click, and expandOnPress."
      props={[
        { name: "aria-label", type: "string", default: "–", description: "Names the tree, like \"Project\". Required." },
        { name: "paths", type: "string[]", default: "–", description: "Files as paths. Folders come first, and a path ending in / is an empty folder." },
        { name: "items", type: "FileTreeItem[]", default: "–", description: "Or the files as data: a value, a label, an href, and children for a folder." },
        { name: "defaultExpanded", type: "string[]", default: "[]", description: "The folders open at first, by their paths." },
        { name: "value", type: "string | null", default: "–", description: "The picked file. Pass it with onValueChange to control it, or defaultValue to start with one." },
        { name: "activation", type: '"automatic" | "manual"', default: '"manual"', description: "\"automatic\" picks a file as the arrow keys reach it." },
        { name: "mode", type: '"single" | "multiple" | "none"', default: '"single"', description: "How many can be picked. \"none\" for a tree of links." },
        { name: "current", type: "string | null", default: "–", description: "The value of the page you're on. Its folders open, and it's marked." },
        { name: "link", type: "ComponentType", default: "–", description: "Your router's link, like Next's Link, for items with an href." },
      ]}
      a11y={
        <>
          <li>It&apos;s a tree with one tab stop. Up and Down move between the rows that show, Right opens a folder or goes into it, and Left closes it or goes to the folder it&apos;s in.</li>
          <li>Home and End go to the first and last rows, * opens every folder beside the one you&apos;re on, and typing a name goes to it.</li>
          <li>Each folder says whether it&apos;s open. Enter opens a file, or follows its link.</li>
          <li>In Windows High Contrast the picked file and the current page take the system&apos;s highlight. With reduced motion on, folders open without sliding.</li>
        </>
      }
    >
      <Subsection
        title="Links"
        lead={<>Give items an <Code>href</Code> and <Code>mode=&quot;none&quot;</Code>, and it&apos;s a nav of pages that nest. <Code>current</Code> marks the page you&apos;re on and opens its folders.</>}
      >
        <CodeBlock
          code={`"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { FileTree, type FileTreeItem } from "@/components/ily2a/file-tree"

const PAGES: FileTreeItem[] = [
  {
    value: "guides",
    label: "Guides",
    children: [
      { value: "/guides/setup", label: "Setup", href: "/guides/setup" },
      { value: "/guides/theming", label: "Theming", href: "/guides/theming" },
    ],
  },
  { value: "/changelog", label: "Changelog", href: "/changelog" },
]

export function DocsTree() {
  const pathname = usePathname()
  return <FileTree aria-label="Docs" items={PAGES} link={Link} mode="none" current={pathname} />
}`}
          lang="tsx"
          label="components/docs-tree.tsx"
        />
      </Subsection>
    </ItemPage>
  )
}
