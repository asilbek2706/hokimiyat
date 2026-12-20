import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { extensionsService } from "@/services/extensions/extensions.service";
import { queryKeys } from "@/shared/api/query-keys";

type ExtensionFilters = NonNullable<
  Parameters<typeof extensionsService.extensionRequestsList>[0]
>;

export function useExtensions(
  filters: ExtensionFilters = {},
  enabled = true,
) {
  return useQuery({
    queryKey: [
      ...queryKeys.extensions.all,
      "list",
      filters,
    ],
    queryFn: ({ signal }) =>
      extensionsService.extensionRequestsList(
        filters,
        signal,
      ),
    enabled,
    staleTime: 30_000,
  });
}

export function useExtensionDetail(id?: string) {
  return useQuery({
    queryKey: [
      ...queryKeys.extensions.all,
      "detail",
      id,
    ],
    enabled: Boolean(id),
    queryFn: ({ signal }) =>
      extensionsService.extensionRequestsRetrieve(
        id!,
        signal,
      ),
  });
}

export function useTaskExtensions(
  taskId: string,
  enabled = true,
) {
  return useQuery({
    queryKey: [
      ...queryKeys.extensions.all,
      "task",
      taskId,
    ],
    enabled: Boolean(taskId) && enabled,
    queryFn: ({ signal }) =>
      extensionsService.tasksExtensionRequestsList(
        taskId,
        undefined,
        signal,
      ),
  });
}

export function useExtensionMutations() {
  const queryClient = useQueryClient();

  async function invalidate() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.extensions.all,
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.all,
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.all,
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.audit.all,
      }),
    ]);
  }

  const createExtension = useMutation({
    mutationFn: (
      payload: Parameters<
        typeof extensionsService.extensionRequestsCreate
      >[0],
    ) =>
      extensionsService.extensionRequestsCreate(payload),

    onSuccess: invalidate,
  });

  const decideExtension = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<
        typeof extensionsService.extensionRequestsDecideCreate
      >[1];
    }) =>
      extensionsService.extensionRequestsDecideCreate(
        id,
        payload,
      ),

    onSuccess: invalidate,
  });

  const giveOpinion = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<
        typeof extensionsService.extensionRequestsOpinionCreate
      >[1];
    }) =>
      extensionsService.extensionRequestsOpinionCreate(
        id,
        payload,
      ),

    onSuccess: invalidate,
  });

  return {
    createExtension,
    decideExtension,
    giveOpinion,
  };
}
