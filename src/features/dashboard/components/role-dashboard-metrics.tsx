import type { Role } from "@/shared/constants/permissions";
import type { DashboardModel } from "@/services/dashboard/dashboard.mapper";

import { MetricCard } from "@/shared/components/data-display/metric-card";
import { getDashboardMetrics } from "../dashboard.config";

interface RoleDashboardMetricsProps {
  role: Exclude<Role, "ADMIN">;
  dashboard: DashboardModel;
}

export function RoleDashboardMetrics({
  role,
  dashboard,
}: RoleDashboardMetricsProps) {
  const metrics = getDashboardMetrics(role, dashboard);

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-4">
      {metrics.map((metric) => (
        <MetricCard
          key={metric.key}
          label={metric.label}
          value={metric.value}
          icon={metric.icon}
          color={metric.color}
        />
      ))}
    </div>
  );
}
