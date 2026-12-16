export const GITHUB_URL = "https://github.com/ily2a/ily2a-ui"

export interface DocsNavItem {
  title: string
  href: string
  /** Other words the search should find it by. */
  keywords?: string[]
}

export interface DocsNavGroup {
  title: string
  items: DocsNavItem[]
}

export const DOCS_NAV: DocsNavGroup[] = [
  {
    title: "Getting started",
    items: [
      { title: "Introduction", href: "/docs" },
      { title: "Installation", href: "/docs/installation", keywords: ["setup", "cli", "registry"] },
      { title: "Theming", href: "/docs/theming", keywords: ["colours", "colors", "dark mode", "variables"] },
    ],
  },
  {
    title: "Components",
    items: [
      { title: "Button", href: "/docs/components/button" },
      { title: "Link", href: "/docs/components/link" },
      { title: "Input", href: "/docs/components/input" },
      { title: "Textarea", href: "/docs/components/textarea" },
      { title: "Code input", href: "/docs/components/code-input", keywords: ["otp", "pin", "verification"] },
      { title: "File upload", href: "/docs/components/file-upload", keywords: ["dropzone", "attachment", "drag"] },
      { title: "Select", href: "/docs/components/select" },
      { title: "Combobox", href: "/docs/components/combobox", keywords: ["autocomplete", "search"] },
      { title: "Checkbox", href: "/docs/components/checkbox" },
      { title: "Radio group", href: "/docs/components/radio-group" },
      { title: "Switch", href: "/docs/components/switch", keywords: ["toggle"] },
      { title: "Slider", href: "/docs/components/slider", keywords: ["range"] },
      { title: "Tabs", href: "/docs/components/tabs" },
      { title: "Accordion", href: "/docs/components/accordion" },
      { title: "Dropdown menu", href: "/docs/components/dropdown-menu" },
      { title: "Dialog", href: "/docs/components/dialog", keywords: ["modal", "drawer", "sheet", "popup"] },
      { title: "Command menu", href: "/docs/components/command-menu", keywords: ["search", "palette"] },
      { title: "Toast", href: "/docs/components/toast", keywords: ["notification"] },
      { title: "Loading", href: "/docs/components/loading", keywords: ["progress"] },
      { title: "Card", href: "/docs/components/card" },
      { title: "Device frame", href: "/docs/components/device-frame" },
      { title: "Floating nav", href: "/docs/components/floating-nav" },
      { title: "Password page", href: "/docs/components/password-page" },
      { title: "Table of contents", href: "/docs/components/table-of-contents" },
      { title: "Smooth cursor", href: "/docs/components/smooth-cursor" },
    ],
  },
]

/** Components that share a page with their family, for the search. */
export const DOCS_PARTS = [
  { title: "Back to top", page: "Button", href: "/docs/components/button#back-to-top" },
  { title: "Booking button", page: "Button", href: "/docs/components/button#booking-button" },
  { title: "Contact button", page: "Button", href: "/docs/components/button#contact-button" },
  { title: "Copy button", page: "Button", href: "/docs/components/button#copy-button" },
  { title: "Text link", page: "Link", href: "/docs/components/link#text-link" },
  { title: "GitHub link", page: "Link", href: "/docs/components/link#github-link" },
  { title: "Spinner", page: "Loading", href: "/docs/components/loading#spinner" },
  { title: "Skeleton", page: "Loading", href: "/docs/components/loading#skeleton" },
  { title: "Glass card", page: "Card", href: "/docs/components/card#glass-card" },
  { title: "Project card", page: "Card", href: "/docs/components/card#project-card" },
]
