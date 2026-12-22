import { useMobileDashboard } from "@/shared/hooks/use-mobile-dashboard";
import { MobileMahallas } from "./mobile-mahallas";

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Building2,
  CircleCheck,
  LayoutGrid,
  MapPin,
  TableProperties,
  TriangleAlert,
} from "lucide-react";

import { useMahallaMonitoring } from "@/controllers/mahallas/use-mahalla-monitoring";
import { useSessionStore } from "@/stores/auth/session.store";
import { currentMonth } from "../analytics/analytics.utils";
import { formatDate } from "../tasks/task.constants";
import { AdminMahallasPage } from "./admin-mahallas-page";
import {
  buildMahallaMetrics,
  filterMahallaMetrics,
  formatMahallaMonth,
  getMahallaDistribution,
  type MahallaSort,
  type MahallaStatus,
} from "./mahallas.utils";

import { PageHeader } from "@/shared/components/layout/page-header";
import { DistributionPanel } from "@/shared/components/data-display/distribution-panel";
import { MetricCard } from "@/shared/components/data-display/metric-card";
import { OfficeBadge } from "@/shared/components/data-display/office-badge";
import { ProgressBar } from "@/shared/components/data-display/progress-bar";
import { StatusBadge } from "@/shared/components/data-display/status-badge";
import { SearchInput } from "@/shared/components/filters/search-input";
import { FilterReset } from "@/shared/components/filters/filter-reset";
import { OfficeSelect } from "@/shared/components/forms/office-select";
import { ApiErrorState } from "@/shared/components/feedback/api-error-state";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { PageSkeleton } from "@/shared/components/feedback/page-skeleton";
import { ExportButtons } from "@/shared/components/files/export-buttons";
import { OfficeDialog } from "@/shared/components/overlays/office-dialog";
import {
  OfficeTooltip,
  OfficeTooltipProvider,
} from "@/shared/components/overlays/office-tooltip";

const statusConfig: Record<
  MahallaStatus,
  {
    label: string;
    variant: "success" | "gold" | "danger" | "neutral";
    style: string;
  }
> = {
  good: {
    label: "Yaxshi",
    variant: "success",
    style: "bg-[#e2f0e7] text-[#287454]",
  },
  warning: {
    label: "Nazoratda",
    variant: "gold",
    style: "bg-[#f5ead4] text-[#99712e]",
  },
  danger: {
    label: "Muammoli",
    variant: "danger",
    style: "bg-[#f9e7e6] text-[#b44e54]",
  },
  empty: {
    label: "Faol topshiriq yo'q",
    variant: "neutral",
    style: "bg-muted text-muted-foreground",
  },
};

const sortLabels: Record<MahallaSort, string> = {
  ranking: "Reyting bo'yicha",
  name: "Nomi bo'yicha",
  total: "Topshiriqlar soni",
  completion: "Bajarilish darajasi",
  overdue: "Kechikkanlar soni",
};

export function MahallasPage() {
  const sessionUser = useSessionStore((state) => state.user);

  if (sessionUser?.role === "ADMIN") {
    return <AdminMahallasPage />;
  }

  return <MahallasMonitoringPage />;
}

function MahallasMonitoringPage() {
  const user = useSessionStore((state) => state.user);
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState(currentMonth);
  const [filter, setFilter] = useState("");
  const [sort, setSort] = useState<MahallaSort>("ranking");
  const [view, setView] = useState<"cards" | "table">("cards");
  const [selectedId, setSelectedId] = useState("");

  const mobile = useMobileDashboard();

  const [mobileSort, setMobileSort] =
    useState<MahallaSort>("name");

  const activeSort = mobile ? mobileSort : sort;

  const monitoring = useMahallaMonitoring();
  const { mahallas, tasks } = monitoring;

  const rows = useMemo(
    () => buildMahallaMetrics(mahallas, tasks, month),
    [mahallas, tasks, month],
  );
  const distribution = useMemo(
    () => getMahallaDistribution(rows),
    [rows],
  );
  const filtered = useMemo(
    () => filterMahallaMetrics(rows, { search, status: filter, sort: activeSort }),
    [rows, search, filter, activeSort],
  );
  const selected = rows.find((item) => item.id === selectedId);
  const monthLabel = formatMahallaMonth(month);

  if (!user) return null;

  if (monitoring.isLoading) {
    return <PageSkeleton cards={3} rows={4} />;
  }

  if (monitoring.isError) {
    return (
      <ApiErrorState
        message="Mahalla va topshiriqlar ma'lumotlarini yuklashda xatolik yuz berdi."
        onRetry={() => void monitoring.refresh()}
      />
    );
  }

  function resetFilters() {
    setSearch("");
    setMonth(currentMonth());
    setFilter("");
    setSort("ranking");
    setMobileSort("name");
  }

  const reportRows = filtered.map((item) => [
    String(item.rank ?? "—"),
    item.name,
    String(item.total),
    String(item.completed),
    String(item.overdue),
    item.total ? `${item.completionRate}%` : "—",
    statusConfig[item.status].label,
  ]);

  return (
    <OfficeTooltipProvider>
      <section className="space-y-5">
        {mobile ? (
          <MobileMahallas
            rows={filtered}
            total={rows.length}
            search={search}
            month={month}
            monthLabel={monthLabel}
            filter={filter}
            sort={activeSort}
            defaultMonth={currentMonth()}
            onSearch={setSearch}
            onMonth={setMonth}
            onFilter={setFilter}
            onSort={setMobileSort}
            onSelect={setSelectedId}
            onReset={resetFilters}
            statistics={
              <DistributionPanel
          title="Mahallalar holati"
          selected={filter}
          onSelect={setFilter}
          items={[
            {
              key: "good",
              label: "Yaxshi",
              value: distribution.good,
              color: "#438c70",
              background: "#e3f1e8",
            },
            {
              key: "warning",
              label: "Nazoratda",
              value: distribution.warning,
              color: "#cfab64",
              background: "#f6ecd6",
            },
            {
              key: "danger",
              label: "Muammoli",
              value: distribution.danger,
              color: "#c97270",
              background: "#f9e7e6",
            },
            {
              key: "empty",
              label: "Faol topshiriqsiz",
              value: distribution.empty,
              color: "#a5b2ab",
              background: "#e9eeea",
            },
          ]}
        />
            }
            exports={
              <ExportButtons
              filename="Mahallalar-reytingi"
              formats={["pdf", "xlsx", "docx"]}
              report={{
                title: "Mahallalar reytingi",
                description: `Hisobot oyi: ${monthLabel}`,
                columns: [
                  "O'rin",
                  "Mahalla",
                  "Jami",
                  "Bajarildi",
                  "Kechikkan",
                  "Bajarilish",
                  "Holat",
                ],
                rows: reportRows,
              }}
            />
            }
          />
        ) : (
          <>
            <PageHeader
          title="Mahallalar monitoringi"
          description="Oylik ijro ko'rsatkichlari va mahallalar reytingi."
          actions={
            <ExportButtons
              filename="Mahallalar-reytingi"
              formats={["pdf", "xlsx", "docx"]}
              report={{
                title: "Mahallalar reytingi",
                description: `Hisobot oyi: ${monthLabel}`,
                columns: [
                  "O'rin",
                  "Mahalla",
                  "Jami",
                  "Bajarildi",
                  "Kechikkan",
                  "Bajarilish",
                  "Holat",
                ],
                rows: reportRows,
              }}
            />
          }
        />

        <DistributionPanel
          title="Mahallalar holati"
          selected={filter}
          onSelect={setFilter}
          items={[
            {
              key: "good",
              label: "Yaxshi",
              value: distribution.good,
              color: "#438c70",
              background: "#e3f1e8",
            },
            {
              key: "warning",
              label: "Nazoratda",
              value: distribution.warning,
              color: "#cfab64",
              background: "#f6ecd6",
            },
            {
              key: "danger",
              label: "Muammoli",
              value: distribution.danger,
              color: "#c97270",
              background: "#f9e7e6",
            },
            {
              key: "empty",
              label: "Faol topshiriqsiz",
              value: distribution.empty,
              color: "#a5b2ab",
              background: "#e9eeea",
            },
          ]}
        />

        <div className="flex flex-wrap items-center gap-3 rounded-[18px] border bg-card p-3 sm:p-4">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Mahalla nomi bo'yicha qidirish..."
            className="w-full sm:min-w-56 sm:flex-1"
          />

          <label className="flex min-h-11 items-center gap-2 rounded-[12px] border bg-card px-3 text-xs font-medium text-muted-foreground">
            <span>Oy</span>
            <input
              type="month"
              aria-label="Hisobot oyi"
              value={month}
              onChange={(event) =>
                setMonth(event.target.value || currentMonth())
              }
              className="min-w-0 bg-transparent text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            />
          </label>

          <OfficeSelect
            value={filter}
            aria-label="Mahalla holati"
            onChange={(event) => setFilter(event.target.value)}
            className="min-h-11 min-w-0 rounded-[12px] border bg-card px-3 text-sm"
          >
            <option value="">Barcha holatlar</option>
            {Object.entries(statusConfig).map(([key, value]) => (
              <option key={key} value={key}>
                {value.label}
              </option>
            ))}
          </OfficeSelect>

          <OfficeSelect
            value={sort}
            aria-label="Saralash"
            onChange={(event) => setSort(event.target.value as MahallaSort)}
            className="min-h-11 min-w-0 rounded-[12px] border bg-card px-3 text-sm"
          >
            {Object.entries(sortLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </OfficeSelect>

          <div
            role="group"
            aria-label="Ko'rinish"
            className="flex min-h-11 rounded-[12px] border p-1"
          >
            <button
              type="button"
              aria-label="Kartalar ko'rinishi"
              aria-pressed={view === "cards"}
              onClick={() => setView("cards")}
              className={`flex size-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                view === "cards"
                  ? "bg-accent text-primary"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              <LayoutGrid size={17} />
            </button>
            <button
              type="button"
              aria-label="Jadval ko'rinishi"
              aria-pressed={view === "table"}
              onClick={() => setView("table")}
              className={`flex size-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                view === "table"
                  ? "bg-accent text-primary"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              <TableProperties size={17} />
            </button>
          </div>

          <FilterReset
            onClick={resetFilters}
            disabled={
              !search &&
              !filter &&
              sort === "ranking" &&
              month === currentMonth()
            }
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Oylik reyting</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {monthLabel} · {filtered.length} ta mahalla
            </p>
          </div>
          <OfficeBadge variant="gold">Oylik ijro ko'rsatkichlari</OfficeBadge>
        </div>

        {!filtered.length ? (
          <div className="rounded-[18px] border bg-card">
            <EmptyState
              icon={MapPin}
              title={rows.length ? "Mahalla topilmadi" : "Mahallalar mavjud emas"}
              description={
                rows.length
                  ? "Qidiruv yoki filtrlarni o'zgartiring."
                  : "Hozircha ko'rsatish uchun mahalla ma'lumoti yo'q."
              }
              action={
                rows.length ? (
                  <FilterReset onClick={resetFilters} />
                ) : undefined
              }
            />
          </div>
        ) : view === "cards" ? (
          <div
            className={`grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3 ${
              filtered.length === 1 ? "max-w-3xl" : ""
            }`}
          >
            {filtered.map((item) => {
              const config = statusConfig[item.status];

              return (
                <article
                  key={item.id}
                  className="min-w-0 rounded-[18px] border bg-card p-4 transition-all duration-200 hover:border-primary/30 hover:shadow-[0_5px_18px_rgba(23,62,59,0.07)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex size-10 shrink-0 items-center justify-center rounded-[13px] ${config.style}`}
                      >
                        <MapPin size={20} strokeWidth={1.7} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="break-words text-[15px] font-semibold leading-5">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          Mahalla fuqarolar yig'ini
                        </p>
                      </div>
                    </div>
                    <OfficeBadge dot variant={config.variant}>
                      {config.label}
                    </OfficeBadge>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-[14px] bg-muted/75 p-3">
                    <MetricValue
                      label="Jami"
                      value={item.total}
                      hint="Bekor qilingan topshiriqlar ijro KPIlariga kiritilmaydi."
                    />
                    <MetricValue
                      label="Bajarildi"
                      value={item.completed}
                      accent="text-primary"
                    />
                    <MetricValue
                      label="Kechikkan"
                      value={item.overdue}
                      accent="text-destructive"
                      hint="Backend yuborgan is_overdue qiymati asosida."
                    />
                  </div>

                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">
                        Ijro darajasi
                      </span>
                      {item.rank && (
                        <span className="text-xs font-semibold text-primary">
                          {item.rank}-o'rin
                        </span>
                      )}
                    </div>
                    {item.total ? (
                      <ProgressBar value={item.completionRate} />
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Hisobga olinadigan topshiriq mavjud emas
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t pt-3">
                    <span className="text-xs text-muted-foreground">
                      {monthLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className="inline-flex min-h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-primary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                    >
                      Batafsil
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="overflow-hidden rounded-[18px] border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-muted/70 text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">O'rin</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Mahalla</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Jami</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Bajarildi</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Kechikkan</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Bajarilish</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Holat</th>
                    <th scope="col" className="px-4 py-3">
                      <span className="sr-only">Batafsil</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filtered.map((item) => (
                    <tr key={item.id} className="transition-colors hover:bg-accent/30">
                      <td className="px-4 py-3 font-medium tabular-nums">
                        {item.rank ?? "—"}
                      </td>
                      <th scope="row" className="px-4 py-3 font-semibold">
                        {item.name}
                      </th>
                      <td className="px-4 py-3 tabular-nums">{item.total}</td>
                      <td className="px-4 py-3 tabular-nums">{item.completed}</td>
                      <td className="px-4 py-3 tabular-nums">{item.overdue}</td>
                      <td className="px-4 py-3 tabular-nums">
                        {item.total ? `${item.completionRate}%` : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <OfficeBadge dot variant={statusConfig[item.status].variant}>
                          {statusConfig[item.status].label}
                        </OfficeBadge>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          aria-label={`${item.name}: batafsil`}
                          onClick={() => setSelectedId(item.id)}
                          className="flex size-9 items-center justify-center rounded-lg text-primary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                        >
                          <ArrowUpRight size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        
          </>
        )}

        {selected && (
          <OfficeDialog
            title={selected.name}
            description={`${monthLabel} oyida yaratilgan topshiriqlar va ijro holati.`}
            wide
            onClose={() => setSelectedId("")}
          >
            <div className="space-y-5">
              <div className="dashboard-compact-grid grid grid-cols-3 gap-2 lg:gap-3">
                <MetricCard
                  label="Jami (bekor qilinganlardan tashqari)"
                  value={selected.total}
                  icon={Building2}
                  color="blue"
                />
                <MetricCard
                  label="Bajarildi"
                  value={selected.completed}
                  icon={CircleCheck}
                  color="green"
                />
                <MetricCard
                  label="Kechikkan"
                  value={selected.overdue}
                  icon={TriangleAlert}
                  color="red"
                />
              </div>

              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h3 className="font-semibold">Topshiriqlar</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Bekor qilinganlar ro'yxatda qoladi, ammo KPI hisobiga kirmaydi.
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {selected.tasks.length} ta
                </span>
              </div>

              {!selected.tasks.length ? (
                <EmptyState title="Topshiriqlar mavjud emas" />
              ) : (
                <div className="divide-y overflow-hidden rounded-[16px] border">
                  {selected.tasks.map((task) => (
                    <Link
                      key={task.id}
                      to={`/tasks/${task.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 p-3 transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50 sm:p-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-primary">
                          {task.number}
                        </p>
                        <p className="mt-1 break-words text-sm font-medium">
                          {task.title}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Yaratilgan: {formatDate(task.created_at)} · Muddat:{" "}
                          {formatDate(task.due_at)}
                        </p>
                      </div>
                      <StatusBadge status={task.status} />
                      <ArrowUpRight size={17} className="shrink-0 text-primary" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </OfficeDialog>
        )}
      </section>
    </OfficeTooltipProvider>
  );
}

function MetricValue({
  label,
  value,
  accent = "text-foreground",
  hint,
}: {
  label: string;
  value: number;
  accent?: string;
  hint?: string;
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1">
        <p className="truncate text-[11px] text-muted-foreground">{label}</p>
        {hint && (
          <OfficeTooltip label={hint}>
            <span
              aria-label={`${label} haqida`}
              className="inline-flex size-4 shrink-0 cursor-help items-center justify-center rounded-full text-[10px] font-semibold text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              tabIndex={0}
            >
              i
            </span>
          </OfficeTooltip>
        )}
      </div>
      <p className={`mt-1 text-lg font-semibold tabular-nums ${accent}`}>
        {value}
      </p>
    </div>
  );
}

