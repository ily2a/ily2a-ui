"use client"

import { Message } from "@/registry/message/message"
import { CitedText, SourceList, type Source } from "@/registry/sources/sources"

const SOURCES: Source[] = [
  { title: "OTP input", href: "/docs/components/otp-input", site: "ui.ily2a.net", description: "The boxes for a login code, where paste and autofill work. They shake when it's wrong, and show a tick when it's right." },
  { title: "autocomplete attribute", href: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete", description: "one-time-code tells the browser the field takes a code sent to the person, so it can offer to fill it in." },
  { title: "Understanding Accessible Authentication", href: "https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html", description: "Letting people paste a code, or have it filled in, means they don't have to remember it or type it out." },
]

export function SourcesDemo() {
  return (
    <div className="flex w-full max-w-120 flex-col gap-4">
      <Message from="assistant">
        <CitedText sources={SOURCES}>
          {"Use one field per code, not a password field [1]. Mark it one-time-code, and phones offer the code from the text message [2]. Always let people paste it: typing it out from memory is a test some can't pass [2][3]."}
        </CitedText>
      </Message>
      <SourceList sources={SOURCES} />
    </div>
  )
}
