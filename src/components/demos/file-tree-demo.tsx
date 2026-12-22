"use client"

import { useState } from "react"
import { CodeBlock } from "@/registry/code-block/code-block"
import { FileTree } from "@/registry/file-tree/file-tree"

const FILES: Record<string, string> = {
  "app/layout.tsx": `import "./globals.css"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}`,
  "app/page.tsx": `import { Button } from "@/components/ily2a/button"

export default function Home() {
  return <Button>Book a call</Button>
}`,
  "app/globals.css": `@import "@ui-sdk/core/layer.css";
@import "tailwindcss";`,
  "components/ily2a/button.tsx": `export function Button(props: ButtonProps) {
  // …
}`,
  "lib/utils.ts": `import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}`,
  "components.json": `{
  "registries": {
    "@ily2a": "https://ui.ily2a.net/r/{name}.json"
  }
}`,
  "package.json": `{
  "name": "my-app",
  "private": true
}`,
}

export function FileTreeDemo() {
  const [file, setFile] = useState("app/page.tsx")
  return (
    <div className="@container w-full">
      <div className="grid gap-4 @xl:grid-cols-[13rem_minmax(0,1fr)]">
        <FileTree
          aria-label="Project"
          paths={Object.keys(FILES)}
          defaultExpanded={["app"]}
          defaultValue={file}
          activation="automatic"
          // A folder opens; a file shows here.
          onValueChange={(value) => value && value in FILES && setFile(value)}
        />
        <CodeBlock title={file} code={FILES[file]!} lineNumbers />
      </div>
    </div>
  )
}
