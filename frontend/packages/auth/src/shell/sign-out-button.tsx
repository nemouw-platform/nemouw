"use client"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { LoaderCircleIcon, LogOutIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import * as React from "react"

import { useAuthConfig } from "../config"
import { signOut } from "../session/end-session"
import { BAR_BUTTON } from "./bar-styles"

/** Logs out and opens the login page (a full page load) */
export function SignOutButton({
  className,
  size = "default",
}: {
  className?: string
  size?: "default" | "lg"
}) {
  const t = useTranslations("Common")
  const { api } = useAuthConfig()
  const [pending, setPending] = React.useState(false)

  return (
    <Button
      variant="ghost"
      size={size}
      className={cn(BAR_BUTTON, className)}
      disabled={pending}
      onClick={() => {
        setPending(true)
        signOut(() => api.logout())
      }}
    >
      {pending ? (
        <LoaderCircleIcon className="animate-spin" data-icon="inline-start" />
      ) : (
        <LogOutIcon data-icon="inline-start" className="rtl:-scale-x-100" />
      )}
      {t("signOut")}
    </Button>
  )
}
