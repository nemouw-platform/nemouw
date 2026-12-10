import { AdminHeader } from "@/components/admin-header"

/** Every signed-in admin page: the bar, then the page */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col bg-muted/30">
      <AdminHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6">
        {children}
      </main>
    </div>
  )
}
