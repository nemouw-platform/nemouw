import { ThemeToggle } from "@workspace/ui/components/theme-toggle"
import { useTranslations } from "next-intl"

import { BAR_ICON } from "@/components/navbar/bar-styles"

/** The light/dark switch, labelled and sized for the app's bars */
export function ThemeButton() {
  const t = useTranslations("Common")
  return <ThemeToggle label={t("toggleTheme")} className={BAR_ICON} />
}
