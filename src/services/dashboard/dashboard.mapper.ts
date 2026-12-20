import type { DashboardResponse } from "./dashboard.schema";

export function mapDashboard(data: DashboardResponse) {
  const status = data.by_status;

  return {
    total: data.total,

    completed: status.COMPLETED,

    execution:
      status.NEW +
      status.IN_PROGRESS +
      status.RETURNED,

    signing:
      status.DEPUTY_REVIEW +
      status.FINAL_REVIEW,

    deputyReview: status.DEPUTY_REVIEW,
    finalReview: status.FINAL_REVIEW,

    returned: status.RETURNED,
    cancelled: status.CANCELLED,

    overdue: data.overdue,
    dueToday: data.due_today,

    completedOnTime: data.completed_on_time,
    completedLate: data.completed_late,

    extended: data.extended,
    mayorTasks: data.mayor_tasks,

    onTimeRate: data.on_time_rate,

    pendingExtensions: data.pending_extensions,

    unclassifiedDocuments:
      data.unclassified_documents,

    directions: data.by_direction.map((item) => ({
      id: item.direction_id,
      name: item.name || "Yo'nalish belgilanmagan",
      total: item.total,
      completed: item.completed,
      overdue: item.overdue,

      completionRate: item.total
        ? Math.round((item.completed / item.total) * 100)
        : 0,
    })),

    executors: data.top_executors.map((item) => ({
      id: item.executor_id,
      name: item.name || "Ijrochi belgilanmagan",
      total: item.total,
      completed: item.completed,
      overdue: item.overdue,
    })),

    generatedAt: data.generated_at,
  };
}

export type DashboardModel = ReturnType<typeof mapDashboard>;
