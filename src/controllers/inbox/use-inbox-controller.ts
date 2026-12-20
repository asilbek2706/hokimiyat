import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { inboxService } from "@/services/inbox/inbox.service";
import type { operations } from "@/shared/api/generated/schema";

export type InboxFilters =
  operations["inbox_list"]["parameters"]["query"];

export function useInbox(filters: InboxFilters = {}, enabled = true) {
  return useQuery({
    queryKey: ["inbox", "list", filters],
    queryFn: ({ signal }) =>
      inboxService.inboxList(filters, signal),
    enabled,
    staleTime: 30000,
  });
}

export function useInboxDetail(id?: string) {
  return useQuery({
    queryKey: ["inbox", "detail", id],
    queryFn: ({ signal }) =>
      inboxService.inboxRetrieve(id!, signal),
    enabled: Boolean(id),
    staleTime: 30000,
  });
}

export function useInboxMutations() {
  const client = useQueryClient();

  const attach = useMutation({
    mutationFn: ({ id, payload }: {
      id: string;
      payload: Parameters<typeof inboxService.inboxAttachCreate>[1];
    }) => inboxService.inboxAttachCreate(id, payload),

    onSuccess: async () => {
      await Promise.all(
        ["inbox", "tasks", "dashboard", "audit"].map(
          (key) => client.invalidateQueries({
            queryKey: [key],
          })
        )
      );
    },
  });

  return { attach };
}
