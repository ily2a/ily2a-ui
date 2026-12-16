"use client"

import { Button } from "@/registry/button/button"

const work = () => new Promise<void>((resolve) => setTimeout(resolve, 2000))

export function SaveDemo() {
  return (
    <>
      <Button onClick={work} pendingAnnouncement="Saving">Save</Button>
      <Button variant="glass" onClick={work} pendingAnnouncement="Publishing">Publish the page</Button>
      <Button variant="destructive" onClick={work} pendingAnnouncement="Deleting">Delete</Button>
    </>
  )
}
