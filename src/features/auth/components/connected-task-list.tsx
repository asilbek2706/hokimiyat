import { Link } from "react-router-dom";
import { useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  RefreshCw,
  Clock3,
  ArrowUpRight,
  Inbox,
  UserRound,
} from "lucide-react";

import { useTasksController } from "@/controllers/tasks/use-tasks-controller";
import { useSessionStore } from "@/stores/auth/session.store";

import { TASK_STATUS_LABELS } from "@/shared/types/domain";

const statusColors: Record<string, string> = {
  NEW: "bg-[#e6effc] text-[#416fa6]",
  IN_PROGRESS: "bg-[#e8f0e9] text-[#176b5f]",
  DEPUTY_REVIEW: "bg-[#faf0d9] text-[#98702d]",
  FINAL_REVIEW: "bg-[#eee8f8] text-[#7958a5]",
  COMPLETED: "bg-[#e0f1e6] text-[#287454]",
  RETURNED: "bg-[#fbe8df] text-[#b36a42]",
  CANCELLED: "bg-[#e8ece9] text-[#6c7b74]",
};

function dateKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tashkent",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function formatDeadline(value: string) {
  const date = new Date(value);
  const today = new Date();

  const time = date.toLocaleTimeString("uz-UZ", {
    timeZone: "Asia/Tashkent",
    hour: "2-digit",
    minute: "2-digit",
  });

  if (dateKey(date) === dateKey(today)) {
    return `Bugun, ${time}`;
  }

  return date.toLocaleString("uz-Latn-UZ", {
    timeZone: "Asia/Tashkent",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ConnectedTaskList() {
  const [page, setPage] = useState(1);

  const user = useSessionStore((state) => state.user);

  const controller = useTasksController({
    page,
    page_size: 5,
  });

  if (!controller.enabled) return null;

  return (
    <section className="pt-4 lg:mt-6 lg:border-t lg:pt-6">
      <div className="mb-3 flex items-center justify-between gap-2 lg:mb-4">
        <div className="flex min-w-0 items-center gap-2">
          <ClipboardList
            size={19}
            className="shrink-0 text-[#176b5f]"
          />

          <h2 className="text-[15px] font-semibold tracking-tight lg:text-base">
            Topshiriqlar
          </h2>

          <span className="rounded-full bg-[#e3eee6] px-2.5 py-1 text-[11px] font-semibold text-primary">
            {controller.total}
          </span>
        </div>

        <Link
          to="/tasks"
          className="flex min-h-10 shrink-0 items-center gap-1 text-xs font-semibold text-[#176b5f] lg:hidden"
        >
          Barchasi
          <ChevronRight size={15} />
        </Link>

        <button
          type="button"
          aria-label="Yangilash"
          disabled={controller.isFetching}
          onClick={() => void controller.refetch()}
          className="hidden size-11 items-center justify-center rounded-xl border text-primary hover:bg-muted lg:flex"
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
              className="h-20 animate-pulse rounded-2xl bg-[#edf2ed]"
            />
          ))}
        </div>
      ) : controller.error ? (
        <div
          role="alert"
          className="rounded-2xl bg-[#f9e8e5] p-4 text-sm text-[#a14540]"
        >
          <p>{controller.error}</p>

          <button
            type="button"
            disabled={controller.isFetching}
            onClick={() => void controller.refetch()}
            className="mt-3 inline-flex min-h-10 items-center gap-2 font-semibold"
          >
            <RefreshCw size={16} />
            Qayta urinish
          </button>
        </div>
      ) : controller.tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[20px] bg-[#f3f6f2] px-4 py-6 text-center">
          <Inbox
            size={28}
            strokeWidth={1.6}
            className="text-[#839f91]"
          />

          <p className="mt-3 text-sm font-medium text-[#657b70]">
            Topshiriqlar mavjud emas
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#e7ece7] lg:space-y-3 lg:divide-y-0">
          {controller.tasks.map((task) => {
            const overdue = task.is_overdue;

            const today =
              dateKey(new Date(task.due_at)) === dateKey(new Date());

            return (
              <Link
                key={task.id}
                to={`/tasks/${task.id}`}
                className="group relative block min-w-0 py-3.5 transition-colors first:pt-1 active:bg-[#f1f5ef] lg:rounded-2xl lg:border lg:bg-[#f7f8f3] lg:p-4 lg:first:pt-4 lg:hover:border-primary/30 lg:hover:shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#6b8578] lg:text-xs">
                        {task.number}
                      </span>

                      <span
                        className={`rounded-lg px-2 py-1 text-[10px] font-semibold leading-4 lg:text-xs ${
                          statusColors[task.status] ??
                          "bg-[#e8eee9] text-[#63756a]"
                        }`}
                      >
                        {TASK_STATUS_LABELS[task.status]}
                      </span>
                    </div>

                    <h3 className="mt-2 line-clamp-2 break-words text-[14px] font-semibold leading-5 text-[#173e3b] lg:line-clamp-none">
                      {task.title}
                    </h3>

                    {user?.role !== "EXECUTOR" &&
                      task.executor_name && (
                        <div className="mt-2 flex items-center gap-1.5 text-xs text-[#72847c]">
                          <UserRound
                            size={13}
                            className="shrink-0"
                          />

                          <span className="truncate">
                            {task.executor_name}
                          </span>
                        </div>
                      )}

                    <div
                      className={`mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-medium lg:text-xs ${
                        overdue
                          ? "text-[#bd4d50]"
                          : today
                            ? "text-[#a4762b]"
                            : "text-[#788c81]"
                      }`}
                    >
                      <Clock3 size={13} />

                      <span>{formatDeadline(task.due_at)}</span>

                      {overdue && (
                        <span className="rounded-md bg-[#fae8e6] px-1.5 py-0.5 text-[10px] font-semibold">
                          Kechikkan
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#eff3ee] text-[#688679] transition-colors group-hover:bg-[#e0eee5]">
                    <ArrowUpRight size={17} strokeWidth={1.8} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {controller.total > 5 && (
        <>
          <Link
            to="/tasks"
            className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#e8f0ea] text-[13px] font-semibold text-[#176b5f] transition active:scale-[0.98] lg:hidden"
          >
            Barcha topshiriqlar ({controller.total})
            <ChevronRight size={16} />
          </Link>

          <div className="mt-4 hidden items-center justify-between lg:flex">
            <button
              type="button"
              aria-label="Oldingi sahifa"
              disabled={!controller.hasPreviousPage || controller.isFetching}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="flex size-11 items-center justify-center rounded-xl border disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-sm font-medium">
              {page}-sahifa
            </span>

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
        </>
      )}
    </section>
  );
}
