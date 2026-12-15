export const GITHUB_URL = "https://github.com/ily2a/ily2a-ui"

export interface DocsNavItem {
  title: string
  href: string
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
      { title: "Installation", href: "/docs/installation" },
      { title: "Theming", href: "/docs/theming" },
    ],
  },
  {
    title: "Components",
    items: [
      { title: "Button", href: "/docs/components/button" },
      { title: "Link", href: "/docs/components/link" },
      { title: "Input", href: "/docs/components/input" },
      { title: "Textarea", href: "/docs/components/textarea" },
      { title: "Select", href: "/docs/components/select" },
      { title: "Checkbox", href: "/docs/components/checkbox" },
      { title: "Radio group", href: "/docs/components/radio-group" },
      { title: "Switch", href: "/docs/components/switch" },
      { title: "Tabs", href: "/docs/components/tabs" },
      { title: "Accordion", href: "/docs/components/accordion" },
      { title: "Dropdown menu", href: "/docs/components/dropdown-menu" },
      { title: "Toast", href: "/docs/components/toast" },
      { title: "Card", href: "/docs/components/card" },
      { title: "Device frame", href: "/docs/components/device-frame" },
      { title: "Floating nav", href: "/docs/components/floating-nav" },
      { title: "Password page", href: "/docs/components/password-page" },
      { title: "Table of contents", href: "/docs/components/table-of-contents" },
      { title: "Smooth cursor", href: "/docs/components/smooth-cursor" },
    ],
  },
]
