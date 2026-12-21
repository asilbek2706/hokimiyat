import { useState } from "react";
import { Link } from "react-router-dom";
import { MiniFilterTabs } from "../components/mini-filter-tabs";

import {
  Search,
  ChevronRight,
  ChevronLeft,
  ClipboardList,
  CalendarDays,
  LoaderCircle,
} from "lucide-react";

import { useTaskRegistry } from "@/controllers/tasks/use-task-actions";
import { useSessionStore } from "@/stores/auth/session.store";

import { TASK_STATUS_LABELS, type TaskStatus } from "@/shared/types/domain";

const filters: { label: string; value: TaskStatus | "" }[] = [
  { label: "Barchasi", value: "" },
  { label: "Yangi", value: "NEW" },
  { label: "Ijroda", value: "IN_PROGRESS" },
  { label: "Qaytarilgan", value: "RETURNED" },
  { label: "Bajarilgan", value: "COMPLETED" },
];

export function MiniTasksPage() {
  const user = useSessionStore((state) => state.user);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TaskStatus | "">("");

  const query = useTaskRegistry({
    executor: user?.id,
    page,
    page_size: 15,
    status: status ? [status] : undefined,
  });

  const tasks = (query.data?.results ?? []).filter((task) => {
    const text = `${task.number} ${task.title}`.toLowerCase();

    return text.includes(search.trim().toLowerCase());
  });

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          Topshiriqlarim
        </h1>

        <p className="mt-1 text-sm text-[#72847c]">
          Sizga biriktirilgan topshiriqlar
        </p>
      </header>

      <div className="relative">
        <Search
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#819189]"
        />

        <input
          type="search"
          value={search}
          placeholder="Joriy sahifadan qidirish..."
          aria-label="Joriy sahifadan topshiriq qidirish"
          onChange={(event) => setSearch(event.target.value)}
          className="min-h-12 w-full rounded-2xl border border-[#dce5df] bg-[#fdfefa] pl-11 pr-4 text-sm outline-none transition focus:border-[#176b5f] focus:ring-2 focus:ring-[#176b5f]/10"
        />
      </div>

      <MiniFilterTabs
        items={filters}
        value={status}
        label="Topshiriq holati"
        onChange={(value) => {
          setStatus(value);
          setPage(1);
          setSearch("");
        }}
      />

      {query.isLoading ? (
        <div role="status" className="flex justify-center py-16">
          <LoaderCircle className="animate-spin text-[#176b5f]" />
        </div>
      ) : query.isError ? (
        <div className="rounded-2xl border bg-white p-6 text-center">
          <p role="alert">Topshiriqlarni yuklab bo‘lmadi.</p>

          <button
            type="button"
            onClick={() => void query.refetch()}
            className="mt-3 font-medium text-[#176b5f]"
          >
            Qayta urinish
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {!tasks.length && (
              <div className="rounded-3xl border border-dashed border-[#dce5df] p-10 text-center">
                <ClipboardList size={36} className="mx-auto text-[#8da397]" />

                <p className="mt-4 text-sm text-[#64776e]">
                  Topshiriqlar topilmadi
                </p>
              </div>
            )}

            {tasks.map((task) => (
              <Link
                key={task.id}
                to={`/mini-app/tasks/${task.id}`}
                className="block rounded-[22px] border border-[#e2e8e2] bg-[#fdfefa] p-4 transition-transform active:scale-[0.98]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[#176b5f]">
                    {task.number}
                  </span>

                  <ChevronRight size={18} className="text-[#84978c]" />
                </div>

                <h2 className="mt-3 line-clamp-2 text-base font-semibold">
                  {task.title}
                </h2>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-lg bg-[#e5eee8] px-2.5 py-1.5 text-xs font-medium">
                    {TASK_STATUS_LABELS[task.status]}
                  </span>

                  <span
                    className={[
                      "inline-flex items-center gap-1.5 text-xs",
                      task.is_overdue ? "text-red-600" : "text-[#72847c]",
                    ].join(" ")}
                  >
                    <CalendarDays size={14} />

                    {new Date(task.due_at).toLocaleDateString("uz-UZ", {
                      timeZone: "Asia/Tashkent",
                    })}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {(query.data?.previous || query.data?.next) && (
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                aria-label="Oldingi sahifa"
                disabled={!query.data?.previous || query.isFetching}
                onClick={() => {
                  setPage((value) => Math.max(1, value - 1));
                  setSearch("");
                }}
                className="flex size-11 items-center justify-center rounded-xl border bg-white disabled:opacity-30"
              >
                <ChevronLeft size={19} />
              </button>

              <span className="text-sm text-[#64776e]">{page}-sahifa</span>

              <button
                type="button"
                aria-label="Keyingi sahifa"
                disabled={!query.data?.next || query.isFetching}
                onClick={() => {
                  setPage((value) => value + 1);
                  setSearch("");
                }}
                className="flex size-11 items-center justify-center rounded-xl border bg-white disabled:opacity-30"
              >
                <ChevronRight size={19} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
