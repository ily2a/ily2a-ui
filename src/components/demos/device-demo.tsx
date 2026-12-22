"use client"

import { useState } from "react"
import { Button } from "@/registry/button/button"
import { DeviceFrame, DeviceSwitch, type Device } from "@/registry/device-frame/device-frame"

const TASKS = ["Pick the type", "Draw the icons", "Fix the focus ring", "Ship the page"]

/** A small live page: what's ticked stays ticked when the device changes. */
export function Checklist() {
  const [done, setDone] = useState<string[]>(TASKS.slice(0, 1))
  const toggle = (task: string) =>
    setDone((all) => (all.includes(task) ? all.filter((other) => other !== task) : [...all, task]))
  return (
    <div className="@container size-full bg-background text-foreground">
      <div className="mx-auto flex size-full max-w-200 flex-col justify-center gap-8 p-8">
        <div>
          <p className="text-40 font-bold -tracking-1 @3xl:text-[64px]">Launch day</p>
          <p className="text-20 text-muted-foreground @3xl:text-32">{done.length} of {TASKS.length} done</p>
        </div>
        <ul role="list" className="flex flex-col gap-3">
          {TASKS.map((task) => {
            const checked = done.includes(task)
            return (
              <li key={task}>
                <button
                  type="button"
                  aria-pressed={checked}
                  onClick={() => toggle(task)}
                  className="flex w-full items-center gap-4 rounded-card border border-glass-border bg-glass-bg p-5 text-left text-20 font-medium @3xl:p-7 @3xl:text-32"
                >
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full border border-primary @3xl:size-10 ${checked ? "bg-primary text-primary-foreground" : ""}`}
                  >
                    {checked && (
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-2/3" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 14L8.5 17.5L19 6.5" />
                      </svg>
                    )}
                  </span>
                  {task}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export function DeviceDemo() {
  const [device, setDevice] = useState<Device>("browser")
  const [fullscreen, setFullscreen] = useState(false)
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <DeviceSwitch value={device} onValueChange={setDevice} />
        <Button variant="glass" className="h-8 px-3 text-14" onClick={() => setFullscreen(true)}>Full screen</Button>
      </div>
      {/* Widths that give both devices about the same height, so switching doesn't move the page. */}
      <div className="flex w-full items-center justify-center tab:h-112">
        <DeviceFrame
          device={device}
          url="ily2a.net/launch"
          fullscreen={fullscreen}
          onFullscreenChange={setFullscreen}
          label="Launch checklist, full screen"
          className={device === "phone" ? "max-w-52" : "max-w-140"}
        >
          <Checklist />
        </DeviceFrame>
      </div>
    </div>
  )
}
