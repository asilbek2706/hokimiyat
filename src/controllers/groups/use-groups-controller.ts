import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { groupsService } from "@/services/groups/groups.service";
import type { operations } from "@/shared/api/generated/schema";

type Filters = operations["groups_list"]["parameters"]["query"];

export function useGroups(filters: Filters = {}) {
  return useQuery({
    queryKey: ["groups", "list", filters],
    queryFn: ({ signal }) =>
      groupsService.groupsList(filters, signal),
    staleTime: 30000,
  });
}

export function useGroupDetail(id?: string) {
  return useQuery({
    queryKey: ["groups", "detail", id],
    enabled: Boolean(id),
    queryFn: ({ signal }) =>
      groupsService.groupsRetrieve(id!, signal),
  });
}

export function useGroupMutations() {
  const client = useQueryClient();

  const invalidate = async () => {
    await Promise.all(
      ["groups", "audit", "dashboard", "tasks"].map(
        (key) => client.invalidateQueries({ queryKey: [key] })
      )
    );
  };

  const create = useMutation({
    mutationFn: (
      body: Parameters<typeof groupsService.groupsCreate>[0]
    ) => groupsService.groupsCreate(body),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, body }: {
      id: string;
      body: Parameters<typeof groupsService.groupsUpdate>[1];
    }) => groupsService.groupsUpdate(id, body),
    onSuccess: invalidate,
  });

  const patch = useMutation({
    mutationFn: ({ id, body }: {
      id: string;
      body: Parameters<typeof groupsService.groupsPartialUpdate>[1];
    }) => groupsService.groupsPartialUpdate(id, body),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      groupsService.groupsDestroy(id),
    onSuccess: invalidate,
  });

  return { create, update, patch, remove };
}
