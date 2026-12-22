import { Link } from "react-router-dom";
import { CalendarClock, ChevronRight } from "lucide-react";

import type { Role } from "@/shared/constants/permissions";
import type { DashboardModel } from "@/services/dashboard/dashboard.mapper";

import { MetricCard } from "@/shared/components/data-display/metric-card";
import { getDashboardMetrics } from "../dashboard.config";
import { useMobileDashboard } from "@/shared/hooks/use-mobile-dashboard";

interface RoleDashboardMetricsProps {
  role: Exclude<Role, "ADMIN">;
  dashboard: DashboardModel;
}

export function RoleDashboardMetrics({
  role,
  dashboard,
}: RoleDashboardMetricsProps) {
  const mobile = useMobileDashboard();

  const metrics = getDashboardMetrics(role, dashboard);

  const executorMobile = mobile && role === "EXECUTOR";

  const visibleMetrics = executorMobile
    ? metrics.filter((item) => item.key !== "pendingExtensions")
    : metrics;

  return (
    <div className="min-w-0 space-y-3">
      <div
        className={[
          "dashboard-compact-grid grid min-w-0 gap-2 lg:gap-4 lg:grid-cols-3 2xl:grid-cols-4",
          visibleMetrics.length === 6
            ? "grid-cols-3"
            : "grid-cols-2",
        ].join(" ")}
        style={
          executorMobile
            ? {
                gridTemplateColumns:
                  "repeat(3, minmax(0, 1fr))",
              }
            : undefined
        }
      >
        {visibleMetrics.map((metric) => (
          <MetricCard
            key={metric.key}
            label={metric.label}
            value={metric.value}
            icon={metric.icon}
            color={metric.color}
          />
        ))}
      </div>

      {executorMobile && (
        <Link
          to="/extensions"
          className="flex min-h-14 items-center gap-3 rounded-[18px] border border-[#e1e8df] bg-card px-3.5 py-2.5 transition active:scale-[0.98]"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#f5ead4] text-[#99712e]">
            <CalendarClock size={19} strokeWidth={1.8} />
          </span>

          <span className="min-w-0 flex-1 text-[13px] font-semibold text-[#173e3b]">
            Muddat so‘rovlari
          </span>

          <span className="rounded-full bg-[#e5eee8] px-3 py-1 text-xs font-semibold text-[#176b5f]">
            {dashboard.pendingExtensions}
          </span>

          <ChevronRight
            size={17}
            className="text-[#85958c]"
          />
        </Link>
      )}
    </div>
  );
}
