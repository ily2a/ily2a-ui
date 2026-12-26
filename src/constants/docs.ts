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

/** In the order the side nav, the search and the cards show them: by job, the most used first. */
export const COMPONENT_GROUPS: DocsNavGroup[] = [
  {
    title: "Actions",
    items: [
      { title: "Button", href: "/docs/components/button" },
      { title: "Link", href: "/docs/components/link" },
      { title: "Toggle", href: "/docs/components/toggle", keywords: ["toggle group", "segmented control", "toolbar", "pressed"] },
      { title: "Button group", href: "/docs/components/button-group", keywords: ["button group", "split button", "joined", "toolbar"] },
      { title: "Toolbar", href: "/docs/components/toolbar", keywords: ["toolbar", "formatting", "editor", "tools", "actions", "rich text"] },
      { title: "Hold to confirm", href: "/docs/components/hold-button", keywords: ["long press", "press and hold", "delete", "destructive", "confirm"] },
    ],
  },
  {
    title: "Forms",
    items: [
      { title: "Input", href: "/docs/components/input" },
      { title: "Input group", href: "/docs/components/input-group", keywords: ["addon", "prefix", "suffix", "input addon"] },
      { title: "Textarea", href: "/docs/components/textarea" },
      { title: "Fieldset", href: "/docs/components/fieldset", keywords: ["field set", "fieldset", "legend", "group", "address", "form section"] },
      { title: "Contact form", href: "/docs/components/contact-form", keywords: ["contact", "form", "email", "message", "send", "get in touch"] },
      { title: "Search bar", href: "/docs/components/search-bar", keywords: ["search field", "filter", "find"] },
      { title: "OTP input", href: "/docs/components/otp-input", keywords: ["otp", "one-time code", "verification code", "confirmation code", "2fa", "pin", "code input"] },
      { title: "Select", href: "/docs/components/select" },
      { title: "Native select", href: "/docs/components/native-select", keywords: ["select", "dropdown", "picker", "mobile", "option", "html select"] },
      { title: "Combobox", href: "/docs/components/combobox", keywords: ["search", "pick from a list", "filter"] },
      { title: "Autocomplete", href: "/docs/components/autocomplete", keywords: ["autocomplete", "suggestions", "typeahead", "autosuggest", "search", "free text"] },
      { title: "Tag input", href: "/docs/components/tag-input", keywords: ["tags", "tags input", "token input", "chips", "multi-select", "multiselect", "emails", "skills"] },
      { title: "Mention input", href: "/docs/components/mention-input", keywords: ["mentions", "@mention", "slash commands", "commands", "token input", "chips", "comment", "ai", "chat", "trigger"] },
      { title: "Voice input", href: "/docs/components/voice-input", keywords: ["speech", "speech to text", "dictation", "microphone", "transcribe", "waveform", "ai"] },
      { title: "Checkbox", href: "/docs/components/checkbox", keywords: ["checkbox group", "select all", "tick", "check"] },
      { title: "Radio group", href: "/docs/components/radio-group" },
      { title: "Switch", href: "/docs/components/switch", keywords: ["toggle"] },
      { title: "Slider", href: "/docs/components/slider", keywords: ["range"] },
      { title: "Number input", href: "/docs/components/number-input", keywords: ["stepper", "quantity", "price", "spinner", "counter"] },
      { title: "Rating", href: "/docs/components/rating", keywords: ["stars", "review", "score", "feedback"] },
      { title: "Date picker", href: "/docs/components/date-picker", keywords: ["date field", "date range", "birthday", "booking"] },
      { title: "Time input", href: "/docs/components/time-input", keywords: ["time", "time field", "time picker", "clock", "hour", "minute", "am pm", "opening hours"] },
      { title: "Calendar", href: "/docs/components/calendar", keywords: ["month", "date", "days", "range"] },
      { title: "Color picker", href: "/docs/components/color-picker", keywords: ["colour", "color field", "hex", "oklch", "eyedropper", "swatch", "palette", "theme"] },
      { title: "File upload", href: "/docs/components/file-upload", keywords: ["dropzone", "attachment", "drag"] },
      { title: "Image cropper", href: "/docs/components/image-cropper", keywords: ["crop", "avatar", "photo", "profile picture", "rotate", "zoom"] },
    ],
  },
  {
    title: "Navigation",
    items: [
      { title: "Navigation menu", href: "/docs/components/navigation-menu", keywords: ["navbar", "header", "top nav", "mega menu", "menu", "links"] },
      { title: "Sidebar", href: "/docs/components/sidebar", keywords: ["app shell", "side nav", "dashboard", "collapsible", "drawer", "layout"] },
      { title: "Tabs", href: "/docs/components/tabs" },
      { title: "Pagination", href: "/docs/components/pagination", keywords: ["pages", "pager", "next", "previous"] },
      { title: "Command menu", href: "/docs/components/command-menu", keywords: ["search", "palette"] },
      { title: "Floating nav", href: "/docs/components/floating-nav" },
      { title: "Table of contents", href: "/docs/components/table-of-contents" },
      { title: "Breadcrumb", href: "/docs/components/breadcrumb", keywords: ["crumbs", "trail", "way back", "path"] },
      { title: "File tree", href: "/docs/components/file-tree", keywords: ["tree", "tree view", "folders", "files", "explorer", "directory"] },
    ],
  },
  {
    title: "Popups",
    items: [
      { title: "Dialog", href: "/docs/components/dialog", keywords: ["modal", "sheet", "popup"] },
      { title: "Drawer", href: "/docs/components/drawer", keywords: ["side panel", "filters", "panel", "edge"] },
      { title: "Alert dialog", href: "/docs/components/alert-dialog", keywords: ["confirm", "delete", "modal"] },
      { title: "Dropdown menu", href: "/docs/components/dropdown-menu" },
      { title: "Context menu", href: "/docs/components/context-menu", keywords: ["right click", "right-click", "long press", "contextmenu"] },
      { title: "Menubar", href: "/docs/components/menubar", keywords: ["menu bar", "app menu", "file menu", "edit", "view", "desktop"] },
      { title: "Popover", href: "/docs/components/popover", keywords: ["popup", "panel"] },
      { title: "Hover card", href: "/docs/components/hover-card", keywords: ["preview", "profile", "link preview", "hovercard"] },
      { title: "Tooltip", href: "/docs/components/tooltip", keywords: ["hint", "hover"] },
    ],
  },
  {
    title: "Feedback",
    items: [
      { title: "Toast", href: "/docs/components/toast", keywords: ["notification"] },
      { title: "Alert", href: "/docs/components/alert", keywords: ["message", "banner", "callout", "error", "warning"] },
      { title: "Loading", href: "/docs/components/loading", keywords: ["progress"] },
      { title: "Shimmer", href: "/docs/components/shimmer", keywords: ["loading text", "thinking", "shine", "drafting", "ai"] },
      { title: "Progress", href: "/docs/components/progress", keywords: ["progress bar", "loading", "upload", "percent"] },
      { title: "Meter", href: "/docs/components/meter", keywords: ["gauge", "quota", "storage", "usage", "level"] },
    ],
  },
  {
    title: "Content",
    items: [
      { title: "Card", href: "/docs/components/card" },
      { title: "Item", href: "/docs/components/item", keywords: ["list item", "row", "list", "media object", "settings row"] },
      { title: "Sortable list", href: "/docs/components/sortable-list", keywords: ["drag and drop", "reorder", "sortable", "drag", "dnd", "rank", "ranking", "playlist", "queue", "priorities"] },
      { title: "Virtual list", href: "/docs/components/virtual-list", keywords: ["virtualized", "virtualization", "windowing", "virtual scroll", "long list", "large list", "infinite scroll", "load more", "log", "find in page"] },
      { title: "Empty", href: "/docs/components/empty", keywords: ["empty state", "no results", "blank", "nothing"] },
      { title: "Table", href: "/docs/components/table", keywords: ["rows", "columns", "grid", "invoices"] },
      { title: "Data table", href: "/docs/components/data-table", keywords: ["datagrid", "data grid", "sortable table", "sort", "filter", "select rows", "pagination"] },
      { title: "Chart", href: "/docs/components/chart", keywords: ["chart", "graph", "line chart", "bar chart", "area chart", "pie chart", "donut chart", "doughnut chart", "dataviz", "analytics", "dashboard"] },
      { title: "Waterfall", href: "/docs/components/waterfall", keywords: ["trace", "timing", "spans", "gantt", "network", "requests", "performance", "flame", "ai", "agent run"] },
      { title: "Activity grid", href: "/docs/components/activity-grid", keywords: ["heatmap", "contributions", "habit", "streak", "calendar", "github"] },
      { title: "Code block", href: "/docs/components/code-block", keywords: ["code", "snippet", "terminal", "syntax highlighting", "shiki", "pre"] },
      { title: "Diff", href: "/docs/components/diff", keywords: ["code", "changes", "patch", "git", "compare", "before and after", "review", "ai", "coding agent"] },
      { title: "Separator", href: "/docs/components/separator", keywords: ["divider", "rule", "hairline", "hr"] },
      { title: "Scroll area", href: "/docs/components/scroll-area", keywords: ["scrollbar", "overflow", "scroll", "pane"] },
      { title: "Resizable", href: "/docs/components/resizable", keywords: ["split", "splitter", "panes", "panels", "split view", "drag", "resize"] },
      { title: "Badge", href: "/docs/components/badge", keywords: ["tag", "chip", "status", "pill"] },
      { title: "Avatar", href: "/docs/components/avatar", keywords: ["avatar group", "profile", "picture", "initials", "team", "user"] },
      { title: "Accordion", href: "/docs/components/accordion" },
      { title: "Collapsible", href: "/docs/components/collapsible", keywords: ["disclosure", "expand", "collapse", "show more"] },
      { title: "Steps", href: "/docs/components/steps", keywords: ["stepper", "wizard", "checkout", "onboarding", "install guide", "numbered", "horizontal"] },
      { title: "Timeline", href: "/docs/components/timeline", keywords: ["activity", "history", "changelog", "events", "milestones", "cv"] },
      { title: "Carousel", href: "/docs/components/carousel", keywords: ["slider", "slideshow", "gallery", "slides", "swipe"] },
      { title: "Card stack", href: "/docs/components/card-stack", keywords: ["swipe", "deck", "cards", "pile", "tinder"] },
      { title: "Image zoom", href: "/docs/components/image-zoom", keywords: ["lightbox", "zoom", "fullscreen", "image", "photo", "case study"] },
      { title: "Compare", href: "/docs/components/compare", keywords: ["before and after", "before after slider", "image comparison", "slider", "photo"] },
      { title: "Kbd", href: "/docs/components/kbd", keywords: ["keyboard", "shortcut", "key"] },
      { title: "Middle truncate", href: "/docs/components/middle-truncate", keywords: ["truncate", "ellipsis", "file name", "filename", "long text"] },
      { title: "Device frame", href: "/docs/components/device-frame" },
    ],
  },
  {
    title: "Chat",
    items: [
      { title: "Conversation", href: "/docs/components/conversation", keywords: ["ai", "chat", "chatbot", "assistant", "messages", "auto-scroll", "log"] },
      { title: "Message", href: "/docs/components/message", keywords: ["ai", "chat", "bubble", "streaming", "answer"] },
      { title: "Marker", href: "/docs/components/marker", keywords: ["ai", "chat", "date", "divider", "system", "separator", "today"] },
      { title: "Prompt input", href: "/docs/components/prompt-input", keywords: ["ai", "chat", "composer", "send", "stop", "textarea"] },
      { title: "Attachment", href: "/docs/components/attachment", keywords: ["ai", "chat", "file", "upload"] },
      { title: "Trace", href: "/docs/components/trace", keywords: ["ai", "chat", "reasoning", "thinking", "tool calls", "steps"] },
      { title: "Questionnaire", href: "/docs/components/questionnaire", keywords: ["ai", "chat", "questions", "survey", "quiz", "wizard", "steps"] },
      { title: "Approval", href: "/docs/components/approval", keywords: ["ai", "chat", "permission", "allow", "deny", "confirm", "human in the loop", "tool calls", "coding agent"] },
      { title: "Sources", href: "/docs/components/sources", keywords: ["ai", "chat", "citation", "citations", "references", "footnotes", "links", "rag"] },
    ],
  },
  {
    title: "Showpieces",
    items: [
      { title: "Background", href: "/docs/components/background", keywords: ["hero", "webgl", "shader", "animated"] },
      { title: "Text reveal", href: "/docs/components/text-reveal", keywords: ["text animation", "animated text", "heading", "headline", "split text", "words", "hero"] },
      { title: "Smooth cursor", href: "/docs/components/smooth-cursor" },
      { title: "Password page", href: "/docs/components/password-page" },
    ],
  },
]

export const DOCS_NAV: DocsNavGroup[] = [
  {
    title: "Getting started",
    items: [
      { title: "Introduction", href: "/docs" },
      { title: "Installation", href: "/docs/installation", keywords: ["setup", "cli", "registry"] },
      { title: "Agents", href: "/docs/agents", keywords: ["ai", "mcp", "prompt", "llms.txt", "claude", "grok build", "cursor"] },
      { title: "Theming", href: "/docs/theming", keywords: ["colours", "colors", "dark mode", "variables"] },
      { title: "Changelog", href: "/docs/changelog", keywords: ["changes", "release notes", "breaking", "update", "upgrade", "what's new"] },
    ],
  },
  ...COMPONENT_GROUPS,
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
  { title: "Door background", page: "Background", href: "/docs/components/background#door-background" },
  { title: "Fold background", page: "Background", href: "/docs/components/background#fold-background" },
  { title: "Black hole background", page: "Background", href: "/docs/components/background#black-hole-background" },
  { title: "Signal background", page: "Background", href: "/docs/components/background#signal-background" },
  { title: "Gallery background", page: "Background", href: "/docs/components/background#gallery-background" },
  { title: "Wall background", page: "Background", href: "/docs/components/background#wall-background" },
  { title: "Event horizon background", page: "Background", href: "/docs/components/background#event-horizon-background" },
  { title: "Beams background", page: "Background", href: "/docs/components/background#beams-background" },
  { title: "City background", page: "Background", href: "/docs/components/background#city-background" },
]

/** Addresses people guess, like /docs/button or /docs/components/copy-button, and the page each one means. */
export const DOCS_REDIRECTS = [
  { source: "/components", destination: "/docs#components" },
  { source: "/docs/components", destination: "/docs#components" },
  { source: "/agents", destination: "/docs/agents" },
  ...COMPONENT_GROUPS.flatMap((group) => group.items).map(({ href }) => ({ source: href.replace("/components", ""), destination: href })),
  ...DOCS_PARTS.flatMap(({ href }) => {
    const name = href.split("#")[1]
    return [`/docs/${name}`, `/docs/components/${name}`].map((source) => ({ source, destination: href }))
  }),
]
