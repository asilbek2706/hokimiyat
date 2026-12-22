import { useMobileDashboard } from "@/shared/hooks/use-mobile-dashboard";
import { DashboardQuickActions } from "./components/dashboard-quick-actions";
import { MobileProcessSummary } from "./components/mobile-process-summary";
import {
  MobileDirections,
  MobileExecutionRate,
  MobileExecutors,
} from "./components/mobile-dashboard-stats";
import { DASHBOARD_CONFIG } from "./dashboard.config";
import { RoleDashboardMetrics } from "./components/role-dashboard-metrics";

import { RefreshCw } from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import { useDashboardController } from "@/controllers/dashboard/use-dashboard-controller";

import { PageSkeleton } from "@/shared/components/feedback/page-skeleton";
import { ApiErrorState } from "@/shared/components/feedback/api-error-state";

import { ConnectedTaskList } from "@/features/auth/components/connected-task-list";

export function ConnectedDashboard() {
  const mobile = useMobileDashboard();
  const { user, dashboard, isLoading, isFetching, error, refresh } =
    useDashboardController();

  if (!user || user.role === "ADMIN") return null;

  const role = user.role;
  const config = DASHBOARD_CONFIG[role];

  const content = (
    <div className="flex items-center justify-between gap-3 lg:flex-wrap lg:gap-4">
      <div>
        <p className="text-sm font-medium text-primary">{user?.fullName}</p>

        <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl lg:text-3xl">
          {config.title}
        </h1>

        <p className="mt-1 text-xs leading-5 text-muted-foreground sm:mt-2 sm:text-sm">
          {config.description}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-label="Yangilash"
          disabled={isFetching}
          onClick={() => void refresh()}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-2xl border bg-card px-3 sm:px-4 text-sm font-medium text-primary hover:bg-muted"
        >
          <RefreshCw size={17} className={isFetching ? "animate-spin" : ""} />
          <span className="hidden sm:inline">Yangilash</span>
        </button>

        
      </div>
    </div>
  );

  if (isLoading || !dashboard) {
    return (
      <div className="min-w-0 space-y-6">
        {content}

      <DashboardQuickActions role={role} />

        {error ? (
          <ApiErrorState
            message={error}
            loading={isFetching}
            onRetry={() => void refresh()}
          />
        ) : (
          <PageSkeleton />
        )}
      </div>
    );
  }

  const rate = dashboard.onTimeRate;

  return (
    <div className="min-w-0 space-y-5">
      {content}

      <DashboardQuickActions role={role} />

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-[#f7e5e1] p-4 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <div className="grid gap-3 lg:gap-5 xl:grid-cols-[1.7fr_1fr]">
        <RoleDashboardMetrics role={role} dashboard={dashboard} />

        {mobile ? (
          <MobileExecutionRate dashboard={dashboard} />
        ) : (
          <section className="flex flex-col justify-between rounded-[26px] bg-[#173e3b] p-6 text-[#f8f7f0]">
          <div>
            <p className="text-sm font-medium text-[#d7e6dc]">
              Muddatida bajarilish darajasi
            </p>

            <div className="mt-5 flex justify-center">
              <div
                className="flex size-40 items-center justify-center rounded-full p-3"
                style={{
                  background: `conic-gradient(#d9b978 ${rate ?? 0}%, #ffffff18 0)`,
                }}
              >
                <div className="flex size-full flex-col items-center justify-center rounded-full bg-[#173e3b]">
                  <span className="text-4xl font-semibold tabular-nums">
                    {rate === null ? "—" : `${rate}%`}
                  </span>

                  <span className="mt-1 text-xs text-[#bdd0c8]">
                    Ijro ko'rsatkichi
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 divide-x divide-white/15 border-t border-white/15 pt-4">
            <div>
              <p className="text-xs text-[#c0d2ca]">Muddatida</p>

              <p className="mt-1 text-2xl font-semibold">
                {dashboard.completedOnTime}
              </p>
            </div>

            <div className="pl-5">
              <p className="text-xs text-[#c0d2ca]">Kech bajarilgan</p>

              <p className="mt-1 text-2xl font-semibold text-[#e3c58a]">
                {dashboard.completedLate}
              </p>
            </div>
          </div>
        </section>
        )}
      </div>

            

      {config.showDirections && (
        <div className="grid gap-3 lg:gap-5 xl:grid-cols-[1.6fr_1fr]">
        {mobile && <MobileDirections dashboard={dashboard} />}
        {!mobile && (
          <section className="min-w-0 rounded-[22px] border bg-card p-4 sm:p-6">
          <h2 className="text-lg font-semibold">Yo'nalishlar bo'yicha ijro</h2>

          {dashboard.directions.length ? (
            <div
              className="mt-6"
              style={{
                height: Math.max(280, dashboard.directions.length * 54),
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboard.directions} layout="vertical">
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#e1e7df"
                  />

                  <XAxis type="number" allowDecimals={false} />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={115}
                    tick={{ fontSize: 11 }}
                  />

                  <Tooltip
                    cursor={{ fill: "#e9eee7" }}
                    contentStyle={{
                      background: "#fcfbf7",
                      borderRadius: 16,
                      border: "1px solid #dce3dc",
                    }}
                  />

                  <Legend iconType="circle" />

                  <Bar dataKey="total" name="Jami" fill="#c2a363" radius={5} />

                  <Bar
                    dataKey="completed"
                    name="Bajarildi"
                    fill="#348265"
                    radius={5}
                  />

                  <Bar
                    dataKey="overdue"
                    name="Muddati o'tgan"
                    fill="#bd7770"
                    radius={5}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-muted-foreground">
              Statistik ma'lumotlar mavjud emas.
            </p>
          )}
        </section>
        )}

        {!mobile && (
          <section className="rounded-[22px] border bg-card p-4 sm:p-6">
          <h2 className="text-lg font-semibold">Jarayonlar holati</h2>

          <div className="mt-4 divide-y">
            {[
              ["O'rinbosar imzosida", dashboard.deputyReview],
              ["Yakuniy imzoda", dashboard.finalReview],
              ["Hokim topshiriqlari", dashboard.mayorTasks],
              ["Muddati uzaytirilgan", dashboard.extended],
              ["Qaytarilgan", dashboard.returned],
              ["Bekor qilingan", dashboard.cancelled],
              ["Muddat so'rovlari", dashboard.pendingExtensions],
              ["Saralanmagan hujjatlar", dashboard.unclassifiedDocuments],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-3 py-3"
              >
                <span className="text-sm text-muted-foreground">{label}</span>

                <span className="min-w-9 rounded-xl bg-[#e7eee7] px-3 py-1.5 text-center text-sm font-semibold tabular-nums text-primary">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </section>
        )}
      </div>

            )}

      {config.showExecutors && dashboard.executors.length > 0 && (
        mobile ? (
          <MobileExecutors dashboard={dashboard} />
        ) : (
          <section className="overflow-hidden rounded-[24px] border bg-card">
          <div className="border-b p-5 sm:p-6">
            <h2 className="text-lg font-semibold">
              Ijrochilar bo'yicha monitoring
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Muddati o'tgan topshiriqlar soni bo'yicha
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left text-sm">
              <thead className="bg-[#eff2ed] text-muted-foreground">
                <tr>
                  <th className="px-5 py-4 font-medium">Ijrochi</th>
                  <th className="px-5 py-4 font-medium">Jami</th>
                  <th className="px-5 py-4 font-medium">Bajarilgan</th>
                  <th className="px-5 py-4 font-medium">Muddati o'tgan</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {dashboard.executors.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-[#f0f3ed]"
                  >
                    <td className="px-5 py-4 font-medium">{item.name}</td>

                    <td className="px-5 py-4">{item.total}</td>

                    <td className="px-5 py-4 font-semibold text-primary">
                      {item.completed}
                    </td>

                    <td
                      className={
                        item.overdue
                          ? "px-5 py-4 font-semibold text-destructive"
                          : "px-5 py-4 text-muted-foreground"
                      }
                    >
                      {item.overdue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        )
      )}

      {mobile ? (
        role !== "MAYOR" && role !== "DEPUTY" && <ConnectedTaskList />
      ) : (
        <section className="rounded-[24px] border bg-card px-4 pb-4 sm:px-5 sm:pb-6">
          <ConnectedTaskList />
        </section>
      )}

      {mobile && config.showDirections && (
        <MobileProcessSummary dashboard={dashboard} />
      )}

      <p className="text-right text-xs text-muted-foreground">
        Yangilangan vaqt:{" "}
        {new Date(dashboard.generatedAt).toLocaleString("uz-UZ", {
          timeZone: "Asia/Tashkent",
        })}
      </p>
    </div>
  );
}

