import { useMutation, useQueryClient } from "@tanstack/react-query";

import { approvalsService } from "@/services/approvals/approvals.service";
import { queryKeys } from "@/shared/api/query-keys";

export function useApprovalMutations() {
  const queryClient = useQueryClient();

  async function invalidate() {
    await Promise.all([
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

  const signTask = useMutation({
    mutationFn: (id: string) =>
      approvalsService.tasksSignCreate(id),
    onSuccess: invalidate,
  });

  const returnTask = useMutation({
    mutationFn: ({
      id,
      reason,
    }: {
      id: string;
      reason: string;
    }) =>
      approvalsService.tasksReturnCreate(id, {
        reason: reason.trim(),
      }),
    onSuccess: invalidate,
  });

  const bulkSign = useMutation({
    mutationFn: (
      payload: Parameters<
        typeof approvalsService.tasksBulkSignCreate
      >[0],
    ) => approvalsService.tasksBulkSignCreate(payload),
    onSuccess: invalidate,
  });

  return {
    signTask,
    returnTask,
    bulkSign,
  };
}
