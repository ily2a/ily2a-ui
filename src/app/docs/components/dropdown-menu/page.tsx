import type { Metadata } from "next"
import { MenuDemo, SettingsMenuDemo } from "@/components/demos/menu-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A menu that grows out of its button, with icons, submenus, and settings that tick themselves."

export const metadata: Metadata = { title: "Dropdown menu", description: DESCRIPTION }

export default function DropdownMenuPage() {
  return (
    <ItemPage
      name="dropdown-menu"
      title="Dropdown menu"
      description={DESCRIPTION}
      popup
      lead="For actions. To pick a value in a form, use the Select. To open this menu with a right-click, use the Context menu."
      preview={<MenuDemo />}
      previewCode={`<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="glass" />}>Project</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem icon={<EditIcon />}>Rename</DropdownMenuItem>
    <DropdownMenuItem icon={<CopyIcon />}>Duplicate</DropdownMenuItem>
    <DropdownMenuSub>
      <DropdownMenuSubTrigger icon={<ShareIcon />}>Share</DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuItem>Copy the link</DropdownMenuItem>
        <DropdownMenuItem>Send by email</DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
    <DropdownMenuSeparator />
    <DropdownMenuItem icon={<DeleteIcon />} destructive>Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`}
      install="It lands in components/ily2a/dropdown-menu.tsx and installs Motion and UI SDK for you. The trigger takes any button."
      usage={`"use client"

import { Button } from "@/components/ily2a/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ily2a/dropdown-menu"

export function ProjectMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="glass" />}>Project</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={() => rename()}>Rename</DropdownMenuItem>
        <DropdownMenuItem render={<a href="/projects/new" />}>New project</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}`}
      usageLabel="components/project-menu.tsx"
      propsLead="These go on DropdownMenuItem. Every part takes the props of the UI SDK Menu part it's built on, like side and align on the content."
      props={[
        { name: "icon", type: "ReactNode", default: "–", description: "An icon before the label. Submenu triggers take one too." },
        { name: "destructive", type: "boolean", default: "false", description: "Turns it your --destructive, for what can't be undone." },
        { name: "shortcut", type: "string", default: "–", description: 'Keys shown at the end, like "mod+d": ⌘D on a Mac, Ctrl+D elsewhere.' },
        { name: "onSelect", type: "(event) => void", default: "–", description: "Runs when it's picked. Return a promise and the menu stays open until it's done." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims it and stops it. Arrow keys still reach it." },
      ]}
      a11y={
        <>
          <li>The WAI-ARIA menu button pattern: Enter, Space or the down arrow opens it, arrow keys and typing move, Escape closes and gives focus back.</li>
          <li>The right arrow opens a submenu and the left one closes it, the other way round in right-to-left text.</li>
          <li>Name a group with DropdownMenuLabel inside a DropdownMenuGroup.</li>
          <li>With reduced motion on, it fades instead of growing.</li>
        </>
      }
    >
      <Subsection title="Settings" lead="Checkbox and radio items keep the menu open, so you can change a few. The tick draws itself, like the Checkbox's.">
        <Preview
          label="Settings example"
          code={
            <CodeBlock
              code={`<DropdownMenuContent>
  <DropdownMenuGroup>
    <DropdownMenuLabel>Show</DropdownMenuLabel>
    <DropdownMenuCheckboxItem value="drafts" defaultChecked>Drafts</DropdownMenuCheckboxItem>
    <DropdownMenuCheckboxItem value="archived">Archived</DropdownMenuCheckboxItem>
  </DropdownMenuGroup>
  <DropdownMenuSeparator />
  <DropdownMenuGroup>
    <DropdownMenuLabel>Sort by</DropdownMenuLabel>
    <DropdownMenuRadioGroup defaultValue="newest">
      <DropdownMenuRadioItem value="newest">Newest</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
  </DropdownMenuGroup>
</DropdownMenuContent>`}
              lang="tsx"
              label="view-menu.tsx"
            />
          }
        >
          <SettingsMenuDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
