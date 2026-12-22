import { useState } from "react";

import {
  ChevronDown,
  ChartNoAxesCombined,
  CircleCheck,
  Clock3,
  Users,
  Inbox,
} from "lucide-react";

import type { DashboardModel } from "@/services/dashboard/dashboard.mapper";

interface DashboardProps {
  dashboard: DashboardModel;
}

export function MobileExecutionRate({
  dashboard,
}: DashboardProps) {
  const rate = dashboard.onTimeRate;

  const progress = Math.max(
    0,
    Math.min(100, rate ?? 0),
  );

  const circumference = 2 * Math.PI * 40;

  return (
    <section
      className="relative isolate overflow-hidden rounded-[23px] px-4 py-4 text-white"
      style={{
        background:
          "linear-gradient(125deg,#103d36 0%,#19584d 70%,#21695d 100%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 -z-10 size-52 rounded-full border-[26px] border-white/[0.04]"
      />

      <div className="flex items-center gap-4">
        <div className="relative size-[88px] shrink-0">
          <svg
            viewBox="0 0 100 100"
            className="size-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="8"
            />

            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="#e6c588"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={
                circumference * (1 - progress / 100)
              }
              className="motion-safe:transition-all motion-safe:duration-700"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <strong className="text-[18px] font-bold tracking-tight text-[#f0d49e]">
              {rate === null ? "—" : `${Math.round(rate)}%`}
            </strong>

            <span className="text-[10px] text-[#c5ddd4]">
              Ijro
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold leading-5">
            Muddatida bajarilish
          </h2>

          <div className="mt-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs text-[#c9e1d7]">
                <CircleCheck
                  size={15}
                  className="shrink-0 text-[#8ed3ad]"
                />

                Muddatida
              </span>

              <strong className="text-base font-semibold tabular-nums">
                {dashboard.completedOnTime}
              </strong>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs text-[#c9e1d7]">
                <Clock3
                  size={15}
                  className="shrink-0 text-[#e6c588]"
                />

                Kech bajarilgan
              </span>

              <strong className="text-base font-semibold tabular-nums text-[#e6c588]">
                {dashboard.completedLate}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function MobileDirections({
  dashboard,
}: DashboardProps) {
  const [expanded, setExpanded] = useState(false);

  const directions = [...dashboard.directions].sort(
    (a, b) => b.total - a.total,
  );

  const visible = expanded
    ? directions
    : directions.slice(0, 5);

  return (
    <section className="min-w-0 rounded-[22px] border border-[#e1e8e2] bg-card p-4">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-[#e5efe8] text-[#176b5f]">
          <ChartNoAxesCombined size={20} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-semibold tracking-tight">
            Yo‘nalishlar bo‘yicha ijro
          </h2>

          <p className="mt-0.5 text-xs text-[#72847c]">
            {directions.length} ta yo‘nalish
          </p>
        </div>
      </div>

      {!directions.length && (
        <div className="py-7 text-center">
          <Inbox
            size={30}
            className="mx-auto text-[#8da397]"
          />

          <p className="mt-3 text-sm text-muted-foreground">
            Hozircha ma’lumot mavjud emas
          </p>
        </div>
      )}

      <div className="mt-2 divide-y divide-[#e8ede8]">
        {visible.map((item) => {
          const percentage = item.total
            ? Math.round(
                (item.completed / item.total) * 100,
              )
            : 0;

          return (
            <article
              key={item.id}
              className="py-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 flex-1 break-words text-[13px] font-semibold leading-5 text-[#24483e]">
                  {item.name}
                </h3>

                <span className="shrink-0 text-[13px] font-bold tabular-nums text-[#176b5f]">
                  {item.total ? `${percentage}%` : "—"}
                </span>
              </div>

              <div
                className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#e8eeea]"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-[#348265] motion-safe:transition-all motion-safe:duration-700"
                  style={{
                    width: `${Math.min(100, Math.max(0, percentage))}%`,
                  }}
                />
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="text-[#72847c]">
                  <strong className="font-semibold text-[#287454]">
                    {item.completed}
                  </strong>

                  {" / "}

                  {item.total} ta bajarilgan
                </span>

                {item.overdue > 0 && (
                  <span className="inline-flex items-center gap-1 font-medium text-[#bd5151]">
                    <Clock3 size={12} />

                    {item.overdue} ta kechikkan
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {directions.length > 5 && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-[15px] bg-[#e8f0ea] text-[13px] font-semibold text-[#176b5f] transition active:scale-[0.98]"
        >
          {expanded
            ? "Yig‘ish"
            : `Barchasini ko‘rish (${directions.length})`}

          <ChevronDown
            size={17}
            className={`transition-transform duration-300 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>
      )}
    </section>
  );
}

export function MobileExecutors({
  dashboard,
}: DashboardProps) {
  const [expanded, setExpanded] = useState(false);

  const executors = [...dashboard.executors].sort(
    (a, b) => b.overdue - a.overdue,
  );

  const visible = expanded
    ? executors
    : executors.slice(0, 5);

  return (
    <section className="rounded-[22px] border border-[#e1e8e2] bg-card p-4">
      <div className="mb-3 flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-[#e6edf9] text-[#4775b8]">
          <Users size={20} />
        </div>

        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold">
            Ijrochilar monitoringi
          </h2>

          <p className="mt-0.5 text-xs text-[#72847c]">
            Muddati o‘tgan topshiriqlar bo‘yicha
          </p>
        </div>
      </div>

      <div className="divide-y divide-[#e6ece7]">
        {visible.map((item) => {
          const initials = item.name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((word) => word.charAt(0))
            .join("")
            .toUpperCase();

          return (
            <article
              key={item.id}
              className="flex items-center gap-3 py-3.5"
            >
              <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-[15px] text-[13px] font-bold ${
                  item.overdue > 0
                    ? "bg-[#f9e7e6] text-[#b44e54]"
                    : "bg-[#e4efe7] text-[#287454]"
                }`}
              >
                {initials}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="break-words text-[13px] font-semibold leading-5">
                  {item.name}
                </h3>

                <p className="mt-1 text-[11px] text-[#72847c]">
                  Jami {item.total} · Bajarilgan {item.completed}
                </p>
              </div>

              <div
                className={`shrink-0 rounded-[13px] px-3 py-2 text-center ${
                  item.overdue > 0
                    ? "bg-[#fcebea] text-[#b44e54]"
                    : "bg-[#e6f1e9] text-[#287454]"
                }`}
              >
                <p className="text-base font-bold leading-5">
                  {item.overdue}
                </p>

                <p className="text-[10px]">
                  Kechikkan
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {executors.length > 5 && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-[15px] bg-[#e8f0ea] text-[13px] font-semibold text-[#176b5f]"
        >
          {expanded
            ? "Yig‘ish"
            : `Barcha ijrochilar (${executors.length})`}

          <ChevronDown
            size={17}
            className={`transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>
      )}
    </section>
  );
}
