import { useState } from "react";

import {
  ChevronDown,
  Building2,
  Clock3,
  CircleCheck,
  Search,
  X,
} from "lucide-react";

import type { calculateMetrics } from "./analytics.utils";

type AnalyticsRow = ReturnType<typeof calculateMetrics> & {
  id: string;
  name: string;
};

interface Props {
  rows: AnalyticsRow[];
  mode: "direction" | "executor";
}

export function MobileAnalyticsList({
  rows,
  mode,
}: Props) {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState("");
  const [showAll, setShowAll] = useState(false);

  const filtered = rows.filter((row) =>
    row.name.toLowerCase().includes(
      search.trim().toLowerCase(),
    ),
  );

  const visible = showAll
    ? filtered
    : filtered.slice(0, 5);

  return (
    <div className="space-y-3 p-3 lg:hidden">
      {rows.length > 5 && (
        <div className="relative">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#83988c]"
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
              setShowAll(false);
            }}
            className="min-h-12 w-full rounded-2xl border border-[#dfe7df] bg-[#f5f8f4] pl-11 pr-11 text-base outline-none focus:border-[#176b5f]"
          />

          {search && (
            <button
              type="button"
              aria-label="Qidiruvni tozalash"
              onClick={() => setSearch("")}
              className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center text-[#72847c]"
            >
              <X size={17} />
            </button>
          )}
        </div>
      )}

      {!filtered.length && (
        <div className="py-8 text-center text-sm text-[#72847c]">
          Ma’lumot topilmadi
        </div>
      )}

      {visible.map((row) => {
        const open = expanded === row.id;

        const initials = row.name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((word) => word.charAt(0))
          .join("")
          .toUpperCase();

        const rate = Math.min(
          100,
          Math.max(0, row.completionRate),
        );

        return (
          <article
            key={row.id}
            className={`overflow-hidden rounded-[19px] border transition-colors ${
              open
                ? "border-[#a8c8b7] bg-[#f8fbf7]"
                : "border-[#e2e8e2] bg-[#fdfefa]"
            }`}
          >
            <button
              type="button"
              aria-expanded={open}
              onClick={() =>
                setExpanded(open ? "" : row.id)
              }
              className="block w-full p-3.5 text-left transition-colors active:bg-[#edf3ee]"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex size-11 shrink-0 items-center justify-center rounded-[15px] text-[13px] font-bold ${
                    mode === "direction"
                      ? "bg-[#e6edf9] text-[#4775b8]"
                      : "bg-[#e2efe7] text-[#176b5f]"
                  }`}
                >
                  {mode === "direction" ? (
                    <Building2 size={21} strokeWidth={1.8} />
                  ) : (
                    initials
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-[14px] font-semibold leading-5 text-[#173e3b]">
                    {row.name}
                  </h3>

                  <p className="mt-1 text-xs text-[#72847c]">
                    {row.total} ta topshiriq
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-[17px] font-bold tabular-nums text-[#176b5f]">
                    {Math.round(rate)}%
                  </span>

                  <ChevronDown
                    size={16}
                    className={`text-[#82978b] transition-transform duration-300 ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </div>
              </div>

              <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-[#e7ede8]">
                <div
                  className="h-full rounded-full bg-[#39876a] motion-safe:transition-all motion-safe:duration-500"
                  style={{ width: `${rate}%` }}
                />
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#287454]">
                  <CircleCheck size={14} />
                  {row.completed} ta bajarilgan
                </span>

                {row.overdue > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#fbe8e6] px-2 py-1 text-[11px] font-medium text-[#b44e54]">
                    <Clock3 size={13} />
                    {row.overdue} ta kechikkan
                  </span>
                ) : (
                  <span className="text-[11px] text-[#72847c]">
                    Kechikish yo‘q
                  </span>
                )}
              </div>
            </button>

            {open && (
              <div className="mx-3.5 mb-3.5 grid grid-cols-2 gap-2 border-t border-[#e0e9e2] pt-3">
                {[
                  {
                    label: "Muddatida bajarilgan",
                    value:
                      row.onTimeRate === null
                        ? "—"
                        : `${row.onTimeRate}%`,
                  },
                  {
                    label: "O‘rtacha kechikish",
                    value: `${row.avgDelay} kun`,
                  },
                  {
                    label: "Qaytarilgan",
                    value: `${row.returned} ta`,
                  },
                  {
                    label: "O‘rtacha imzo vaqti",
                    value:
                      row.avgSigning === null
                        ? "—"
                        : `${row.avgSigning} soat`,
                  },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="min-w-0 rounded-[14px] bg-[#edf3ee] p-3"
                  >
                    <p className="text-[11px] leading-4 text-[#72847c]">
                      {metric.label}
                    </p>

                    <p className="mt-1 text-[15px] font-semibold text-[#173e3b]">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </article>
        );
      })}

      {filtered.length > 5 && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[16px] bg-[#e7efe9] text-sm font-semibold text-[#176b5f] transition active:scale-[0.98]"
        >
          {showAll
            ? "Yig‘ish"
            : `Barchasini ko‘rish (${filtered.length})`}

          <ChevronDown
            size={17}
            className={`transition-transform duration-300 ${
              showAll ? "rotate-180" : ""
            }`}
          />
        </button>
      )}
    </div>
  );
}
