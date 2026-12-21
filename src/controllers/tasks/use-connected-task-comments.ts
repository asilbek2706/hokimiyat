import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";
import { queryKeys } from "@/shared/api/query-keys";
import type { ApiSchema } from "@/shared/api/types";

type CommentRecord = ApiSchema<"TaskDetail">["comments"][number];

export function useConnectedTaskComments(taskId?: string) {
  return useQuery({
    queryKey: [
      ...queryKeys.tasks.comments(taskId ?? ""),
      "connected",
    ],

    enabled: Boolean(taskId),

    queryFn: async ({ signal }) => {
      const response = await apiClient.get<CommentRecord[]>(
        `tasks/${encodeURIComponent(taskId!)}/comments/`,
        { signal },
      );

      return response.data.map((item) => ({
        id: item.id,
        authorName: item.author_name,
        text: item.text,
        createdAt: item.created_at,
      }));
    },

    staleTime: 15_000,
  });
}
