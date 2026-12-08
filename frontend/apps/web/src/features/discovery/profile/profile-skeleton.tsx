import { Skeleton } from "@workspace/ui/components/skeleton"

/** The profile's blocks while it loads */
export function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <Skeleton className="h-[28rem] w-full rounded-[2.5rem]" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 rounded-[2rem]" />
        ))}
      </div>
      <Skeleton className="h-64 w-full rounded-[2.5rem]" />
    </div>
  )
}
