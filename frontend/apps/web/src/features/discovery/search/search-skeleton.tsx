import { Skeleton } from "@workspace/ui/components/skeleton"

/** The search page's blocks while it loads */
export function SearchSkeleton() {
  return (
    <div className="flex flex-col gap-5">
      <Skeleton className="h-64 w-full rounded-[2.5rem]" />
      <div className="flex gap-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-10 w-28 rounded-full" />
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-40 w-full rounded-[2rem]" />
      ))}
    </div>
  )
}
