import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { registrationService } from "@/services/registration/registration.service";
import { queryKeys } from "@/shared/api/query-keys";

export type RegistrationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

interface Filters {
  page: number;
  pageSize?: number;
  ordering?: string;
  search: string;
  status?: RegistrationStatus;
}

export function useRegistrationController(filters: Filters) {
  return useQuery({
    queryKey: [
      ...queryKeys.registration.all,
      "list",
      filters,
    ],

    queryFn: ({ signal }) =>
      registrationService.registrationRequestsList(
        {
          page: filters.page,
          page_size: filters.pageSize ?? 12,
          ordering: filters.ordering ?? "-created_at",
          search: filters.search.trim() || undefined,
          status: filters.status,
        },
        signal,
      ),

    staleTime: 30_000,
  });
}

export function useRegistrationDetail(id?: string) {
  return useQuery({
    queryKey: [
      ...queryKeys.registration.all,
      "detail",
      id,
    ],

    enabled: Boolean(id),

    queryFn: ({ signal }) =>
      registrationService.registrationRequestsRetrieve(
        id!,
        signal,
      ),

    staleTime: 0,
  });
}

export function useRegistrationMutations() {
  const queryClient = useQueryClient();

  async function invalidate() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.registration.all,
      }),

      queryClient.invalidateQueries({
        queryKey: queryKeys.users.all,
      }),

      queryClient.invalidateQueries({
        queryKey: ["audit"],
      }),
    ]);
  }

  const approve = useMutation({
    mutationFn: ({
      id,
      employee,
    }: {
      id: string;
      employee: string;
    }) =>
      registrationService.registrationRequestsApproveCreate(
        id,
        { employee },
      ),

    onSuccess: invalidate,
  });

  const reject = useMutation({
    mutationFn: (id: string) =>
      registrationService.registrationRequestsRejectCreate(id),

    onSuccess: invalidate,
  });

  return {
    approve,
    reject,
  };
}
