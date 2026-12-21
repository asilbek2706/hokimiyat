import { useQuery } from "@tanstack/react-query";
import { tasksService } from "@/services/tasks/tasks.service";

export function useExtensionTaskOptions(
  enabled: boolean,
  page: number,
) {
  return useQuery({
    queryKey: ["tasks", "extension-options", page],
    enabled,
    queryFn: ({ signal }) =>
      tasksService.tasksList(
        { page, page_size: 50 },
        signal,
      ),
    staleTime: 30_000,
  });
}
