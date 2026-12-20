import {
  useTaskDetail,
  useTaskMutations,
} from "./use-task-actions";

import { useApprovalMutations } from "@/controllers/approvals/use-approval-mutations";
import { useDocumentMutations } from "@/controllers/documents/use-document-controller";
import { useTaskExtensions } from "@/controllers/extensions/use-extension-controller";
import { mapTaskDetail } from "@/services/tasks/mappers/task-detail.mapper";

export function useTaskDetailController(taskId?: string) {
  const detail = useTaskDetail(taskId);
  const actions = useTaskMutations();
  const approvals = useApprovalMutations();
  const documents = useDocumentMutations();

  const extensions = useTaskExtensions(
    taskId ?? "",
    Boolean(taskId),
  );

  const task = detail.data
    ? mapTaskDetail(detail.data)
    : undefined;

  const busy =
    actions.acceptTask.isPending ||
    actions.cancelTask.isPending ||
    actions.changeDeadline.isPending ||
    actions.submitReport.isPending ||
    actions.addComment.isPending ||
    approvals.signTask.isPending ||
    approvals.returnTask.isPending ||
    documents.uploadDocument.isPending ||
    documents.markViewed.isPending;

  return {
    task,
    detail,
    actions,
    approvals,
    documents,
    extensions,
    busy,
  };
}
