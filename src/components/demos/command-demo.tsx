"use client"

import { useState } from "react"
import { Button } from "@/registry/button/button"
import {
  CommandMenu,
  CommandMenuContent,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuKeys,
  CommandMenuTrigger,
} from "@/registry/command-menu/command-menu"

const STROKE = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

// Hugeicons: file-01, copy-01, moon-02, home-01.
const FileIcon = () => (
  <svg {...STROKE}>
    <path d="M8 7L16 7M8 11L12 11" />
    <path d="M13 21.5V21C13 18.1716 13 16.7574 13.8787 15.8787C14.7574 15 16.1716 15 19 15H19.5M20 13.3431V10C20 6.22876 20 4.34315 18.8284 3.17157C17.6569 2 15.7712 2 12 2C8.22877 2 6.34315 2 5.17157 3.17157C4 4.34314 4 6.22876 4 10L4 14.5442C4 17.7892 4 19.4117 4.88607 20.5107C5.06508 20.7327 5.26731 20.9349 5.48933 21.1139C6.58831 22 8.21082 22 11.4558 22C12.1614 22 12.5141 22 12.8372 21.886C12.9044 21.8623 12.9702 21.835 13.0345 21.8043C13.3436 21.6564 13.593 21.407 14.0919 20.9081L18.8284 16.1716C19.4065 15.5935 19.6955 15.3045 19.8478 14.9369C20 14.5694 20 14.1606 20 13.3431Z" />
  </svg>
)
const CopyIcon = () => (
  <svg {...STROKE}>
    <path d="M7.5 14.5C7.5 11.2002 7.5 9.55025 8.52513 8.52513C9.55025 7.5 11.2002 7.5 14.5 7.5C17.7998 7.5 19.4497 7.5 20.4749 8.52513C21.5 9.55025 21.5 11.2002 21.5 14.5C21.5 17.7998 21.5 19.4497 20.4749 20.4749C19.4497 21.5 17.7998 21.5 14.5 21.5C11.2002 21.5 9.55025 21.5 8.52513 20.4749C7.5 19.4497 7.5 17.7998 7.5 14.5Z" />
    <path d="M7.5 16.5C6.10355 16.5 5.40533 16.5 4.84402 16.3036C3.83866 15.9518 3.0482 15.1613 2.69641 14.156C2.5 13.5947 2.5 12.8964 2.5 11.5V9.5C2.5 6.20017 2.5 4.55025 3.52513 3.52513C4.55025 2.5 6.20017 2.5 9.5 2.5H11.5C12.8964 2.5 13.5947 2.5 14.156 2.69641C15.1613 3.0482 15.9518 3.83866 16.3036 4.84402C16.5 5.40533 16.5 6.10355 16.5 7.5" />
  </svg>
)
const MoonIcon = () => (
  <svg {...STROKE}>
    <path d="M21.5 14.0784C20.3003 14.7189 18.9301 15.0821 17.4751 15.0821C12.7491 15.0821 8.91792 11.2509 8.91792 6.52485C8.91792 5.06986 9.28105 3.69968 9.92163 2.5C5.66765 3.49698 2.5 7.31513 2.5 11.8731C2.5 17.1899 6.8101 21.5 12.1269 21.5C16.6849 21.5 20.503 18.3324 21.5 14.0784Z" />
  </svg>
)
const HomeIcon = () => (
  <svg {...STROKE}>
    <path d="M3 11.9896V14.5C3 17.7998 3 19.4497 4.02513 20.4749C5.05025 21.5 6.70017 21.5 10 21.5H14C17.2998 21.5 18.9497 21.5 19.9749 20.4749C21 19.4497 21 17.7998 21 14.5V11.9896C21 10.3083 21 9.46773 20.6441 8.74005C20.2882 8.01237 19.6247 7.49628 18.2976 6.46411L16.2976 4.90855C14.2331 3.30285 13.2009 2.5 12 2.5C10.7991 2.5 9.76689 3.30285 7.70242 4.90855L5.70241 6.46411C4.37533 7.49628 3.71179 8.01237 3.3559 8.74005C3 9.46773 3 10.3083 3 11.9896Z" />
  </svg>
)

const NAMES: Record<string, string> = {
  new: "New note",
  duplicate: "Duplicate note",
  dark: "Lights off",
  home: "Home",
  shared: "Shared with me",
  drafts: "Drafts",
}

export function CommandDemo() {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <div className="flex flex-col items-center gap-3">
      <CommandMenu>
        <CommandMenuTrigger shortcut="mod+j" render={<Button variant="glass" />}>
          Find anything
          <CommandMenuKeys />
        </CommandMenuTrigger>
        <CommandMenuContent label="Find anything" placeholder="A page, or something to do…" onAction={setPicked}>
          <CommandMenuGroup label="Do">
            <CommandMenuItem value="new" icon={<FileIcon />} keywords={["create", "add"]}>New note</CommandMenuItem>
            <CommandMenuItem value="duplicate" icon={<CopyIcon />} keywords={["copy"]}>Duplicate note</CommandMenuItem>
            <CommandMenuItem value="dark" icon={<MoonIcon />} keywords={["dark", "theme"]}>Lights off</CommandMenuItem>
          </CommandMenuGroup>
          <CommandMenuGroup label="Go to">
            <CommandMenuItem value="home" icon={<HomeIcon />} hint="Page">Home</CommandMenuItem>
            <CommandMenuItem value="shared" icon={<FileIcon />} hint="Page">Shared with me</CommandMenuItem>
            <CommandMenuItem value="drafts" icon={<FileIcon />} hint="Page">Drafts</CommandMenuItem>
          </CommandMenuGroup>
        </CommandMenuContent>
      </CommandMenu>
      <p aria-live="polite" className="text-meta text-muted-foreground">
        {picked ? `You picked ${NAMES[picked]}.` : "Nothing picked yet."}
      </p>
    </div>
  )
}
