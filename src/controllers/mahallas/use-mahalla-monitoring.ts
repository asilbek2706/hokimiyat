import { useQuery } from "@tanstack/react-query";
import { mahallasService } from "@/services/mahallas/mahallas.service";
import { tasksService } from "@/services/tasks/tasks.service";

export function useMahallaMonitoring(month: string) {
  const mahallas = useQuery({
    queryKey: ["mahallas", "monitoring"],
    queryFn: async ({ signal }) => {
      const first = await mahallasService.mahallasList({
        page: 1,
        page_size: 100,
        ordering: "name",
      }, signal);

      const results = [...first.results];
      let next = first.next;
      let page = 1;

      while (next) {
        const response = await mahallasService.mahallasList({
          page: ++page,
          page_size: 100,
          ordering: "name",
        }, signal);

        results.push(...response.results);
        next = response.next;
      }

      return results;
    },
    staleTime: 60000,
  });

  const tasks = useQuery({
    queryKey: ["tasks", "mahalla-monitoring", month],
    queryFn: async ({ signal }) => {
      const first = await tasksService.tasksList({
        page: 1,
        page_size: 100,
      }, signal);

      const results = [...first.results];
      let next = first.next;
      let page = 1;

      while (next) {
        const response = await tasksService.tasksList({
          page: ++page,
          page_size: 100,
        }, signal);

        results.push(...response.results);
        next = response.next;
      }

      return results;
    },
    staleTime: 60000,
  });

  return {
    mahallas: mahallas.data ?? [],
    tasks: tasks.data ?? [],
    isLoading: mahallas.isLoading || tasks.isLoading,
    isError: mahallas.isError || tasks.isError,
    refresh: () => Promise.all([
      mahallas.refetch(),
      tasks.refetch(),
    ]),
  };
}
