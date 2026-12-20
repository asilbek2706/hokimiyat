import { Link } from "react-router-dom";
import { useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  RefreshCw,
} from "lucide-react";

import { useTasksController } from "@/controllers/tasks/use-tasks-controller";

import { TASK_STATUS_LABELS } from "@/shared/types/domain";

export function ConnectedTaskList() {
  const [page, setPage] = useState(1);

  const controller = useTasksController({
    page,
    page_size: 5,
  });

  if (!controller.enabled) return null;

  return (
    <section className="mt-6 border-t pt-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ClipboardList size={20} className="text-primary" />

          <h2 className="font-semibold">Topshiriqlar</h2>

          <span className="rounded-full bg-[#e3eee6] px-3 py-1 text-xs font-semibold text-primary">
            {controller.total}
          </span>
        </div>

        <button
          type="button"
          aria-label="Yangilash"
          disabled={controller.isFetching}
          onClick={() => void controller.refetch()}
          className="flex size-11 items-center justify-center rounded-xl border text-primary hover:bg-muted"
        >
          <RefreshCw
            size={17}
            className={controller.isFetching ? "animate-spin" : ""}
          />
        </button>
      </div>

      {controller.isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-20 animate-pulse rounded-2xl bg-muted"
            />
          ))}
        </div>
      ) : controller.error ? (
        <div
          role="alert"
          className="rounded-2xl bg-[#f9e8e5] p-4 text-sm text-[#a14540]"
        >
          {controller.error}
        </div>
      ) : controller.tasks.length === 0 ? (
        <div className="rounded-2xl bg-muted p-6 text-center text-sm text-muted-foreground">
          Topshiriqlar mavjud emas.
        </div>
      ) : (
        <div className="space-y-3">
          {controller.tasks.map((task) => (
            <Link
              key={task.id} to={`/tasks/${task.id}`}
              className="block rounded-2xl border bg-[#f7f8f3] p-4 transition-all hover:border-primary/30 hover:shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-primary">
                  {task.number}
                </span>

                <span className="rounded-full bg-[#e2ede6] px-3 py-1 text-xs font-medium text-[#246650]">
                  {TASK_STATUS_LABELS[task.status]}
                </span>
              </div>

              <h3 className="mt-3 text-sm font-semibold">{task.title}</h3>

              <p className="mt-2 text-xs text-muted-foreground">
                {task.executor_name}
              </p>

              <p
                className={
                  task.is_overdue
                    ? "mt-2 text-xs font-medium text-red-700"
                    : "mt-2 text-xs text-muted-foreground"
                }
              >
                {new Date(task.due_at).toLocaleString("uz-UZ", {
                  timeZone: "Asia/Tashkent",
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </p>
            </Link>
          ))}
        </div>
      )}

      {controller.total > 5 && (
        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            aria-label="Oldingi sahifa"
            disabled={!controller.hasPreviousPage || controller.isFetching}
            onClick={() => setPage((value) => value - 1)}
            className="flex size-11 items-center justify-center rounded-xl border disabled:opacity-40"
          >
            <ChevronLeft size={18} />
          </button>

          <span className="text-sm font-medium">{page}-sahifa</span>

          <button
            type="button"
            aria-label="Keyingi sahifa"
            disabled={!controller.hasNextPage || controller.isFetching}
            onClick={() => setPage((value) => value + 1)}
            className="flex size-11 items-center justify-center rounded-xl border disabled:opacity-40"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
}

