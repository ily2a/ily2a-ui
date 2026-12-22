"use client"

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/dropdown-menu/dropdown-menu"
import { Toggle } from "@/registry/toggle/toggle"
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator, ToolbarToggleGroup } from "@/registry/toolbar/toolbar"

const STROKE = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

// Hugeicons: undo-02, redo-02, text-bold, text-italic, text-underline, text-align-left, -center, -right, link-01, image-01, arrow-down-01.
const UndoIcon = () => (
  <svg {...STROKE}>
    <path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C8.66873 3 5.76018 4.80989 4.20404 7.5" />
    <path d="M3 3V4.27816C3 6.47004 3 7.56599 3.70725 8.16512C4.4145 8.76425 5.49553 8.58408 7.6576 8.22373L9 8" />
  </svg>
)
const RedoIcon = () => (
  <svg {...STROKE}>
    <path d="M12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C15.3313 3 18.2398 4.80989 19.796 7.5" />
    <path d="M20.9991 3V4.27816C20.9991 6.47004 20.9991 7.56599 20.2918 8.16512C19.5846 8.76425 18.5036 8.58408 16.3415 8.22373L14.9991 8" />
  </svg>
)
const BoldIcon = () => (
  <svg {...STROKE}>
    <path d="M5 6C5 4.58579 5 3.87868 5.43934 3.43934C5.87868 3 6.58579 3 8 3H12.5789C15.0206 3 17 5.01472 17 7.5C17 9.98528 15.0206 12 12.5789 12H5V6Z" />
    <path d="M12.4286 12H13.6667C16.0599 12 18 14.0147 18 16.5C18 18.9853 16.0599 21 13.6667 21H8C6.58579 21 5.87868 21 5.43934 20.5607C5 20.1213 5 19.4142 5 18V12" />
  </svg>
)
const ItalicIcon = () => (
  <svg {...STROKE}>
    <path d="M12 4H19M8 20L16 4M5 20H12" />
  </svg>
)
const UnderlineIcon = () => (
  <svg {...STROKE}>
    <path d="M5.5 3V11.5C5.5 15.0899 8.41015 18 12 18C15.5899 18 18.5 15.0899 18.5 11.5V3" />
    <path d="M3 21H21" />
  </svg>
)
const LeftIcon = () => (
  <svg {...STROKE}>
    <path d="M3 3H21M3 9H11M3 15H21M3 21H11" />
  </svg>
)
const CenterIcon = () => (
  <svg {...STROKE}>
    <path d="M3 3H21M8 9H16M3 15H21M8 21H16" />
  </svg>
)
const RightIcon = () => (
  <svg {...STROKE}>
    <path d="M3 3H21M13 9H21M3 15H21M13 21H21" />
  </svg>
)
const LinkIcon = () => (
  <svg {...STROKE}>
    <path d="M9.14339 10.691L9.35031 10.4841C11.329 8.50532 14.5372 8.50532 16.5159 10.4841C18.4947 12.4628 18.4947 15.671 16.5159 17.6497L13.6497 20.5159C11.671 22.4947 8.46279 22.4947 6.48405 20.5159C4.50532 18.5372 4.50532 15.329 6.48405 13.3503L6.9484 12.886" />
    <path d="M17.0516 11.114L17.5159 10.6497C19.4947 8.67095 19.4947 5.46279 17.5159 3.48405C15.5372 1.50532 12.329 1.50532 10.3503 3.48405L7.48405 6.35031C5.50532 8.32904 5.50532 11.5372 7.48405 13.5159C9.46279 15.4947 12.671 15.4947 14.6497 13.5159L14.8566 13.309" />
  </svg>
)
const ImageIcon = () => (
  <svg {...STROKE}>
    <path d="M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z" />
    <path d="M5 21C9.37246 15.775 14.2741 8.88406 21.4975 13.5424" />
  </svg>
)
const ChevronIcon = () => (
  <svg {...STROKE} className="size-4!">
    <path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
  </svg>
)

export function ToolbarDemo() {
  return (
    <Toolbar aria-label="Formatting">
      <ToolbarGroup aria-label="History">
        <ToolbarButton aria-label="Undo"><UndoIcon /></ToolbarButton>
        <ToolbarButton aria-label="Redo" disabled><RedoIcon /></ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarToggleGroup multiple aria-label="Style" defaultValue={["bold"]}>
        <Toggle value="bold" aria-label="Bold"><BoldIcon /></Toggle>
        <Toggle value="italic" aria-label="Italic"><ItalicIcon /></Toggle>
        <Toggle value="underline" aria-label="Underline"><UnderlineIcon /></Toggle>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarToggleGroup aria-label="Alignment" defaultValue={["left"]}>
        <Toggle value="left" aria-label="Align left"><LeftIcon /></Toggle>
        <Toggle value="center" aria-label="Align centre"><CenterIcon /></Toggle>
        <Toggle value="right" aria-label="Align right"><RightIcon /></Toggle>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <DropdownMenu>
        <ToolbarButton render={<DropdownMenuTrigger />}>
          Insert
          <ChevronIcon />
        </ToolbarButton>
        <DropdownMenuContent>
          <DropdownMenuItem icon={<LinkIcon />}>Link</DropdownMenuItem>
          <DropdownMenuItem icon={<ImageIcon />}>Image</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Toolbar>
  )
}

export function FormatToolbarDemo() {
  return (
    <Toolbar aria-label="Formatting">
      <ToolbarButton aria-label="Undo"><UndoIcon /></ToolbarButton>
      <ToolbarButton aria-label="Redo" disabled><RedoIcon /></ToolbarButton>
      <ToolbarSeparator />
      <ToolbarToggleGroup multiple aria-label="Style" defaultValue={["bold"]}>
        <Toggle value="bold" aria-label="Bold"><BoldIcon /></Toggle>
        <Toggle value="italic" aria-label="Italic"><ItalicIcon /></Toggle>
        <Toggle value="underline" aria-label="Underline"><UnderlineIcon /></Toggle>
      </ToolbarToggleGroup>
    </Toolbar>
  )
}
