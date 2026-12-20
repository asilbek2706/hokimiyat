import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { tasksService } from "@/services/tasks/tasks.service";
import { queryKeys } from "@/shared/api/query-keys";
import { getApiError } from "@/shared/api/error";

import {
  demoEnabled,
  useSessionStore,
} from "@/stores/auth/session.store";

import type { operations } from "@/shared/api/generated/schema";

export type TaskFilters = NonNullable<
  operations["tasks_list"]["parameters"]["query"]
>;

export function useTasksController(
  filters: TaskFilters = {},
) {
  const user = useSessionStore((state) => state.user);

  const enabled =
    Boolean(user) &&
    !demoEnabled &&
    user?.role !== "ADMIN";

  const query = useQuery({
    queryKey: queryKeys.tasks.list({
      ...filters,
      userId: user?.id,
    }),

    queryFn: ({ signal }) =>
      tasksService.tasksList(filters, signal),

    enabled,

    placeholderData: keepPreviousData,
  });

  return {
    tasks: query.data?.results ?? [],
    total: query.data?.count ?? 0,

    hasNextPage: Boolean(query.data?.next),
    hasPreviousPage: Boolean(query.data?.previous),

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,

    error: query.error
      ? getApiError(query.error)
      : null,

    refetch: query.refetch,
    enabled,
  };
}
