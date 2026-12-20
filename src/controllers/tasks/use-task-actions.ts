import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { tasksService } from "@/services/tasks/tasks.service";
import { queryKeys } from "@/shared/api/query-keys";
import type { ApiSchema } from "@/shared/api/types";

export type TaskRecord = ApiSchema<"TaskDetail">;

export type TaskFilters = NonNullable<
  Parameters<typeof tasksService.tasksList>[0]
>;

export function useTaskRegistry(filters: TaskFilters) {
  return useQuery({
    queryKey: queryKeys.tasks.list(filters),

    queryFn: ({ signal }) =>
      tasksService.tasksList(filters, signal),

    staleTime: 30_000,
  });
}

export function useTaskDetail(id?: string) {
  return useQuery({
    queryKey: queryKeys.tasks.detail(id ?? ""),

    enabled: Boolean(id),

    queryFn: ({ signal }) =>
      tasksService.tasksRetrieve(id!, signal),

    staleTime: 15_000,
  });
}

export function useTaskComments(
  id: string,
  page = 1,
  enabled = true,
) {
  return useQuery({
    queryKey: [
      ...queryKeys.tasks.comments(id),
      page,
    ],

    enabled: Boolean(id) && enabled,

    queryFn: ({ signal }) =>
      tasksService.tasksCommentsList(
        id,
        {
          page,
          page_size: 20,
        },
        signal,
      ),
  });
}

export function useTaskMutations() {
  const queryClient = useQueryClient();

  async function invalidateTasks() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.all,
      }),

      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.all,
      }),

      queryClient.invalidateQueries({
        queryKey: ["audit"],
      }),
    ]);
  }

  async function handleTaskSuccess(task: TaskRecord) {
    queryClient.setQueryData(
      queryKeys.tasks.detail(task.id),
      task,
    );

    await invalidateTasks();
  }

  const createTask = useMutation({
    mutationFn: (payload: ApiSchema<"TaskCreateRequest">) =>
      tasksService.tasksCreate(payload),

    onSuccess: handleTaskSuccess,
  });

  const acceptTask = useMutation({
    mutationFn: (id: string) =>
      tasksService.tasksAcceptCreate(id),

    onSuccess: handleTaskSuccess,
  });

  const cancelTask = useMutation({
    mutationFn: ({
      id,
      reason,
    }: {
      id: string;
      reason: string;
    }) =>
      tasksService.tasksCancelCreate(id, {
        reason,
      }),

    onSuccess: handleTaskSuccess,
  });

  const changeDeadline = useMutation({
    mutationFn: ({
      id,
      dueAt,
      reason,
    }: {
      id: string;
      dueAt: string;
      reason: string;
    }) =>
      tasksService.tasksChangeDeadlineCreate(id, {
        due_at: dueAt,
        reason,
      }),

    onSuccess: handleTaskSuccess,
  });

  const addComment = useMutation({
    mutationFn: ({
      id,
      text,
    }: {
      id: string;
      text: string;
    }) =>
      tasksService.tasksCommentsCreate(id, {
        text: text.trim(),
      }),

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.tasks.detail(variables.id),
        }),

        queryClient.invalidateQueries({
          queryKey: queryKeys.tasks.comments(variables.id),
        }),

        queryClient.invalidateQueries({
          queryKey: ["audit"],
        }),
      ]);
    },
  });

  const submitReport = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ApiSchema<"SubmitReportRequest">;
    }) =>
      tasksService.tasksSubmitCreate(id, payload),

    onSuccess: handleTaskSuccess,
  });

  return {
    createTask,
    acceptTask,
    cancelTask,
    changeDeadline,
    addComment,
    submitReport,
  };
}
