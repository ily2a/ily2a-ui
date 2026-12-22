"use client"

import { Resizable, ResizableHandle, ResizablePanel } from "@/registry/resizable/resizable"

const PANE = "flex h-full flex-col gap-1 p-4 text-sm leading-normal"

export function ResizableDemo() {
  return (
    <div className="h-80 w-full max-w-2xl overflow-hidden rounded-xl border border-(--glass-border) bg-(--glass-bg)">
      <Resizable>
        <ResizablePanel defaultSize={30} minSize={20} collapsible>
          <div className={PANE}>
            <span className="font-medium text-foreground">Files</span>
            <span className="text-muted-foreground">app.tsx</span>
            <span className="text-muted-foreground">globals.css</span>
            <span className="text-muted-foreground">README.md</span>
          </div>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize files" grip />
        <ResizablePanel minSize={40}>
          <Resizable orientation="vertical">
            <ResizablePanel defaultSize={65} minSize={30}>
              <div className={PANE}>
                <span className="font-medium text-foreground">app.tsx</span>
                <span className="text-muted-foreground">Drag a line, or focus it and use the arrow keys. Enter folds the files away.</span>
              </div>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize terminal" />
            <ResizablePanel minSize={20}>
              <div className={PANE}>
                <span className="font-medium text-foreground">Terminal</span>
                <span className="font-mono text-muted-foreground">npm run dev</span>
              </div>
            </ResizablePanel>
          </Resizable>
        </ResizablePanel>
      </Resizable>
    </div>
  )
}

export function SplitDemo() {
  return (
    <div className="h-36 w-full max-w-80 overflow-hidden rounded-xl border border-(--glass-border) bg-(--glass-bg)">
      <Resizable>
        <ResizablePanel defaultSize={40} minSize={25}>
          <div className={PANE}>
            <span className="font-medium text-foreground">Inbox</span>
            <span className="text-muted-foreground">12 unread</span>
          </div>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize inbox" grip />
        <ResizablePanel minSize={30}>
          <div className={PANE}>
            <span className="font-medium text-foreground">Message</span>
            <span className="text-muted-foreground">Drag the line.</span>
          </div>
        </ResizablePanel>
      </Resizable>
    </div>
  )
}
