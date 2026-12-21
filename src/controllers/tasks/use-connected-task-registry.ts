import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";
import { mapTaskDetail } from "@/services/tasks/mappers/task-detail.mapper";
import { useSessionStore } from "@/stores/auth/session.store";
import type { ApiSchema } from "@/shared/api/types";

interface FullTaskResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: ApiSchema<"TaskDetail">[];
}

export function useConnectedTaskRegistry(
  mode: "all" | "documents" | "approvals",
  enabled = true,
) {
  const user = useSessionStore((state) => state.user);

  return useQuery({
    queryKey: [
      "tasks",
      "full-registry",
      mode === "approvals" ? "approvals" : "documents",
      user?.id,
      user?.role,
    ],

    enabled: enabled && Boolean(user),
    staleTime: 15_000,

    queryFn: async ({ signal }) => {
      const tasks = new Map<
        string,
        ReturnType<typeof mapTaskDetail>
      >();

      let page = 1;

      while (true) {
        const response = await apiClient.get<FullTaskResponse>(
          "tasks/",
          {
            signal,
            params: {
              full: true,
              page,
              page_size: 100,
              awaiting_me:
                mode === "approvals" ? true : undefined,
            },
          },
        );

        const data = response.data;
        const previousSize = tasks.size;

        for (const item of data.results) {
          tasks.set(item.id, mapTaskDetail(item));
        }

        if (!data.next) break;

        if (tasks.size === previousSize) {
          throw new Error("Sahifalashda xatolik yuz berdi.");
        }

        page++;
      }

      return Array.from(tasks.values());
    },
  });
}
