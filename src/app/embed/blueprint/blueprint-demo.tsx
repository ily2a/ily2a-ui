"use client"

import { useState } from "react"
import { Button } from "@/registry/button/button"
import { Blueprint } from "@/components/docs/blueprint-card"
import { OTPDemo } from "@/components/demos/otp-demo"
import { SliderCard } from "@/components/home/cards/choices"

const name = (text: string) => <p className="heading-sub border-t border-glass-border px-6 py-4 text-foreground">{text}</p>

/** Two of the home page's cards. A new key starts them from the drawing again. */
export function BlueprintDemo() {
  const [round, setRound] = useState(0)
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 tab:gap-8 tab:px-8">
      <ul role="list" key={round} className="grid w-full grid-cols-1 gap-4 tab:grid-cols-2">
        <Blueprint reveal parts={{ box: "[data-slot=otp-input-slot]" }} footer={name("OTP input")}>
          <OTPDemo />
        </Blueprint>
        <Blueprint reveal space={152} parts={{ thumb: "[data-slot=slider-thumb]", track: "[data-slot=slider-track]" }} footer={name("Slider")}>
          <SliderCard />
        </Blueprint>
      </ul>
      <Button variant="glass" onClick={() => setRound((n) => n + 1)}>Draw them again</Button>
    </div>
  )
}
