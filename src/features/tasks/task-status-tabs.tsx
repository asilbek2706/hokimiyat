import { useSyncExternalStore } from "react";
import { useQueries } from "@tanstack/react-query";

import {
  Layers3,
  ArrowUpRight,
  Check,
  RotateCcw,
} from "lucide-react";

import { tasksService } from "@/services/tasks/tasks.service";
import { useSessionStore } from "@/stores/auth/session.store";

import type { TaskFilters } from "@/controllers/tasks/use-task-actions";

import "./task-status-tabs.css";

interface Tab {
  id: string;
  label: string;
}

interface Props {
  tabs: Tab[];
  value: string;
  onChange: (value: string) => void;
  filters: TaskFilters;
  getFilters: (value: string) => TaskFilters;
  currentCount?: number;
}

const appearance: Record<
  string,
  { color: string; background: string }
> = {
  execution: {
    color: "#b27b28",
    background: "#fcf2dc",
  },
  signing: {
    color: "#487cc4",
    background: "#e9f1fd",
  },
  COMPLETED: {
    color: "#28805c",
    background: "#e2f2e8",
  },
  overdue: {
    color: "#c45151",
    background: "#fce8e8",
  },
  RETURNED: {
    color: "#8862ba",
    background: "#f1eafb",
  },
  CANCELLED: {
    color: "#718079",
    background: "#e9eeeb",
  },
};

function subscribe(callback: () => void) {
  const media = window.matchMedia("(max-width: 1023px)");

  media.addEventListener("change", callback);

  return () => media.removeEventListener("change", callback);
}

function getSnapshot() {
  return window.matchMedia("(max-width: 1023px)").matches;
}

export function TaskStatusTabs({
  tabs,
  value,
  onChange,
  filters,
  getFilters,
  currentCount,
}: Props) {
  const user = useSessionStore((state) => state.user);

  const mobile = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => false,
  );

  const counts = useQueries({
    queries: tabs.map((tab) => ({
      queryKey: [
        "tasks",
        "mobile-status-count",
        user?.id,
        user?.role,
        filters,
        tab.id,
      ],

      queryFn: async ({ signal }: { signal: AbortSignal }) => {
        const response = await tasksService.tasksList(
          {
            ...filters,
            ...getFilters(tab.id),
            page: 1,
            page_size: 1,
          },
          signal,
        );

        return response.count;
      },

      enabled:
        mobile &&
        Boolean(user) &&
        tab.id !== value,

      staleTime: 30000,
      retry: 1,
      refetchOnWindowFocus: false,
    })),
  });

  function count(id: string) {
    if (id === value) return currentCount;

    const index = tabs.findIndex((tab) => tab.id === id);

    return counts[index]?.data;
  }

  const total = count("all");

  const segments = [
    "execution",
    "signing",
    "COMPLETED",
    "CANCELLED",
  ];

  return (
    <>
      <nav
        className="task-desktop-tabs"
        aria-label="Topshiriq holati"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={value === tab.id}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <section
        className="task-insights"
        aria-label="Topshiriqlar statistikasi"
      >
        <div className="task-insights-header">
          <button
            type="button"
            className="task-insights-total"
            aria-pressed={value === "all"}
            onClick={() => onChange("all")}
          >
            <span className="task-insights-logo">
              <Layers3 size={20} strokeWidth={1.8} />
            </span>

            <span className="task-insights-heading">
              <span>Barcha topshiriqlar</span>

              <strong>
                {total ?? "—"}
                <small> ta</small>
              </strong>
            </span>
          </button>

          {value !== "all" && (
            <button
              type="button"
              className="task-insights-reset"
              onClick={() => onChange("all")}
            >
              <RotateCcw size={14} />
              Barchasi
            </button>
          )}
        </div>

        <div
          className="task-insights-chart"
          aria-hidden="true"
        >
          {total !== undefined &&
            total > 0 &&
            segments.map((id) => {
              const amount = count(id);

              if (!amount) return null;

              return (
                <span
                  key={id}
                  style={{
                    width: `${(amount / total) * 100}%`,
                    background: appearance[id].color,
                  }}
                />
              );
            })}
        </div>

        <div className="task-insights-grid">
          {tabs.slice(1).map((tab) => {
            const config = appearance[tab.id];
            const active = value === tab.id;

            const amount = count(tab.id);

            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange(active ? "all" : tab.id)
                }
                className="task-insight"
                style={{
                  backgroundColor: active
                    ? config.color
                    : config.background,

                  color: active ? "#ffffff" : config.color,
                }}
              >
                <span className="task-insight-top">
                  <span className="task-insight-dot" />

                  {active ? (
                    <Check size={15} strokeWidth={2.5} />
                  ) : (
                    <ArrowUpRight
                      size={14}
                      strokeWidth={1.8}
                      className="opacity-55"
                    />
                  )}
                </span>

                <strong className="task-insight-value">
                  {amount ?? "—"}
                </strong>

                <span className="task-insight-label">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
