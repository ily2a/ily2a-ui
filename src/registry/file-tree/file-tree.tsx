"use client"

import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
  treeFromPaths,
  type TreeItemData,
  type TreeMode,
  type TreeProps,
} from "@ui-sdk/react/tree"
import { useMemo, type ComponentProps, type ComponentType } from "react"
import { cn } from "@/lib/utils"

type FileTreeLink = ComponentType<ComponentProps<"a"> & { href: string }>

// The same time both ways, like an accordion.
const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

// Each level steps in by a chevron and a gap, so a folder's children start under its icon.
const ROW = [
  "flex h-8 min-w-0 cursor-pointer items-center gap-1.5 rounded-md ps-[calc(0.375rem_+_(var(--tree-level)_-_1)_*_1.25rem)] pe-2 whitespace-nowrap text-muted-foreground no-underline select-none",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:bg-(--item-highlight) [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground",
  "data-[current]:bg-(--switch-thumb) data-[current]:text-foreground data-[selected]:bg-(--switch-thumb) data-[selected]:text-foreground",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
  // Focus stays on the item around the row.
  "[[data-slot=tree-item]:focus-visible>&]:outline-hidden [[data-slot=tree-item]:focus-visible>&]:forced-colors:-outline-offset-2 [[data-slot=tree-item]:focus-visible>&]:ring-2 [[data-slot=tree-item]:focus-visible>&]:ring-ring [[data-slot=tree-item]:focus-visible>&]:ring-inset",
  "forced-colors:data-[selected]:forced-color-adjust-none forced-colors:data-[selected]:bg-[Highlight] forced-colors:data-[selected]:text-[HighlightText]! forced-colors:data-[selected]:outline-[HighlightText]",
  "forced-colors:data-[current]:forced-color-adjust-none forced-colors:data-[current]:bg-[Highlight] forced-colors:data-[current]:text-[HighlightText]! forced-colors:data-[current]:outline-[HighlightText]",
].join(" ")

const CHEVRON = cn(
  "grid size-4 shrink-0 place-items-center transition-[rotate]",
  EASE,
  "data-[expanded]:rotate-90 rtl:data-[expanded]:-rotate-90 [&_svg]:size-4 rtl:[&_svg]:-scale-x-100",
)

// It opens by its height, and a line under its folder's chevron runs beside what's in it.
const GROUP = cn(
  "relative h-(--tree-group-height) overflow-hidden transition-[height]",
  EASE,
  "data-ending-style:h-0 data-starting-style:h-0",
  "before:absolute before:inset-y-0 before:start-[calc(0.875rem_+_(var(--tree-level)_-_1)_*_1.25rem)] before:w-px before:bg-(--glass-border)",
)

const STROKE = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const

// Hugeicons arrow-right-01, folder-01, folder-open and file-02.
function Chevron() {
  return (
    <svg {...STROKE}>
      <path d="M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18" />
    </svg>
  )
}

function Glyph({ kind }: { kind: "folder" | "open" | "file" }) {
  return (
    <svg {...STROKE} className="size-4 shrink-0">
      {kind === "folder" && <path d="M13.6656 6.49446H16C18.8284 6.49446 20.2426 6.49446 21.1213 7.37314C22 8.25182 22 9.66603 22 12.4945V14.5C22 17.3284 22 18.7426 21.1213 19.6213C20.2426 20.5 18.8284 20.5 16 20.5H8C5.17157 20.5 3.75736 20.5 2.87868 19.6213C2 18.7426 2 17.3284 2 14.5V8.99183C2 6.65409 2 5.48521 2.61604 4.67881C2.7778 4.46706 2.96706 4.2778 3.17881 4.11604C3.98521 3.5 5.15409 3.5 7.49183 3.5C8.16633 3.5 8.50358 3.5 8.81392 3.60442C8.8976 3.63257 8.97932 3.66623 9.05854 3.70518C9.35239 3.84965 9.59179 4.08719 10.0706 4.56227L10.8483 5.33389C11.4254 5.9066 11.714 6.19295 12.08 6.3437C12.446 6.49446 12.8525 6.49446 13.6656 6.49446Z" />}
      {kind === "open" && <path d="M3.93802 21H14.9395C17.1335 21 18.2305 21 19.0351 20.3884C19.8398 19.7768 20.1334 18.7198 20.7206 16.6059L21.9197 12.289C21.973 12.0972 22 11.8991 22 11.7001C22 10.485 21.015 9.5 19.7999 9.5H12.5634C10.5123 9.5 9.48671 9.5 8.71918 10.0273C8.59312 10.1139 8.47387 10.21 8.36246 10.3148C7.68418 10.9528 7.46632 11.9549 7.03061 13.9592L5.83181 19.4737C5.63814 20.3646 4.84972 21 3.93802 21ZM3.93802 21C2.86768 21 2 20.1323 2 19.062V7.76613C2 5.53633 2 4.42144 2.68424 3.72186C2.69664 3.70918 2.70918 3.69664 2.72186 3.68424C3.42144 3 4.53633 3 6.76613 3C7.37053 3 7.67273 3 7.94502 3.11102C7.95015 3.11311 7.95527 3.11523 7.96038 3.11738C8.23142 3.23142 8.4451 3.4451 8.87248 3.87248L9.62132 4.62132C10.0549 5.05487 10.2716 5.27164 10.5473 5.38582C10.823 5.5 11.1295 5.5 11.7426 5.5H16.5C17.5245 5.5 18.0367 5.5 18.4454 5.65383C19.0922 5.89728 19.6027 6.40776 19.8462 7.0546C20 7.46331 20 7.97554 20 9" />}
      {kind === "file" && (
        <>
          <path d="M8 17H16M8 13H12" />
          <path d="M13 2.5V3C13 5.82843 13 7.24264 13.8787 8.12132C14.7574 9 16.1716 9 19 9H19.5M20 10.6569V14C20 17.7712 20 19.6569 18.8284 20.8284C17.6569 22 15.7712 22 12 22C8.22876 22 6.34315 22 5.17157 20.8284C4 19.6569 4 17.7712 4 14V9.45584C4 6.21082 4 4.58831 4.88607 3.48933C5.06508 3.26731 5.26731 3.06508 5.48933 2.88607C6.58831 2 8.21082 2 11.4558 2C12.1614 2 12.5141 2 12.8372 2.11401C12.9044 2.13772 12.9702 2.165 13.0345 2.19575C13.3436 2.34355 13.593 2.593 14.0919 3.09188L18.8284 7.82843C19.4065 8.40649 19.6955 8.69552 19.8478 9.06306C20 9.4306 20 9.83935 20 10.6569Z" />
        </>
      )}
    </svg>
  )
}

function RouterLink({ as: Link, href = "", ...props }: ComponentProps<"a"> & { as: FileTreeLink }) {
  return <Link href={href} {...props} />
}

function Rows({ items, link }: { items: TreeItemData[]; link?: FileTreeLink }) {
  return items.map((item) => {
    const children = item.children
    const address = item.href ? (link ? <RouterLink as={link} href={item.href} /> : <a href={item.href} />) : undefined
    return (
      <TreeItem key={item.value} value={item.value} label={item.label} className="outline-none">
        <TreeItemLabel render={address} className={ROW}>
          {({ expanded }) => (
            <>
              {children ? (
                <TreeItemIndicator className={CHEVRON}>
                  <Chevron />
                </TreeItemIndicator>
              ) : (
                <span aria-hidden="true" className="size-4 shrink-0" />
              )}
              <Glyph kind={children ? (expanded ? "open" : "folder") : "file"} />
              <span className="min-w-0 truncate leading-[1.4]">{item.label}</span>
            </>
          )}
        </TreeItemLabel>
        {children && (
          <TreeGroup className={GROUP}>
            <Rows items={children} link={link} />
          </TreeGroup>
        )}
      </TreeItem>
    )
  })
}

export type FileTreeProps<Mode extends TreeMode = "single"> = Omit<TreeProps<Mode>, "items" | "paths" | "children" | "className" | "aria-label"> & {
  /** Names it for screen readers, like "Project". */
  "aria-label": string
  /** Files as paths, like "src/app/page.tsx". Folders come first, and a path ending in / is an empty folder. */
  paths?: readonly string[]
  /** Or the files as data, for your own names and links: a value, a label, an href, and children for a folder. */
  items?: TreeItemData[]
  /** Your router's link, like Next's Link, for items with an href. */
  link?: FileTreeLink
  className?: string
}

/** Folders and files that open and close, with one tab stop and the arrow keys between them. */
export function FileTree<Mode extends TreeMode = "single">({ paths, items, link, className, ...props }: FileTreeProps<Mode>) {
  const data = useMemo(() => items ?? treeFromPaths(paths ?? []), [items, paths])
  return (
    <Tree<Mode> {...(props as TreeProps<Mode>)} items={data} className={cn("text-sm", className)}>
      <Rows items={data} link={link} />
    </Tree>
  )
}

export { treeFromPaths, type TreeItemData as FileTreeItem }
