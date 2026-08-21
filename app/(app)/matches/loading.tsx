import { ListSkeleton } from "@/components/shared/LoadingSkeleton";
import { Skeleton } from "@/components/shared/LoadingSkeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-3 h-4 w-64" />
      <div className="mt-6">
        <ListSkeleton count={6} />
      </div>
    </div>
  );
}
