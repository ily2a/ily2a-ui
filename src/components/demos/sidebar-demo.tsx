"use client"

import { useState, type MouseEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { DeviceFrame } from "@/registry/device-frame/device-frame"
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/registry/item/item"
import { Separator } from "@/registry/separator/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  type SidebarProps,
} from "@/registry/sidebar/sidebar"

// Hugeicons, stroke rounded.
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

const HOME = <Icon><path d="M3 11.9896V14.5C3 17.7998 3 19.4497 4.02513 20.4749C5.05025 21.5 6.70017 21.5 10 21.5H14C17.2998 21.5 18.9497 21.5 19.9749 20.4749C21 19.4497 21 17.7998 21 14.5V11.9896C21 10.3083 21 9.46773 20.6441 8.74005C20.2882 8.01237 19.6247 7.49628 18.2976 6.46411L16.2976 4.90855C14.2331 3.30285 13.2009 2.5 12 2.5C10.7991 2.5 9.76689 3.30285 7.70242 4.90855L5.70241 6.46411C4.37533 7.49628 3.71179 8.01237 3.3559 8.74005C3 9.46773 3 10.3083 3 11.9896Z" /></Icon>
const INBOX = <Icon><path d="M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z" /><path d="M21.5 13.5H16.5743C15.7322 13.5 15.0706 14.2036 14.6995 14.9472C14.2963 15.7551 13.4889 16.5 12 16.5C10.5111 16.5 9.70373 15.7551 9.30054 14.9472C8.92942 14.2036 8.26777 13.5 7.42566 13.5H2.5" /></Icon>
const CALENDAR = <Icon><path d="M16 2V6M8 2V6" /><path d="M13 4H11C7.22876 4 5.34315 4 4.17157 5.17157C3 6.34315 3 8.22876 3 12V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V12C21 8.22876 21 6.34315 19.8284 5.17157C18.6569 4 16.7712 4 13 4Z" /><path d="M3 10H21" /></Icon>
const SEARCH = <Icon><path d="M17 17L21 21" /><path d="M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z" /></Icon>
const BRUSH = <Icon><path d="M3.89089 20.8727L3 21L3.12727 20.1091C3.32086 18.754 3.41765 18.0764 3.71832 17.4751C4.01899 16.8738 4.50296 16.3898 5.47091 15.4218L16.9827 3.91009C17.4062 3.48654 17.618 3.27476 17.8464 3.16155C18.2811 2.94615 18.7914 2.94615 19.2261 3.16155C19.4546 3.27476 19.6663 3.48654 20.0899 3.91009C20.5135 4.33365 20.7252 4.54543 20.8385 4.77389C21.0539 5.20856 21.0539 5.71889 20.8385 6.15356C20.7252 6.38201 20.5135 6.59379 20.0899 7.01735L8.57816 18.5291C7.61022 19.497 7.12625 19.981 6.52491 20.2817C5.92357 20.5823 5.246 20.6791 3.89089 20.8727Z" /><path d="M6 15L9 18M8.5 12.5L11.5 15.5" /></Icon>
const LAYERS = <Icon><path d="M8.64298 3.14559L6.93816 3.93362C4.31272 5.14719 3 5.75397 3 6.75C3 7.74603 4.31272 8.35281 6.93817 9.56638L8.64298 10.3544C10.2952 11.1181 11.1214 11.5 12 11.5C12.8786 11.5 13.7048 11.1181 15.357 10.3544L17.0618 9.56638C19.6873 8.35281 21 7.74603 21 6.75C21 5.75397 19.6873 5.14719 17.0618 3.93362L15.357 3.14559C13.7048 2.38186 12.8786 2 12 2C11.1214 2 10.2952 2.38186 8.64298 3.14559Z" /><path d="M20.788 11.0972C20.9293 11.2959 21 11.5031 21 11.7309C21 12.7127 19.6873 13.3109 17.0618 14.5072L15.357 15.284C13.7048 16.0368 12.8786 16.4133 12 16.4133C11.1214 16.4133 10.2952 16.0368 8.64298 15.284L6.93817 14.5072C4.31272 13.3109 3 12.7127 3 11.7309C3 11.5031 3.07067 11.2959 3.212 11.0972" /><path d="M20.3767 16.2661C20.7922 16.5971 21 16.927 21 17.3176C21 18.2995 19.6873 18.8976 17.0618 20.0939L15.357 20.8707C13.7048 21.6236 12.8786 22 12 22C11.1214 22 10.2952 21.6236 8.64298 20.8707L6.93817 20.0939C4.31272 18.8976 3 18.2995 3 17.3176C3 16.927 3.20778 16.5971 3.62334 16.2661" /></Icon>
const CHART = <Icon><path d="M12 21C7.75736 21 5.63604 21 4.31802 19.682C3 18.364 3 16.2426 3 12C3 7.75736 3 5.63604 4.31802 4.31802C5.63604 3 7.75736 3 12 3C16.2426 3 18.364 3 19.682 4.31802C21 5.63604 21 7.75736 21 12C21 16.2426 21 18.364 19.682 19.682C18.364 21 16.2426 21 12 21Z" /><path d="M8 17V10M12 17L12 7M16 17V13" /></Icon>
const SETTINGS = <Icon><path d="M15.5 12C15.5 13.933 13.933 15.5 12 15.5C10.067 15.5 8.5 13.933 8.5 12C8.5 10.067 10.067 8.5 12 8.5C13.933 8.5 15.5 10.067 15.5 12Z" /><path d="M21.011 14.0965C21.5329 13.9558 21.7939 13.8854 21.8969 13.7508C22 13.6163 22 13.3998 22 12.9669V11.0332C22 10.6003 22 10.3838 21.8969 10.2493C21.7938 10.1147 21.5329 10.0443 21.011 9.90358C19.0606 9.37759 17.8399 7.33851 18.3433 5.40087C18.4817 4.86799 18.5509 4.60156 18.4848 4.44529C18.4187 4.28902 18.2291 4.18134 17.8497 3.96596L16.125 2.98673C15.7528 2.77539 15.5667 2.66972 15.3997 2.69222C15.2326 2.71472 15.0442 2.90273 14.6672 3.27873C13.208 4.73448 10.7936 4.73442 9.33434 3.27864C8.95743 2.90263 8.76898 2.71463 8.60193 2.69212C8.43489 2.66962 8.24877 2.77529 7.87653 2.98663L6.15184 3.96587C5.77253 4.18123 5.58287 4.28891 5.51678 4.44515C5.45068 4.6014 5.51987 4.86787 5.65825 5.4008C6.16137 7.3385 4.93972 9.37763 2.98902 9.9036C2.46712 10.0443 2.20617 10.1147 2.10308 10.2492C2 10.3838 2 10.6003 2 11.0332V12.9669C2 13.3998 2 13.6163 2.10308 13.7508C2.20615 13.8854 2.46711 13.9558 2.98902 14.0965C4.9394 14.6225 6.16008 16.6616 5.65672 18.5992C5.51829 19.1321 5.44907 19.3985 5.51516 19.5548C5.58126 19.7111 5.77092 19.8188 6.15025 20.0341L7.87495 21.0134C8.24721 21.2247 8.43334 21.3304 8.6004 21.3079C8.76746 21.2854 8.95588 21.0973 9.33271 20.7213C10.7927 19.2644 13.2088 19.2643 14.6689 20.7212C15.0457 21.0973 15.2341 21.2853 15.4012 21.3078C15.5682 21.3303 15.7544 21.2246 16.1266 21.0133L17.8513 20.034C18.2307 19.8187 18.4204 19.711 18.4864 19.5547C18.5525 19.3984 18.4833 19.132 18.3448 18.5991C17.8412 16.6616 19.0609 14.6226 21.011 14.0965Z" /></Icon>
const USER = <Icon><path d="M20 21.0001C19.713 17.269 16.7289 14.3151 12.995 14.0662L12 13.9999C11.6446 14.0096 11.3134 14.0225 11.0008 14.0378C7.3 14.2192 4.28417 17.3057 4 21.0001" /><circle cx="12" cy="6.99988" r="4" /></Icon>

const MAIN = [
  { id: "home", title: "Home", icon: HOME },
  { id: "inbox", title: "Inbox", icon: INBOX, badge: 3 },
  { id: "calendar", title: "Calendar", icon: CALENDAR },
  { id: "search", title: "Search", icon: SEARCH },
]
const PROJECTS = [
  { id: "brand", title: "Brand refresh", icon: BRUSH },
  { id: "app", title: "Mobile app", icon: LAYERS },
  { id: "reports", title: "Reports", icon: CHART },
]
const FOOTER = [
  { id: "settings", title: "Settings", icon: SETTINGS },
  { id: "account", title: "Ines Duarte", icon: USER },
]
const TITLES = Object.fromEntries([...MAIN, ...PROJECTS, ...FOOTER].map((page) => [page.id, page.title]))

const MESSAGES = [
  { from: "Sam Okafor", line: "The new logo files are in the shared folder." },
  { from: "Lea Martin", line: "Can we move Thursday's review to the afternoon?" },
  { from: "Noor Haddad", line: "Prototype's ready for a first look." },
]

// A page has one sidebar, and one ⌘B: the second example goes without.
export function SidebarDemo({ variant, collapsible, shortcut, className }: Pick<SidebarProps, "variant" | "collapsible" | "className"> & { shortcut?: null }) {
  const [current, setCurrent] = useState("inbox")
  // The demo stays on this page: each link only moves the thumb.
  const go = (id: string) => (event: MouseEvent) => {
    event.preventDefault()
    setCurrent(id)
  }
  const row = (page: { id: string; title: string; icon: ReactNode; badge?: number }) => (
    <SidebarMenuItem key={page.id}>
      <SidebarMenuButton href={`#${page.id}`} icon={page.icon} badge={page.badge} current={current === page.id} onClick={go(page.id)}>
        {page.title}
      </SidebarMenuButton>
    </SidebarMenuItem>
  )

  return (
    <SidebarProvider shortcut={shortcut} className={cn("h-[32rem] min-h-0 overflow-hidden rounded-[inherit]", className)}>
      <Sidebar aria-label="Workspace" variant={variant} collapsible={collapsible}>
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                href="#home"
                onClick={go("home")}
                icon={<span className="grid size-5 place-items-center rounded-md bg-primary text-xs font-bold text-primary-foreground">A</span>}
                className="text-foreground"
              >
                Atelier
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>{MAIN.map(row)}</SidebarMenu>
          </SidebarGroup>
          <SidebarGroup label="Projects">
            <SidebarMenu>{PROJECTS.map(row)}</SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>{FOOTER.map(row)}</SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 px-3">
          <SidebarTrigger />
          <Separator orientation="vertical" className="my-auto h-5" />
          <h3 className="px-1 text-sm font-medium">{TITLES[current]}</h3>
        </header>
        <div className="flex-1 overflow-y-auto px-3 pb-3">
          {current === "inbox" ? (
            <ItemGroup>
              {MESSAGES.map((message) => (
                <Item key={message.from} variant="outline">
                  <ItemContent>
                    <ItemTitle>{message.from}</ItemTitle>
                    <ItemDescription>{message.line}</ItemDescription>
                  </ItemContent>
                </Item>
              ))}
            </ItemGroup>
          ) : (
            <p className="px-1 text-sm text-muted-foreground">Nothing here yet.{shortcut === null ? "" : " ⌘B or Ctrl+B closes the sidebar and opens it again."}</p>
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

/** In a browser window, built at 800px, where it's a panel, and scaled to fit: a card on its own is narrow enough for the drawer. */
export function SidebarWindowDemo() {
  return (
    <div className="w-full max-w-2xl">
      <DeviceFrame device="browser" url="atelier.app/inbox" screen={{ width: 800, height: 500 }}>
        <SidebarDemo shortcut={null} className="h-full rounded-none" />
      </DeviceFrame>
    </div>
  )
}
