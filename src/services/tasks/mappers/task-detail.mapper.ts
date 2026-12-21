import type { ApiSchema } from "@/shared/api/types";
import { mapTaskDocument } from "./task-document.mapper";

export function mapTaskDetail(task: ApiSchema<"TaskDetail">) {
  return {
    id: task.id,
    number: task.number,
    title: task.title,
    description: task.description,

    creatorId: task.creator,
    creatorName: task.creator_name,

    executorId: task.executor,
    executorName: task.executor_name,

    directionId: task.direction,
    directionName: task.direction_name,

    mahallaId: task.mahalla ?? undefined,
    mahallaName: task.mahalla_name,

    groupId: task.group ?? undefined,
    groupName: task.group_name,

    status: task.status,
    requirement: task.requirement,
    approvalRound: task.approval_round,
    reportText: task.report_text,

    createdAt: task.created_at,
    dueAt: task.due_at,
    originalDueAt: task.original_due_at,
    stageDueAt: task.stage_due_at,
    completedAt: task.completed_at ?? undefined,

    isMayorTask: task.is_mayor_task,
    isExtended: task.is_extended,
    isOverdue: task.is_overdue,
    hasDocumentProblem: task.has_document_problem,

    returnReason: task.return_reason,
    cancellationReason: task.cancellation_reason,

    documents: task.documents.map(mapTaskDocument),
    signatures: task.signatures.map((item) => ({
      ...item,
      signerId: item.signer,
      signerName: item.signer_name,
      signedAt: item.signed_at,
      onBehalfOf: item.on_behalf_of ?? undefined,
      documentHashes: Array.isArray(item.document_hashes)
        ? item.document_hashes.filter(
            (hash): hash is string => typeof hash === "string"
          )
        : [],
    })),
    currentSignatures: task.current_signatures.map((item) => ({
      ...item,
      signerId: item.signer,
      signerName: item.signer_name,
      signedAt: item.signed_at,
      onBehalfOf: item.on_behalf_of ?? undefined,
      documentHashes: Array.isArray(item.document_hashes)
        ? item.document_hashes.filter(
            (hash): hash is string => typeof hash === "string"
          )
        : [],
    })),
    timeline: task.timeline.map((item) => ({
      ...item,
      actorName: item.actor_name,
      occurredAt: item.occurred_at,
      fromStatus: item.from_status || undefined,
      toStatus: item.to_status || undefined,
    })),
    comments: task.comments.map((item) => ({
      ...item,
      authorName: item.author_name,
      createdAt: item.created_at,
    })),
    delays: task.delays.map((item) => ({
      ...item,
      responsibleId: item.responsible ?? "",
      responsibleName: item.responsible_name,
    })),
  };
}

export type TaskDetailViewModel = ReturnType<typeof mapTaskDetail>;
