import { useState } from "react";

import {
  ChartNoAxesCombined,
  Building2,
  Users,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  Inbox,
} from "lucide-react";

import type { calculateMetrics } from "./analytics.utils";
import type { ReactNode } from "react";

type Metrics = ReturnType<typeof calculateMetrics>;

type Row = Metrics & {
  id: string;
  name: string;
};

interface Props {
  rows: Row[];
  metrics: Metrics;
  mode: "direction" | "executor";
  onModeChange: (mode: "direction" | "executor") => void;
  chart: ReactNode;
}

const tabs = [
  {
    key: "overview",
    label: "Umumiy",
    icon: ChartNoAxesCombined,
  },
  {
    key: "direction",
    label: "Yo‘nalishlar",
    icon: Building2,
  },
  {
    key: "executor",
    label: "Ijrochilar",
    icon: Users,
  },
] as const;

export function MobileAnalytics({
  rows,
  metrics,
  mode,
  onModeChange,
  chart,
}: Props) {
  const [overview, setOverview] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState("");

  const active = overview ? "overview" : mode;

  const filtered = rows.filter((row) =>
    row.name.toLowerCase().includes(
      search.trim().toLowerCase(),
    ),
  );

  const pageSize = 4;

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / pageSize),
  );

  const currentPage = Math.min(page, totalPages);

  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function select(
    key: "overview" | "direction" | "executor",
  ) {
    setOverview(key === "overview");

    if (key !== "overview") {
      onModeChange(key);
    }

    setPage(1);
    setSearch("");
    setExpanded("");
  }

  return (
    <div className="min-w-0 space-y-3 lg:hidden">
      <section
        className="relative isolate overflow-hidden rounded-[23px] p-4 text-white"
        style={{
          background:
            "linear-gradient(125deg,#103d36,#1e6658)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 -z-10 size-52 rounded-full border-[26px] border-white/[0.04]"
        />

        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-medium text-[#c6ded5]">
            Umumiy bajarilish
          </span>

          <strong className="text-xl font-bold text-[#ebcd94]">
            {metrics.total
              ? `${Math.round(metrics.completionRate)}%`
              : "—"}
          </strong>
        </div>

        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-[#e7c787] motion-safe:transition-all motion-safe:duration-500"
            style={{
              width: `${Math.min(
                100,
                Math.max(0, metrics.completionRate),
              )}%`,
            }}
          />
        </div>

        <div className="mt-4 grid grid-cols-3 divide-x divide-white/15 text-center">
          {[
            {
              label: "Jami",
              value: metrics.total,
            },
            {
              label: "Bajarilgan",
              value: metrics.completed,
            },
            {
              label: "Kechikkan",
              value: metrics.overdue,
            },
          ].map((item) => (
            <div key={item.label}>
              <p className="text-[21px] font-bold leading-6 tabular-nums">
                {item.value}
              </p>

              <p className="mt-1 text-[11px] text-[#c7ded5]">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <nav
        aria-label="Tahlil turi"
        className="grid grid-cols-3 gap-1 rounded-[18px] bg-[#e2eae4] p-1"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.key}
              type="button"
              aria-pressed={active === tab.key}
              onClick={() => select(tab.key)}
              className={`flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-1 rounded-[14px] px-1 text-[11px] font-semibold transition-all duration-250 active:scale-95 ${
                active === tab.key
                  ? "bg-[#fdfefa] text-[#176b5f] shadow-sm"
                  : "text-[#71847a]"
              }`}
            >
              <Icon size={18} strokeWidth={1.8} />

              {tab.label}
            </button>
          );
        })}
      </nav>

      {overview ? (
        <div className="min-w-0">
          {chart}

          <details className="group mt-3 rounded-[18px] border border-[#e0e7e1] bg-card">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
              Batafsil ko‘rsatkichlar

              <ChevronDown
                size={17}
                className="transition-transform group-open:rotate-180"
              />
            </summary>

            <div className="divide-y px-4 pb-3">
              {[
                {
                  label: "Muddatida bajarilgan",
                  value:
                    metrics.onTimeRate === null
                      ? "—"
                      : `${metrics.onTimeRate}%`,
                },
                {
                  label: "Qaytarilgan",
                  value: `${metrics.returned} ta`,
                },
                {
                  label: "O‘rtacha kechikish",
                  value: `${metrics.avgDelay} kun`,
                },
                {
                  label: "O‘rtacha imzo vaqti",
                  value:
                    metrics.avgSigning === null
                      ? "—"
                      : `${metrics.avgSigning} soat`,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex min-h-11 items-center justify-between gap-3 text-[13px]"
                >
                  <span className="text-[#72847c]">
                    {item.label}
                  </span>

                  <strong className="text-[#173e3b]">
                    {item.value}
                  </strong>
                </div>
              ))}
            </div>
          </details>
        </div>
      ) : (
        <section className="overflow-hidden rounded-[22px] border border-[#e0e7e1] bg-card">
          <div className="relative m-3">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#82978b]"
            />

            <input
              type="search"
              value={search}
              aria-label="Qidirish"
              placeholder={
                mode === "direction"
                  ? "Yo‘nalishni qidirish..."
                  : "Ijrochini qidirish..."
              }
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
                setExpanded("");
              }}
              className="min-h-11 w-full rounded-[15px] border border-[#e0e7e1] bg-[#f5f8f4] pl-10 pr-3 text-base outline-none focus:border-[#176b5f]"
            />
          </div>

          {!visible.length && (
            <div className="py-10 text-center">
              <Inbox
                size={30}
                className="mx-auto text-[#8ba396]"
              />

              <p className="mt-3 text-sm text-[#72847c]">
                Ma’lumot topilmadi
              </p>
            </div>
          )}

          <div className="divide-y divide-[#e7ece7] px-3">
            {visible.map((row) => {
              const open = expanded === row.id;

              const initials = row.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((word) => word.charAt(0))
                .join("")
                .toUpperCase();

              return (
                <article key={row.id}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() =>
                      setExpanded(open ? "" : row.id)
                    }
                    className="flex w-full items-center gap-3 py-3.5 text-left transition active:opacity-70"
                  >
                    <div
                      className={`flex size-10 shrink-0 items-center justify-center rounded-[14px] text-xs font-bold ${
                        mode === "direction"
                          ? "bg-[#e6edf9] text-[#4775b8]"
                          : "bg-[#e2efe7] text-[#176b5f]"
                      }`}
                    >
                      {mode === "direction" ? (
                        <Building2 size={19} />
                      ) : (
                        initials
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-[13px] font-semibold text-[#173e3b]">
                        {row.name}
                      </h3>

                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#e8eee9]">
                        <div
                          className="h-full rounded-full bg-[#39876a]"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, row.completionRate),
                            )}%`,
                          }}
                        />
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="text-[#72847c]">
                          {row.completed}/{row.total} ta
                        </span>

                        {row.overdue > 0 && (
                          <span className="text-[#bd5151]">
                            {row.overdue} kechikkan
                          </span>
                        )}
                      </div>
                    </div>

                    <strong className="shrink-0 text-[15px] font-bold text-[#176b5f]">
                      {Math.round(row.completionRate)}%
                    </strong>

                    <ChevronDown
                      size={15}
                      className={`shrink-0 text-[#82978b] transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {open && (
                    <div className="mb-3 rounded-[16px] bg-[#edf3ee] p-3">
                      <p className="mb-3 break-words text-sm font-semibold">
                        {row.name}
                      </p>

                      <div className="grid grid-cols-2 gap-3">
                        {[
                          {
                            label: "Muddatida",
                            value:
                              row.onTimeRate === null
                                ? "—"
                                : `${row.onTimeRate}%`,
                          },
                          {
                            label: "Qaytarilgan",
                            value: row.returned,
                          },
                          {
                            label: "O‘rt. kechikish",
                            value: `${row.avgDelay} kun`,
                          },
                          {
                            label: "Imzo vaqti",
                            value:
                              row.avgSigning === null
                                ? "—"
                                : `${row.avgSigning} soat`,
                          },
                        ].map((item) => (
                          <div key={item.label}>
                            <p className="text-[11px] text-[#72847c]">
                              {item.label}
                            </p>

                            <p className="mt-1 text-sm font-semibold">
                              {item.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#e4ebe5] px-4 py-3">
              <button
                type="button"
                aria-label="Oldingi sahifa"
                disabled={currentPage === 1}
                onClick={() => {
                  setPage(currentPage - 1);
                  setExpanded("");
                }}
                className="flex size-11 items-center justify-center rounded-[14px] bg-[#e8f0ea] text-[#176b5f] disabled:opacity-30"
              >
                <ChevronLeft size={19} />
              </button>

              <span className="text-[13px] font-medium text-[#72847c]">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                aria-label="Keyingi sahifa"
                disabled={currentPage === totalPages}
                onClick={() => {
                  setPage(currentPage + 1);
                  setExpanded("");
                }}
                className="flex size-11 items-center justify-center rounded-[14px] bg-[#e8f0ea] text-[#176b5f] disabled:opacity-30"
              >
                <ChevronRight size={19} />
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
