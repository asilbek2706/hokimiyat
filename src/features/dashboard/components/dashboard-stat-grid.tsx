import type { ReactNode } from "react";

interface DashboardStatGridProps {
  children: ReactNode;
}

export function DashboardStatGrid({
  children,
}: DashboardStatGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-6">
      {children}
    </div>
  );
}
