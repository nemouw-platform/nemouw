"use client"

import { cn } from "@workspace/ui/lib/utils"

import type { StepKey } from "../steps"
import { ContactScene } from "./contact-scene"
import { SceneMotion } from "./parts"
import { ProfileScene } from "./profile-scene"
import { SearchScene } from "./search-scene"

const SCENES = {
  search: { Scene: SearchScene, backdrop: "bg-secondary" },
  profile: { Scene: ProfileScene, backdrop: "bg-warm" },
  contact: { Scene: ContactScene, backdrop: "bg-whatsapp/15" },
} satisfies Record<
  StepKey,
  { Scene: React.ComponentType<{ active: boolean }>; backdrop: string }
>

/**
 * The step as a little illustrated scene with Nemouw's characters. Its
 * labels and bubbles come in one after another when the step becomes the
 * one showing; the characters move a little all the time (not for visitors
 * who ask for less motion). Decorative: the step's text says it all.
 */
export function StepScene({
  step,
  active,
  className,
}: {
  step: StepKey
  active: boolean
  className?: string
}) {
  const { Scene, backdrop } = SCENES[step]

  return (
    <div
      aria-hidden
      className={cn(
        "@container relative aspect-[6/5] w-full overflow-hidden rounded-[2.5rem]",
        backdrop,
        className
      )}
    >
      <SceneMotion />
      <Scene active={active} />
    </div>
  )
}
