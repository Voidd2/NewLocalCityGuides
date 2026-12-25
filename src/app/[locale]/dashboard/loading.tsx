function Skeleton({ className }: { className: string }) {
  return <div aria-hidden="true" className={`motion-safe:animate-pulse bg-gray-200 ${className}`} />;
}

export default function Loading() {
  return (
    <div aria-busy="true" className="mx-auto max-w-7xl px-4 py-6">
      <Skeleton className="mb-6 h-8 w-48 rounded-lg" />
      <div className="mb-8 rounded-xl border border-gray-100 bg-white p-5">
        <Skeleton className="mb-3 h-5 w-40 rounded" />
        <Skeleton className="h-4 w-64 max-w-full rounded" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="overflow-hidden rounded-xl border border-gray-100 bg-white">
            <Skeleton className="h-32 w-full rounded-none" />
            <div className="space-y-2 p-4">
              <Skeleton className="h-5 w-2/3 rounded" />
              <Skeleton className="h-3 w-24 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
