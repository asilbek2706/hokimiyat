import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { documentsService } from "@/services/documents/documents.service";
import { queryKeys } from "@/shared/api/query-keys";

export function useTaskDocuments(
  taskId: string,
  page = 1,
  enabled = true,
) {
  return useQuery({
    queryKey: [
      ...queryKeys.tasks.documents(taskId),
      page,
    ],
    enabled: Boolean(taskId) && enabled,
    queryFn: ({ signal }) =>
      documentsService.tasksDocumentsList(
        taskId,
        { page, page_size: 20 },
        signal,
      ),
    staleTime: 15_000,
  });
}

export function useDocumentMutations() {
  const queryClient = useQueryClient();

  async function invalidate(taskId: string) {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.detail(taskId),
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.documents(taskId),
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.audit.all,
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.all,
      }),
    ]);
  }

  const uploadDocument = useMutation({
    mutationFn: ({
      taskId,
      data,
    }: {
      taskId: string;
      data: FormData;
    }) =>
      documentsService.tasksDocumentsCreate(taskId, data),

    onSuccess: (_, variables) =>
      invalidate(variables.taskId),
  });

  const markViewed = useMutation({
    mutationFn: ({
      taskId,
      documentId,
    }: {
      taskId: string;
      documentId: string;
    }) =>
      documentsService.tasksDocumentsViewCreate(
        documentId,
        taskId,
      ),

    onSuccess: (_, variables) =>
      invalidate(variables.taskId),
  });

  return {
    uploadDocument,
    markViewed,
  };
}
