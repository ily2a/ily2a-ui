import { AUTHOR_URL } from "@/constants/site"
import { TextLink } from "@/registry/text-link/text-link"

/** The home page's opening words, also under the full-size backgrounds. */
export function HeroLead() {
  return (
    <p className="text-hero-lead mt-5.5 text-foreground md:mt-5.25 lg:mt-5">
      Buttons, dialogs, menus and moving backgrounds, motion included. It started as{" "}
      <TextLink variant="content" className="text-foreground" href={AUTHOR_URL}>my portfolio</TextLink>. One
      command copies the source into your app, and it takes your theme.
    </p>
  )
}
