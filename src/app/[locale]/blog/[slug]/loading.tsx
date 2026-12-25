function Skeleton({ className }: { className: string }) {
  return <div aria-hidden="true" className={`motion-safe:animate-pulse bg-gray-200 ${className}`} />;
}

export default function Loading() {
  return (
    <div aria-busy="true" className="mx-auto max-w-3xl px-4 py-8">
      <Skeleton className="mb-2 h-4 w-32 rounded" />
      <Skeleton className="mb-4 h-10 w-full max-w-lg rounded-lg" />
      <Skeleton className="mb-8 h-5 w-full max-w-sm rounded" />
      <Skeleton className="mb-8 h-56 w-full rounded-xl" />
      <div className="space-y-4">
        <Skeleton className="h-4 w-full rounded" />
        <Skeleton className="h-4 w-full rounded" />
        <Skeleton className="h-4 w-5/6 rounded" />
        <Skeleton className="h-4 w-full rounded" />
        <Skeleton className="h-4 w-4/5 rounded" />
      </div>
    </div>
  );
}
