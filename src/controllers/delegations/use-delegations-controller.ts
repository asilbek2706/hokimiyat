import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { delegationsService } from "@/services/delegations/delegations.service";
import { queryKeys } from "@/shared/api/query-keys";
import type { ApiSchema } from "@/shared/api/types";

export type Delegation = ApiSchema<"Delegation">;
export type CreateDelegation = ApiSchema<"DelegationRequest">;

export interface DelegationFilters {
  pageSize?: number;
  ordering?: string;
  search?: string;
  page: number;
  owner?: string;
  substitute?: string;
}

export function useDelegationsController(
  filters: DelegationFilters,
) {
  return useQuery({
    queryKey: [
      ...queryKeys.delegations.all,
      "list",
      filters,
    ],

    queryFn: ({ signal }) =>
      delegationsService.delegationsList(
        {
          page: filters.page,
          page_size: filters.pageSize ?? 12,
          ordering: filters.ordering ?? "-created_at",
          search: filters.search?.trim() || undefined,
          owner: filters.owner || undefined,
          substitute: filters.substitute || undefined,
        },
        signal,
      ),

    staleTime: 30_000,
  });
}

export function useDelegationDetailController(id?: string) {
  return useQuery({
    queryKey: [
      ...queryKeys.delegations.all,
      "detail",
      id,
    ],

    enabled: Boolean(id),

    queryFn: ({ signal }) =>
      delegationsService.delegationsRetrieve(id!, signal),
  });
}

export function useDelegationMutations() {
  const queryClient = useQueryClient();

  async function invalidate() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.all,
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.all,
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.extensions.all,
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.delegations.all,
      }),

      queryClient.invalidateQueries({
        queryKey: ["audit"],
      }),

      queryClient.invalidateQueries({
        queryKey: queryKeys.auth.me,
      }),
    ]);
  }

  const create = useMutation({
    mutationFn: (payload: CreateDelegation) =>
      delegationsService.delegationsCreate(payload),

    onSuccess: invalidate,
  });

  const revoke = useMutation({
    mutationFn: (id: string) =>
      delegationsService.delegationsRevokeCreate(id),

    onSuccess: invalidate,
  });

  return {
    create,
    revoke,
  };
}
