"use client"

import { cn } from "@workspace/ui/lib/utils"
import { useTranslations } from "next-intl"
import * as React from "react"

import { SectionHeading } from "@/features/home/section-heading"

import { StepScene } from "./scenes"
import { STEPS, type StepKey } from "./steps"
import { useScrollStep } from "./use-scroll-step"

/**
 * #how-it-works: search, check the profile, message the specialist. The
 * section stays pinned while the page scrolls through it, one step per
 * screen, swapping the words and the picture: the title and the step's
 * words on one side, the picture on the other, centered against them both.
 * Without that (on the server, before the page wakes up, for less motion)
 * the steps follow each other.
 */
export function HowItWorks() {
  const t = useTranslations("Home.how")
  const track = React.useRef<HTMLDivElement>(null)
  const pinned = React.useRef<HTMLDivElement>(null)
  const { pins, active, scale } = useScrollStep(track, pinned, STEPS.length)

  const heading = (
    <SectionHeading id="how-title" eyebrow={t("eyebrow")} title={t("title")} />
  )

  if (!pins) {
    return (
      <section
        id="how-it-works"
        aria-labelledby="how-title"
        className="flex scroll-mt-28 flex-col gap-12"
      >
        {heading}
        <ol className="flex flex-col gap-16">
          {STEPS.map((step, index) => (
            <li
              key={step}
              className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16"
            >
              <StepText step={step} index={index} />
              <StepScene step={step} active />
            </li>
          ))}
        </ol>
      </section>
    )
  }

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-title"
      className="scroll-mt-28"
    >
      {/* As tall as one screen per step: scrolling through it plays them */}
      <div
        ref={track}
        className="relative"
        style={{ height: `${STEPS.length * 100}svh` }}
      >
        <div
          ref={pinned}
          className="sticky top-20 flex h-[calc(100svh-5rem)] items-center py-6"
        >
          <div
            className="grid w-full items-center gap-6 lg:grid-cols-2 lg:gap-16"
            style={scale < 1 ? { transform: `scale(${scale})` } : undefined}
          >
            {/* The title stays while the steps change under it; the picture
                is centered against both */}
            <div className="flex flex-col gap-6 lg:gap-10">
              {heading}
              <div className="flex flex-col gap-6 lg:gap-8">
                <StepProgress active={active} />
                {/* Every step's words, in one place: only the active one shows */}
                <ol className="grid">
                  {STEPS.map((step, index) => (
                    <li
                      key={step}
                      aria-current={index === active ? "step" : undefined}
                      className={cn(
                        "transition duration-500 ease-out [grid-area:1/1]",
                        index === active
                          ? "translate-y-0 opacity-100"
                          : "pointer-events-none translate-y-4 opacity-0"
                      )}
                    >
                      <StepText step={step} index={index} />
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <div className="grid">
              {STEPS.map((step, index) => (
                <StepScene
                  key={step}
                  step={step}
                  active={index === active}
                  className={cn(
                    "transition-opacity duration-500 [grid-area:1/1]",
                    index === active ? "opacity-100" : "opacity-0"
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function StepText({ step, index }: { step: StepKey; index: number }) {
  const t = useTranslations("Home.how")

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-bold text-muted-foreground">
        {t("stepOf", { step: index + 1, count: STEPS.length })}
      </p>
      <h3 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
        {t(`steps.${step}.title`)}
      </h3>
      <p className="max-w-lg text-lg text-pretty text-muted-foreground">
        {t(`steps.${step}.text`)}
      </p>
    </div>
  )
}

/** One bar per step, filled up to the one showing */
function StepProgress({ active }: { active: number }) {
  return (
    <div aria-hidden className="flex max-w-xs gap-2">
      {STEPS.map((step, index) => (
        <span
          key={step}
          className={cn(
            "h-1.5 flex-1 rounded-full transition-colors duration-500",
            index <= active ? "bg-primary" : "bg-muted"
          )}
        />
      ))}
    </div>
  )
}
