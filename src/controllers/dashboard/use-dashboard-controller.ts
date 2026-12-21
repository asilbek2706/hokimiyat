import { useQuery } from "@tanstack/react-query";

import { dashboardService } from "@/services/dashboard/dashboard.service";
import { getApiError } from "@/shared/api/error";
import { queryKeys } from "@/shared/api/query-keys";
import { useSessionStore } from "@/stores/auth/session.store";

export function useDashboardController() {
  const user = useSessionStore((state) => state.user);

  const query = useQuery({
    queryKey: [
      ...queryKeys.dashboard.all,
      user?.id,
      user?.role,
    ],

    queryFn: ({ signal }) =>
      dashboardService.dashboardRetrieve(signal),

    enabled: Boolean(user) && user?.role !== "ADMIN",

    staleTime: 60_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  });

  return {
    user,
    dashboard: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,

    error: query.error
      ? getApiError(query.error)
      : null,

    refresh: query.refetch,
  };
}
