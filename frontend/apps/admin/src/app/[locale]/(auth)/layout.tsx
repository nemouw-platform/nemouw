import { AuthShell } from "@workspace/auth/shell/auth-shell"
import { useTranslations } from "next-intl"

import { BrandPanel } from "@/features/auth/components/brand-panel"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const t = useTranslations("Metadata")
  return (
    <AuthShell aside={<BrandPanel />} homeLabel={t("title")}>
      {children}
    </AuthShell>
  )
}
