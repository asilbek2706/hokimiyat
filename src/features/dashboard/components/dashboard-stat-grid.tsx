import type { ReactNode } from "react";

interface DashboardStatGridProps {
  children: ReactNode;
}

export function DashboardStatGrid({
  children,
}: DashboardStatGridProps) {
  return (
    <div className="dashboard-compact-grid grid grid-cols-3 gap-2 lg:gap-4 lg:grid-cols-3 2xl:grid-cols-6">
      {children}
    </div>
  );
}
