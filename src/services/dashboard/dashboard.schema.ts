import { z } from "zod";

const count = z.number().int().nonnegative();

const statisticsSchema = z.object({
  name: z.string().nullable(),
  total: count,
  completed: count,
  overdue: count,
});

export const dashboardSchema = z.object({
  total: count,
  overdue: count,
  due_today: count,
  completed_on_time: count,
  completed_late: count,
  extended: count,
  mayor_tasks: count,

  by_status: z.object({
    NEW: count,
    IN_PROGRESS: count,
    DEPUTY_REVIEW: count,
    FINAL_REVIEW: count,
    COMPLETED: count,
    RETURNED: count,
    CANCELLED: count,
  }),

  on_time_rate: z.number().min(0).max(100).nullable(),

  by_direction: z.array(
    statisticsSchema.extend({
      direction_id: z.string(),
    }),
  ),

  top_executors: z.array(
    statisticsSchema.extend({
      executor_id: z.string(),
    }),
  ),

  pending_extensions: count,
  unclassified_documents: count,
  generated_at: z.string(),
});

export type DashboardResponse = z.infer<
  typeof dashboardSchema
>;
