interface PageSkeletonProps {
  cards?: number;
  rows?: number;
}

export function PageSkeleton({ cards = 4, rows = 5 }: PageSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Ma'lumotlar yuklanmoqda"
      className="animate-pulse space-y-5"
    >
      <div className="space-y-3">
        <div className="h-8 w-56 rounded-xl bg-[#dce4dc]" />
        <div className="h-4 w-72 max-w-full rounded-lg bg-[#e1e7df]" />
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: cards }, (_, index) => (
          <div
            key={index}
            className="space-y-4 rounded-[22px] border bg-card p-5"
          >
            <div className="size-12 rounded-2xl bg-[#e3eae3]" />
            <div className="h-4 w-3/4 rounded-lg bg-[#e3eae3]" />
            <div className="h-7 w-16 rounded-lg bg-[#dce5dd]" />
          </div>
        ))}
      </div>

      <div className="space-y-5 rounded-[22px] border bg-card p-6">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="h-12 rounded-xl bg-[#eef1eb]" />
        ))}
      </div>
    </div>
  );
}
