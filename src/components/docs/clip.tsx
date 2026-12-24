"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { IconButton } from "@/components/docs/icon-button"
import { PauseIcon, PlayIcon } from "@/components/docs/icons"

export interface ClipProps {
  /** The video in public/ios, and its first frame beside it as a .webp. */
  name: string
  /** What it shows, for people who can't see it. */
  label: string
  /** The recording's size: three pixels a point. */
  width: number
  height: number
  /** Nothing in it moves: only the picture. */
  still?: boolean
}

const SIZE = "h-auto w-full max-w-100.5"

/** A recording of a SwiftUI component, looping without sound. It can be paused, and waits for Play under reduced motion. */
export function Clip({ still, ...clip }: ClipProps) {
  // Already small, and at the phone's own pixels.
  if (still) return <Image src={`/ios/${clip.name}.webp`} alt={clip.label} width={clip.width} height={clip.height} loading="eager" unoptimized className={`${SIZE} pb-6`} />
  return <Video {...clip} />
}

function Video({ name, label, width, height }: ClipProps) {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  // Not autoPlay: the server can't know who asked for less motion.
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.current?.play().catch(() => {})
  }, [])

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <video
        ref={video}
        src={`/ios/${name}.mp4`}
        poster={`/ios/${name}.webp`}
        width={width}
        height={height}
        aria-label={label}
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className={SIZE}
      />
      <IconButton
        aria-label={playing ? "Pause the video" : "Play the video"}
        onClick={() => (video.current?.paused ? void video.current.play().catch(() => {}) : video.current?.pause())}
        className="self-end"
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </IconButton>
    </div>
  )
}
