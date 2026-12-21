import {
  useDirectionsOptions,
  useMahallasOptions,
} from "@/controllers/administration/use-directory-options";
import { OfficeSelect } from "@/shared/components/forms/office-select";
import { DateRangeFilter } from "@/shared/components/filters/date-range-filter";
import { FilterReset } from "@/shared/components/filters/filter-reset";
import { useEffect, useState } from "react";

import { Link, useNavigate, useSearchParams } from "react-router-dom";

import {
  ArrowUpRight,
  ClipboardList,
  Search,
  RefreshCw,
  AlertCircle,
  CalendarClock,
  Plus,
  Star,
} from "lucide-react";

import {
  useTaskRegistry,
  type TaskFilters,
} from "@/controllers/tasks/use-task-actions";

import { TASK_STATUS_LABELS } from "@/shared/types/domain";
import { ApiPagination } from "@/shared/components/navigation/api-pagination";
import { RegistryEmpty } from "@/shared/components/feedback/registry-empty";
import { PageSkeleton } from "@/shared/components/feedback/page-skeleton";
import { ApiErrorState } from "@/shared/components/feedback/api-error-state";
import { PageHeader } from "@/shared/components/layout/page-header";
import { CreateTaskDialog } from "../create-task-dialog";
import { useSessionStore } from "@/stores/auth/session.store";
import { hasPermission, PERMISSIONS } from "@/shared/constants/permissions";
import { cn } from "@/shared/lib/utils";

const tabs = [
  { id: "all", label: "Barchasi" },
  { id: "execution", label: "Ijroda" },
  { id: "signing", label: "Imzoda" },
  { id: "COMPLETED", label: "Bajarilgan" },
  { id: "overdue", label: "Kechikkan" },
  { id: "RETURNED", label: "Qaytarilgan" },
  { id: "CANCELLED", label: "Bekor qilingan" },
];

const colors = {
  NEW: "bg-[#e4edf7] text-[#436c9d]",
  IN_PROGRESS: "bg-[#e1efec] text-[#176b5f]",
  DEPUTY_REVIEW: "bg-[#f5ecd7] text-[#89682a]",
  FINAL_REVIEW: "bg-[#eee8f6] text-[#77599a]",
  COMPLETED: "bg-[#e1f0e6] text-[#28704d]",
  RETURNED: "bg-[#fae8e4] text-[#ad5344]",
  CANCELLED: "bg-[#ebece9] text-[#68746d]",
};

function getFilters(filter: string): TaskFilters {
  switch (filter) {
    case "execution":
      return {
        status: ["NEW", "IN_PROGRESS", "RETURNED"],
      };

    case "signing":
      return {
        status: ["DEPUTY_REVIEW", "FINAL_REVIEW"],
      };

    case "COMPLETED":
      return { status: ["COMPLETED"] };

    case "RETURNED":
      return { status: ["RETURNED"] };

    case "CANCELLED":
      return { status: ["CANCELLED"] };

    case "overdue":
      return { overdue: true };

    default:
      return {};
  }
}

export function ConnectedTasksPage() {
  const user = useSessionStore((state) => state.user);
  const navigate = useNavigate();
  const [createOpen, setCreateOpen] = useState(false);
  const [params, setParams] = useSearchParams();

  const filter = params.get("filter") ?? "all";
  const search = params.get("search") ?? "";

  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);

  const [input, setInput] = useState(search);

  useEffect(() => {
    if (input.trim() === search) return;

    const timer = window.setTimeout(() => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current);

          if (input.trim()) {
            next.set("search", input.trim());
          } else {
            next.delete("search");
          }

          next.delete("page");

          return next;
        },
        { replace: true },
      );
    }, 350);

    return () => window.clearTimeout(timer);
  }, [input, search, setParams]);

  const directionQuery = useDirectionsOptions();
  const mahallaQuery = useMahallasOptions();

  const direction = params.get("direction") ?? "";
  const mahalla = params.get("mahalla") ?? "";
  const dateFrom = params.get("created_from") ?? "";
  const dateTo = params.get("created_to") ?? "";

  function updateRegistryFilter(key: string, value: string) {
    const next = new URLSearchParams(params);

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    next.delete("page");
    setParams(next);
  }

  function resetRegistryFilters() {
    setInput("");
    setParams({});
  }

  const query = useTaskRegistry({
    direction: direction || undefined,
    mahalla: mahalla || undefined,
    created_from: dateFrom
      ? `${dateFrom}T00:00:00+05:00`
      : undefined,
    created_to: dateTo
      ? `${dateTo}T23:59:59.999999+05:00`
      : undefined,
    page,
    page_size: 15,
    search: search || undefined,
    ...getFilters(filter),
  });

  function selectTab(value: string) {
    const next = new URLSearchParams(params);

    next.set("filter", value);
    next.delete("page");

    setParams(next);
  }

  return (
    <section className="space-y-5">

      {createOpen && (
        <CreateTaskDialog
          onClose={() => setCreateOpen(false)}
          onCreated={(taskId) => {
            setCreateOpen(false);
            navigate(`/tasks/${taskId}`);
          }}
        />
      )}

      <PageHeader
        title="Topshiriqlar reyestri"
        description="Topshiriqlar ijrosi, muddatlari va imzo holatlari"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border bg-card px-4 text-sm font-medium text-primary hover:bg-muted"
            >
              <RefreshCw
                size={17}
                className={cn(query.isFetching && "animate-spin")}
              />
              Yangilash
            </button>

            {user && hasPermission(user.role, PERMISSIONS.CREATE_TASK) && (
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-white shadow-sm hover:bg-primary/90"
              >
                <Plus size={18} />
                Yangi topshiriq
              </button>
            )}
          </div>
        }
      />

      <div className="overflow-hidden rounded-[20px] border bg-card">
          <nav className="flex gap-2 overflow-x-auto border-b px-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={filter === tab.id}
                onClick={() => selectTab(tab.id)}
                className={cn(
                  "min-h-12 shrink-0 border-b-2 px-4 text-sm font-medium transition",
                  filter === tab.id
                    ? "border-[#176b5f] text-[#176b5f]"
                    : "border-transparent text-muted-foreground hover:text-[#176b5f]",
                )}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-4 border-b p-5">
            <label className="flex min-h-12 min-w-52 flex-1 items-center gap-3 rounded-2xl border bg-[#f7f8f4] px-4 focus-within:border-[#176b5f] focus-within:ring-4 focus-within:ring-[#176b5f]/10">
              <Search size={19} className="text-muted-foreground" />

              <input
                type="search"
                aria-label="Topshiriqlarni qidirish"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Raqam yoki topshiriq matni..."
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
            </label>

            <span className="rounded-xl bg-[#f3ead6] px-4 py-2 text-sm font-semibold text-[#89682a]">
              {query.data?.count ?? "—"} ta topshiriq
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-b bg-card px-5 py-4">

            {user && !["DEPUTY", "EXECUTOR"].includes(user.role) && (
              <div className="min-w-52 flex-1">
                <OfficeSelect
                  aria-label="Yo'nalish"
                  value={direction}
                  disabled={directionQuery.isPending}
                  onChange={(event) =>
                    updateRegistryFilter("direction", event.target.value)
                  }
                  className="min-h-11 w-full rounded-xl border bg-card px-3 text-sm"
                >
                  <option value="">Barcha yo'nalishlar</option>

                  {(directionQuery.data ?? []).map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </OfficeSelect>
              </div>
            )}

            <div className="min-w-52 flex-1">
              <OfficeSelect
                aria-label="Mahalla"
                value={mahalla}
                disabled={mahallaQuery.isPending}
                onChange={(event) =>
                  updateRegistryFilter("mahalla", event.target.value)
                }
                className="min-h-11 w-full rounded-xl border bg-card px-3 text-sm"
              >
                <option value="">Barcha mahallalar</option>

                {(mahallaQuery.data ?? []).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </OfficeSelect>
            </div>

            <DateRangeFilter
              from={dateFrom}
              to={dateTo}
              onFromChange={(value) =>
                updateRegistryFilter("created_from", value)
              }
              onToChange={(value) =>
                updateRegistryFilter("created_to", value)
              }
            />

            <FilterReset onClick={resetRegistryFilters} />

            {(directionQuery.isError || mahallaQuery.isError) && (
              <p className="w-full text-xs text-destructive">
                Filtr ma'lumotlarini yuklab bo'lmadi.
              </p>
            )}
          </div>

          {query.isPending ? (
            <PageSkeleton />
          ) : query.isError ? (
            <ApiErrorState
              message="Topshiriqlarni yuklab bo'lmadi."
              onRetry={() => void query.refetch()}
            />
          ) : !query.data.results.length ? (
            <RegistryEmpty
              icon={ClipboardList}
              title="Topshiriqlar topilmadi"
              description="Tanlangan filtr bo'yicha topshiriqlar mavjud emas."
            />
          ) : (
            <>
              <div className="hidden grid-cols-[1.7fr_1fr_1fr_160px_44px] gap-5 bg-[#f1f4ef] px-6 py-4 text-xs font-semibold text-muted-foreground lg:grid">
                <span>Topshiriq</span>
                <span>Yo'nalish / Ijrochi</span>
                <span>Ijro muddati</span>
                <span>Holat</span>
                <span />
              </div>

              <div className="divide-y">
                {query.data.results.map((task) => (
                  <Link
                    key={task.id}
                    to={`/tasks/${task.id}`}
                    state={{ from: `/tasks?${params.toString()}` }}
                    className="group grid items-center gap-4 p-5 transition hover:bg-[#eef4ef] lg:grid-cols-[1.7fr_1fr_1fr_160px_44px] lg:gap-5 lg:px-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#176b5f]">
                          {task.number}
                        </span>

                        {task.is_mayor_task && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#f5ecd7] px-2 py-1 text-[11px] font-medium text-[#89682a]">
                            <Star size={12} />
                            Hokim topshirig'i
                          </span>
                        )}
                      </div>

                      <p className="mt-2 break-words text-sm font-semibold leading-6 text-[#173e3b]">
                        {task.title}
                      </p>

                      {task.has_document_problem && (
                        <p className="mt-2 text-xs text-[#ad5344]">
                          Hujjatda muammo mavjud
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="text-sm font-medium">
                        {task.direction_name}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {task.executor_name}
                      </p>

                      {task.mahalla_name && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {task.mahalla_name}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-sm">
                        <CalendarClock size={16} />

                        {new Date(task.due_at).toLocaleString("uz-UZ", {
                          timeZone: "Asia/Tashkent",
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>

                      {task.is_overdue && (
                        <p className="mt-2 flex items-center gap-1 text-xs font-medium text-[#b14e43]">
                          <AlertCircle size={14} />
                          Muddati o'tgan
                        </p>
                      )}

                      {task.is_extended && (
                        <p className="mt-2 text-xs text-[#89682a]">
                          Muddat uzaytirilgan
                        </p>
                      )}
                    </div>

                    <span
                      className={cn(
                        "w-fit rounded-full px-3 py-2 text-xs font-semibold",
                        colors[task.status],
                      )}
                    >
                      {TASK_STATUS_LABELS[task.status]}
                    </span>

                    <span className="flex size-11 items-center justify-center rounded-2xl border text-[#176b5f] transition group-hover:bg-[#176b5f] group-hover:text-[#faf9f4]">
                      <ArrowUpRight size={19} />
                    </span>
                  </Link>
                ))}
              </div>

              <ApiPagination
                page={page}
                pageSize={15}
                count={query.data.count}
                next={query.data.next}
                previous={query.data.previous}
                loading={query.isFetching}
                onChange={(value) => {
                  const next = new URLSearchParams(params);
                  next.set("page", String(value));
                  setParams(next);
                }}
              />
            </>
          )}
      </div>
    </section>
  );
}
