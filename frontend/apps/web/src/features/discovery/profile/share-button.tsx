"use client"

import { cn } from "@workspace/ui/lib/utils"
import { CheckIcon, Share2Icon } from "lucide-react"
import { useTranslations } from "next-intl"
import * as React from "react"

/**
 * Shares the page through the device's share sheet (phones), else copies
 * its link and says so for a moment
 */
export function ShareButton({
  title,
  className,
}: {
  title: string
  className?: string
}) {
  const t = useTranslations("PublicProfile.share")
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function share() {
    const url = window.location.href
    if (navigator.share) {
      // Closing the share sheet rejects: nothing to report
      await navigator.share({ title, url }).catch(() => {})
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      // No clipboard access (an insecure page): leave the button as it is
    }
  }

  return (
    <button
      type="button"
      onClick={() => void share()}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 ring-white/30 transition-colors outline-none hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-ring/50 [&_svg]:size-4",
        className
      )}
    >
      {copied ? <CheckIcon aria-hidden /> : <Share2Icon aria-hidden />}
      {/* Announced when it changes to "Link copied" */}
      <span aria-live="polite">{copied ? t("copied") : t("action")}</span>
    </button>
  )
}
