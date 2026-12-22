import type { LucideIcon } from "lucide-react";

interface DashboardStatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  color: string;
  background: string;
}

export function DashboardStatCard({
  label,
  value,
  icon: Icon,
  color,
  background,
}: DashboardStatCardProps) {
  return (
    <article className="dashboard-stat-card min-w-0 rounded-[20px] border bg-card p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
      <div
        style={{ color, backgroundColor: background }}
        className="dashboard-stat-icon flex size-11 items-center justify-center rounded-xl"
      >
        <Icon size={22} strokeWidth={1.8} />
      </div>

      <p className="dashboard-stat-label mt-4 text-sm text-muted-foreground">
        {label}
      </p>

      <p className="dashboard-stat-value mt-1 text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
    </article>
  );
}
