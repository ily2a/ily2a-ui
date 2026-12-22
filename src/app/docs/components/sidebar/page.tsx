import type { Metadata } from "next"
import { SidebarDemo } from "@/components/demos/sidebar-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "An app's panel of links beside the page. It closes to its icons, a thumb slides to the page you're on, and in a narrow layout it's a drawer."

export const metadata: Metadata = { title: "Sidebar", description: DESCRIPTION }

export default function SidebarPage() {
  return (
    <ItemPage
      name="sidebar"
      title="Sidebar"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      popup
      lead="For an app's pages, beside them. For a site's main links across the top, use the Navigation menu."
      preview={<SidebarDemo />}
      previewClassName="p-0"
      previewCode={`<SidebarProvider>
  <Sidebar aria-label="Workspace">
    <SidebarHeader>…</SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton href="/inbox" icon={<InboxIcon />} badge={3} current>
              Inbox
            </SidebarMenuButton>
          </SidebarMenuItem>
          …
        </SidebarMenu>
      </SidebarGroup>
      <SidebarGroup label="Projects">…</SidebarGroup>
    </SidebarContent>
    <SidebarFooter>…</SidebarFooter>
  </Sidebar>
  <SidebarInset>
    <header>
      <SidebarTrigger />
    </header>
    …
  </SidebarInset>
</SidebarProvider>`}
      install="It lands in components/ily2a/sidebar.tsx, brings the Button, Toggle, and Tooltip it's built on, and installs UI SDK for you."
      usage={`"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ily2a/sidebar"

const PAGES = [
  { href: "/inbox", title: "Inbox", icon: <InboxIcon /> },
  { href: "/calendar", title: "Calendar", icon: <CalendarIcon /> },
  { href: "/reports", title: "Reports", icon: <ChartIcon /> },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <SidebarProvider>
      <Sidebar aria-label="App">
        <SidebarContent>
          <SidebarGroup label="Workspace">
            <SidebarMenu>
              {PAGES.map((page) => (
                <SidebarMenuItem key={page.href}>
                  <SidebarMenuButton
                    render={<Link href={page.href} />}
                    icon={page.icon}
                    current={pathname === page.href}
                  >
                    {page.title}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center px-3">
          <SidebarTrigger />
        </header>
        <main className="p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}`}
      usageLabel="components/app-shell.tsx"
      propsLead="SidebarProvider holds the state, so the trigger can sit anywhere inside it. useSidebar() reads it for a part of your own."
      props={[
        { name: "open", type: "boolean", default: "–", description: "On SidebarProvider: open shows the names, closed leaves the icons. Pass it to control it." },
        { name: "defaultOpen", type: "boolean", default: "true", description: "On SidebarProvider: how it starts. Read a cookie in your layout to keep it closed across visits." },
        { name: "onOpenChange", type: "(open: boolean) => void", default: "–", description: "On SidebarProvider: runs when it opens or closes, like to save it in a cookie." },
        { name: "shortcut", type: "string | null", default: '"mod+b"', description: "On SidebarProvider: ⌘B on a Mac, Ctrl+B elsewhere. null for none. Bold in a text field stays bold." },
        { name: "aria-label", type: "string", default: "–", description: "On Sidebar: names the navigation, like \"App\". Required." },
        { name: "collapsible", type: '"icon" | "offcanvas"', default: '"icon"', description: "On Sidebar: what closing leaves, its icons or nothing." },
        { name: "variant", type: '"floating" | "flush"', default: '"floating"', description: "On Sidebar: a glass panel clear of the edges, or flat against them." },
        { name: "label", type: "ReactNode", default: "–", description: "On SidebarGroup: a few words over the group. They fade while only icons show." },
        { name: "icon", type: "ReactNode", default: "–", description: "On SidebarMenuButton: a 20px icon, all that shows while it's closed to its icons." },
        { name: "current", type: "boolean", default: "false", description: "On SidebarMenuButton: the page you're on. The thumb slides to it." },
        { name: "badge", type: "ReactNode", default: "–", description: "On SidebarMenuButton: a count or a word at the end." },
        { name: "render", type: "ReactElement", default: "–", description: "On SidebarMenuButton: your router's link, like <Link href=\"/inbox\" />. With href instead, it's an <a>; with neither, a button." },
        { name: "tooltip", type: "string", default: "its words", description: "On SidebarMenuButton: what its tooltip says while only icons show." },
      ]}
      a11y={
        <>
          <li>It&apos;s a nav landmark with the name you give it. Groups with a label are named groups, and the current page&apos;s link says so.</li>
          <li>The trigger says whether the sidebar is open, and ⌘B or Ctrl+B does the same from anywhere on the page. In a text field those keys stay with the field.</li>
          <li>Closed to its icons, every link keeps its name, and a tooltip shows it on hover and keyboard focus.</li>
          <li>In a narrow layout it&apos;s a drawer from the start edge: focus moves into it, Escape closes it, and following a link closes it too.</li>
          <li>Closed to nothing, it can&apos;t be reached by Tab or a screen reader.</li>
          <li>In Windows High Contrast the current page takes the system&apos;s highlight. With reduced motion on, it opens, closes, and moves the thumb without sliding.</li>
        </>
      }
    >
      <Subsection
        title="Flat, and closed to nothing"
        lead={<><Code>variant=&quot;flush&quot;</Code> sets it flat against the edge of the page, and <Code>collapsible=&quot;offcanvas&quot;</Code> slides it out of sight, for a page that needs all the room it can get.</>}
      >
        <Preview
          label="Flush sidebar example"
          className="p-0"
          code={<CodeBlock code={`<Sidebar aria-label="Workspace" variant="flush" collapsible="offcanvas">`} lang="tsx" label="app-shell.tsx" />}
        >
          <SidebarDemo variant="flush" collapsible="offcanvas" shortcut={null} />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
