import { useMobileDashboard } from "@/shared/hooks/use-mobile-dashboard";
import { MobileAnalytics } from "./mobile-analytics";

import { MobileFilterSheet } from "@/shared/components/filters/mobile-filter-sheet";
import { MobileAnalyticsList } from "./mobile-analytics-list";
import { ExecutionOverview } from "../../shared/components/data-display/execution-overview";
import { useState } from "react";




import { useSessionStore } from "@/stores/auth/session.store";
import { useConnectedTaskRegistry } from "@/controllers/tasks/use-connected-task-registry";
import { PageSkeleton } from "@/shared/components/feedback/page-skeleton";
import { ApiErrorState } from "@/shared/components/feedback/api-error-state";



import { TASK_STATUS_LABELS } from "../../shared/types/domain";

import { PageHeader } from "../../shared/components/layout/page-header";
import { ProgressBar } from "../../shared/components/data-display/progress-bar";
import { OfficeSelect } from "../../shared/components/forms/office-select";
import { ExportButtons } from "../../shared/components/files/export-buttons";
import { FilterReset } from "../../shared/components/filters/filter-reset";
import { DateRangeFilter } from "../../shared/components/filters/date-range-filter";
import { EmptyState } from "../../shared/components/feedback/empty-state";

import {
  calculateMetrics,
  tashkentDate,
} from "./analytics.utils";

import { WeeklyChart } from "./weekly-chart";

export function AnalyticsPage() {
  const mobile = useMobileDashboard();
  const user = useSessionStore((state) => state.user);
  const registry = useConnectedTaskRegistry("all");

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [direction, setDirection] = useState("");
  const [mahalla, setMahalla] = useState("");
  const [status, setStatus] = useState("");
  const [mode, setMode] = useState<"direction" | "executor">(
    "direction",
  );

  if (!user) return null;

  if (registry.isPending) return <PageSkeleton />;
  if (registry.isError) {
    return <ApiErrorState message="Tahlil ma'lumotlarini yuklab bo'lmadi."
      onRetry={() => void registry.refetch()} />;
  }

  const visible = registry.data.filter(
    (task) => task.status !== "CANCELLED",
  );
  const byDirection = new Map<string, string>();
  const byExecutor = new Map<string, string>();
  const byMahalla = new Map<string, string>();
  for (const task of visible) {
    if (task.directionId) byDirection.set(task.directionId, task.directionName || task.directionId);
    if (task.executorId) byExecutor.set(task.executorId, task.executorName || task.executorId);
    if (task.mahallaId) byMahalla.set(task.mahallaId, task.mahallaName || task.mahallaId);
  }
  function options(entries: Map<string, string>) {
    return Array.from(entries, ([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "uz"));
  }
  const directions = options(byDirection);
  const executors = options(byExecutor);
  const mahallas = options(byMahalla);

  const scoped = visible.filter((task) => {
    if (direction && task.directionId !== direction) return false;
    if (mahalla && task.mahallaId !== mahalla) return false;
    if (status && task.status !== status) return false;

    return true;
  });

  const filtered = scoped.filter((task) => {
    const date = tashkentDate(task.createdAt);

    if (from && date < from) return false;
    if (to && date > to) return false;

    return true;
  });

  const metrics = calculateMetrics(filtered);

  const groups =
    mode === "direction"
      ? directions
          
          .filter((item) => !direction || item.id === direction)
          .map((item) => ({
            id: item.id,
            name: item.name,
            tasks: filtered.filter(
              (task) => task.directionId === item.id,
            ),
          }))
      : executors
          
          .map((executor) => ({
            id: executor.id,
            name: executor.name,
            tasks: filtered.filter(
              (task) => task.executorId === executor.id,
            ),
          }));

  const rows = groups
    .map((group) => ({
      id: group.id,
      name: group.name,
      ...calculateMetrics(group.tasks),
    }))
    .filter((row) => row.total > 0)
    .sort((a, b) => b.completionRate - a.completionRate);

  function reset() {
    setFrom("");
    setTo("");
    setDirection("");
    setMahalla("");
    setStatus("");
  }

  const selectStyle =
    "min-h-11 min-w-0 rounded-[14px] border bg-card px-3 text-sm";

  const columns = [
    mode === "direction" ? "Yo'nalish" : "Ijrochi",
    "Jami",
    "Bajarildi",
    "Kechikkan",
    "Muddatida",
    "O'rt. kechikish",
    "Qaytarilgan",
    "O'rt. imzo vaqti",
  ];

  return (
    <section className="space-y-3 lg:space-y-5">
      
      {/* analytics-responsive-header */}
      {mobile ? (
        <header className="flex min-w-0 items-center justify-between gap-2">
          <h1 className="text-[22px] font-semibold tracking-tight text-[#173e3b]">
            Tahlil
          </h1>

          <div className="shrink-0">
            <ExportButtons
            filename="Ijro-intizomi"
            report={{
              title: "Ijro intizomi hisoboti",
              description:
                `Davr: ${from || "Barchasi"} — ${to || "Barchasi"}`,
              columns,
              rows: rows.map((row) => [
                row.name,
                String(row.total),
                String(row.completed),
                String(row.overdue),
                row.onTimeRate === null
                  ? "—"
                  : `${row.onTimeRate}%`,
                `${row.avgDelay} kun`,
                String(row.returned),
                row.avgSigning === null
                  ? "—"
                  : `${row.avgSigning} soat`,
              ]),
            }}
          />
          </div>
        </header>
      ) : (
        <PageHeader
        title="Tahlil va hisobotlar"
        description="Ijro intizomi va topshiriqlar samaradorligi."
        actions={
          <ExportButtons
            filename="Ijro-intizomi"
            report={{
              title: "Ijro intizomi hisoboti",
              description:
                `Davr: ${from || "Barchasi"} — ${to || "Barchasi"}`,
              columns,
              rows: rows.map((row) => [
                row.name,
                String(row.total),
                String(row.completed),
                String(row.overdue),
                row.onTimeRate === null
                  ? "—"
                  : `${row.onTimeRate}%`,
                `${row.avgDelay} kun`,
                String(row.returned),
                row.avgSigning === null
                  ? "—"
                  : `${row.avgSigning} soat`,
              ]),
            }}
          />
        }
      />
      )}


            <div className="flex items-center justify-between gap-3 lg:hidden">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-[#173e3b]">
            {filtered.length} ta topshiriq
          </p>

          <p className="mt-1 text-xs text-[#72847c]">
            {from || to
              ? `${from || "Boshlanish"} — ${to || "Bugungacha"}`
              : "Barcha davr"}
          </p>
        </div>

        <MobileFilterSheet
          values={{
            direction,
            mahalla,
            status,
            from,
            to,
          }}
          fields={[
            ...(user.role !== "DEPUTY"
              ? [
                  {
                    key: "direction",
                    label: "Yo‘nalish",
                    placeholder: "Barcha yo‘nalishlar",
                    options: directions.map((item) => ({
                      value: item.id,
                      label: item.name,
                    })),
                  },
                ]
              : []),
            {
              key: "mahalla",
              label: "Mahalla",
              placeholder: "Barcha mahallalar",
              options: mahallas.map((item) => ({
                value: item.id,
                label: item.name,
              })),
            },
            {
              key: "status",
              label: "Topshiriq holati",
              placeholder: "Barcha holatlar",
              options: Object.entries(TASK_STATUS_LABELS)
                .filter(([key]) => key !== "CANCELLED")
                .map(([value, label]) => ({
                  value,
                  label,
                })),
            },
          ]}
          onApply={(values) => {
            setDirection(values.direction || "");
            setMahalla(values.mahalla || "");
            setStatus(values.status || "");
            setFrom(values.from || "");
            setTo(values.to || "");
          }}
        />
      </div>

      <div className="hidden flex-wrap items-center gap-3 rounded-[20px] border bg-card p-4 lg:flex">
        <DateRangeFilter
          from={from}
          to={to}
          onFromChange={setFrom}
          onToChange={setTo}
        />

        {user.role !== "DEPUTY" && (
          <OfficeSelect
            aria-label="Yo'nalish"
            value={direction}
            onChange={(event) => setDirection(event.target.value)}
            className={selectStyle}
          >
            <option value="">Barcha yo'nalishlar</option>

            {directions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </OfficeSelect>
        )}

        <OfficeSelect
          aria-label="Mahalla"
          value={mahalla}
          onChange={(event) => setMahalla(event.target.value)}
          className={selectStyle}
        >
          <option value="">Barcha mahallalar</option>

          {mahallas.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </OfficeSelect>

        <OfficeSelect
          aria-label="Holat"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className={selectStyle}
        >
          <option value="">Barcha holatlar</option>

          {Object.entries(TASK_STATUS_LABELS).filter(([key]) => key !== "CANCELLED").map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ),
          )}
        </OfficeSelect>

        <FilterReset onClick={reset} />
      </div>

      {mobile ? (
        <MobileAnalytics
          rows={rows}
          metrics={metrics}
          mode={mode}
          onModeChange={setMode}
          chart={
            <WeeklyChart
              tasks={filtered}
              startDate={from || undefined}
              endDate={to || undefined}
            />
          }
        />
      ) : (
        <>
<ExecutionOverview metrics={metrics} />

      <div className="grid gap-4 xl:grid-cols-[1.8fr_1fr]">
        <WeeklyChart tasks={filtered} startDate={from || undefined} endDate={to || undefined} />

        <div className="hidden rounded-[20px] border bg-card p-5 lg:block">
          <h2 className="text-base font-semibold">
            Yo'nalishlar bo'yicha ijro
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Bajarilgan topshiriqlar ulushi
          </p>

          <div className="mt-6 space-y-5">
            {directions
              
              .filter(
                (item) => !direction || item.id === direction,
              )
              .map((item) => {
                const data = calculateMetrics(
                  filtered.filter(
                    (task) => task.directionId === item.id,
                  ),
                );

                return (
                  <div key={item.id}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-sm font-medium">
                        {item.name}
                      </span>

                      <span className="text-xs tabular-nums text-muted-foreground">
                        {data.completed}/{data.total}
                      </span>
                    </div>

                    <ProgressBar value={data.completionRate} />
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-[20px] border bg-card">
        <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center lg:justify-between lg:p-5">
          <div>
            <h2 className="text-base font-semibold">
              Ijro intizomi
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Tanlangan davr bo'yicha ko'rsatkichlar
            </p>
          </div>

          <div className="grid w-full grid-cols-2 gap-1 rounded-[15px] bg-[#e9efe9] p-1 lg:flex lg:w-auto">
            {(["direction", "executor"] as const).map((item) => (
              <button
                type="button"
                key={item}
                aria-pressed={mode === item}
                onClick={() => setMode(item)}
                className={`min-h-11 rounded-xl px-3 text-[13px] font-semibold transition-all duration-300 lg:text-sm ${
                  mode === item
                    ? "bg-card text-primary shadow-sm"
                    : "text-muted-foreground hover:text-primary"
                }`}
              >
                {item === "direction"
                  ? "Yo'nalishlar"
                  : "Ijrochilar"}
              </button>
            ))}
          </div>
        </div>

        {!rows.length ? (
          <EmptyState
            title="Ma'lumot topilmadi"
            description="Tanlangan davr yoki filtrlarni o'zgartiring."
          />
        ) : (
          <>
          <MobileAnalyticsList
            key={mode}
            rows={rows}
            mode={mode}
          />

          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[1020px] text-left text-sm">
              <thead className="bg-muted/70 text-xs text-muted-foreground">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column}
                      className="whitespace-nowrap px-5 py-4 font-medium"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-accent/30"
                  >
                    <td className="px-5 py-5 font-medium">
                      {row.name}
                    </td>

                    <td className="px-5 py-5">{row.total}</td>

                    <td className="px-5 py-5 font-medium text-primary">
                      {row.completed}
                    </td>

                    <td className={`px-5 py-5 ${
                      row.overdue
                        ? "font-semibold text-destructive"
                        : "text-muted-foreground"
                    }`}>
                      {row.overdue}
                    </td>

                    <td className="px-5 py-5">
                      {row.onTimeRate === null ? (
                        "—"
                      ) : (
                        <ProgressBar value={row.onTimeRate} />
                      )}
                    </td>

                    <td className="px-5 py-5">
                      {row.avgDelay} kun
                    </td>

                    <td className="px-5 py-5">
                      {row.returned}
                    </td>

                    <td className="px-5 py-5">
                      {row.avgSigning === null
                        ? "—"
                        : `${row.avgSigning} soat`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>
    
        </>
      )}
    </section>
  );
}

