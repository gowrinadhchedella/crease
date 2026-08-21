import { Skeleton, ListSkeleton } from "@/components/shared/LoadingSkeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-3 h-4 w-64" />
      <div className="mt-8">
        <Skeleton className="mb-3 h-4 w-40" />
        <ListSkeleton count={3} />
      </div>
    </div>
  );
}
