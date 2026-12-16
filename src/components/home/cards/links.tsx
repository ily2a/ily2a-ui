"use client"

import type { ComponentProps } from "react"
import { GitHubLink } from "@/registry/github-link/github-link"
import { TextLink } from "@/registry/text-link/text-link"

export function TextLinkCard() {
  return (
    <>
      <TextLink variant="action" href="#components">Back home</TextLink>
      <TextLink variant="content" href="#components">a link in copy</TextLink>
      <TextLink variant="nav" href="#components">View all projects</TextLink>
    </>
  )
}

export function GitHubCard({ handle, activity }: Pick<ComponentProps<typeof GitHubLink>, "handle" | "activity">) {
  return (
    <p className="text-md text-muted-foreground">
      I also code on my{" "}
      <GitHubLink handle={handle} activity={activity}>
        dark side
      </GitHubLink>
      .
    </p>
  )
}
