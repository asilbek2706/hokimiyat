import { Link } from "react-router-dom";

import {
  ArrowRight,
  ChevronRight,
  ClipboardList,
  CircleCheck,
  Clock3,
  TriangleAlert,
  RefreshCw,
  CalendarDays,
  Inbox,
} from "lucide-react";

import { useSessionStore } from "@/stores/auth/session.store";
import { useConnectedTaskRegistry } from "@/controllers/tasks/use-connected-task-registry";
import { TASK_STATUS_LABELS } from "@/shared/types/domain";

export function MiniHomePage() {
  const user = useSessionStore((state) => state.user);
  const query = useConnectedTaskRegistry("all");

  if (!user) return null;

  const tasks = (query.data ?? []).filter(
    (task) => task.executorId === user.id,
  );

  const eligible = tasks.filter(
    (task) => task.status !== "CANCELLED",
  );

  const completed = eligible.filter(
    (task) => task.status === "COMPLETED",
  ).length;

  const overdue = eligible.filter(
    (task) => task.isOverdue,
  ).length;

  const active = eligible.filter(
    (task) => task.status !== "COMPLETED",
  );

  const progress = eligible.length
    ? Math.round((completed / eligible.length) * 100)
    : 0;

  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  const date = new Intl.DateTimeFormat("uz-Latn-UZ", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Tashkent",
  }).format(new Date());

  const circumference = 2 * Math.PI * 42;

  const metrics = [
    {
      label: "Yangi",
      value: active.filter((task) => task.status === "NEW").length,
      icon: ClipboardList,
      color: "bg-[#e6efff] text-[#4776bf]",
    },
    {
      label: "Jarayonda",
      value: active.filter((task) => task.status !== "NEW").length,
      icon: Clock3,
      color: "bg-[#faf0d9] text-[#b18533]",
    },
    {
      label: "Bajarildi",
      value: completed,
      icon: CircleCheck,
      color: "bg-[#def1e7] text-[#25845b]",
    },
    {
      label: "Kechikkan",
      value: overdue,
      icon: TriangleAlert,
      color: "bg-[#fce7e7] text-[#cb5656]",
    },
  ];

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="mb-1 text-[13px] font-medium text-[#81918b]">
            Assalomu alaykum!
          </p>

          <h1 className="truncate text-[21px] font-bold tracking-tight text-[#173e3b]">
            {user.fullName}
          </h1>
        </div>

        <Link
          to="/mini-app/profile"
          aria-label="Profil"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#23695c] to-[#123f39] text-[15px] font-semibold text-[#edd09a] shadow-sm ring-4 ring-[#e0ebe5] transition-transform active:scale-95"
        >
          {initials}
        </Link>
      </header>

      {query.isLoading ? (
        <div className="animate-pulse space-y-4">
          <div className="h-44 rounded-[26px] bg-[#dce6df]" />

          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-24 rounded-[20px] bg-[#e2e9e4]"
              />
            ))}
          </div>
        </div>
      ) : query.isError ? (
        <section className="rounded-3xl border border-[#e2e8e3] bg-[#fffefa] p-7 text-center">
          <TriangleAlert
            size={32}
            className="mx-auto text-[#b18533]"
          />

          <p className="mt-4 font-semibold">
            Ma’lumotlarni yuklab bo‘lmadi
          </p>

          <button
            type="button"
            onClick={() => void query.refetch()}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#176b5f] px-5 py-3 text-sm text-white"
          >
            <RefreshCw size={16} />
            Qayta urinish
          </button>
        </section>
      ) : (
        <>
          <section
            className="relative isolate overflow-hidden rounded-[28px] p-5 text-white shadow-[0_12px_30px_rgba(20,70,59,0.15)]"
            style={{
              background:
                "linear-gradient(125deg,#103d36 0%,#19584d 65%,#237064 100%)",
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 -z-10 size-72 rounded-full border border-white/10"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-32 -right-8 -z-10 size-64 rounded-full border-[35px] border-white/[0.035]"
            />

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[#d0e4dc]">
                <CalendarDays size={15} />
                <span className="first-letter:uppercase">
                  {date}
                </span>
              </div>

              <button
                type="button"
                aria-label="Yangilash"
                disabled={query.isFetching}
                onClick={() => void query.refetch()}
                className="flex size-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 active:scale-90"
              >
                <RefreshCw
                  size={16}
                  className={query.isFetching ? "animate-spin" : ""}
                />
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[13px] text-[#c6ded5]">
                  Umumiy topshiriqlar
                </p>

                <p className="mt-1 text-[38px] font-bold leading-tight tracking-tight">
                  {eligible.length}
                  <span className="ml-2 text-base font-medium text-[#c6ded5]">
                    ta
                  </span>
                </p>

                <p className="mt-2 text-xs leading-5 text-[#c6ded5]">
                  {eligible.length
                    ? `${completed} ta topshiriq bajarilgan`
                    : "Hozircha topshiriqlar yo‘q"}
                </p>
              </div>

              <div className="relative size-[108px] shrink-0">
                <svg
                  viewBox="0 0 100 100"
                  className="size-full -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="7"
                  />

                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="#e5c486"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={
                      circumference * (1 - progress / 100)
                    }
                    className="motion-safe:transition-all motion-safe:duration-700"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <strong className="text-[23px] tracking-tight text-[#f0d49e]">
                    {eligible.length ? `${progress}%` : "—"}
                  </strong>

                  <span className="text-[11px] text-[#d0e4dc]">
                    Ijro
                  </span>
                </div>
              </div>
            </div>

            <Link
              to="/mini-app/tasks"
              className="mt-4 flex min-h-11 items-center justify-between rounded-[15px] bg-white/10 px-4 text-[13px] font-medium transition-colors hover:bg-white/15 active:bg-white/20"
            >
              Topshiriqlarni ko‘rish
              <ArrowRight size={17} />
            </Link>
          </section>

          <section className="space-y-3">
            <h2 className="text-[17px] font-semibold tracking-tight">
              Ijro holati
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {metrics.map((metric) => {
                const Icon = metric.icon;

                return (
                  <article
                    key={metric.label}
                    className="flex min-w-0 items-center gap-3 rounded-[20px] border border-[#e7ebe6] bg-[#fffefa] p-3.5 shadow-[0_3px_12px_rgba(23,62,59,0.035)]"
                  >
                    <div
                      className={`flex size-11 shrink-0 items-center justify-center rounded-[15px] ${metric.color}`}
                    >
                      <Icon size={21} strokeWidth={1.8} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[23px] font-bold leading-7 tracking-tight">
                        {metric.value}
                      </p>

                      <p className="text-[12px] font-medium text-[#75877f]">
                        {metric.label}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-semibold tracking-tight">
                Faol topshiriqlar
              </h2>

              <Link
                to="/mini-app/tasks"
                className="flex min-h-10 items-center gap-1 text-[13px] font-semibold text-[#176b5f]"
              >
                Barchasi
                <ChevronRight size={15} />
              </Link>
            </div>

            {!active.length && (
              <div className="flex flex-col items-center rounded-[24px] border border-[#e5ebe5] bg-[#fffefa] px-5 py-7 text-center">
                <div className="flex size-16 items-center justify-center rounded-[22px] bg-[#e8f1eb] text-[#438c70]">
                  <Inbox size={30} strokeWidth={1.6} />
                </div>

                <h3 className="mt-4 text-[15px] font-semibold">
                  Faol topshiriqlar yo‘q
                </h3>

                <p className="mt-1.5 max-w-[240px] text-[13px] leading-5 text-[#81918b]">
                  Yangi topshiriqlar biriktirilganda shu yerda ko‘rinadi.
                </p>
              </div>
            )}

            {active.slice(0, 4).map((task) => (
              <Link
                key={task.id}
                to={`/mini-app/tasks/${task.id}`}
                className="block rounded-[22px] border border-[#e4e9e3] bg-[#fffefa] p-4 shadow-sm transition-transform active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#176b5f]">
                    {task.number}
                  </span>

                  <ChevronRight
                    size={18}
                    className="text-[#87978e]"
                  />
                </div>

                <h3 className="mt-2 line-clamp-2 text-[15px] font-semibold leading-6">
                  {task.title}
                </h3>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-lg bg-[#e5eee8] px-2.5 py-1.5 text-xs font-medium text-[#176b5f]">
                    {TASK_STATUS_LABELS[task.status]}
                  </span>

                  <span
                    className={`flex items-center gap-1.5 text-xs ${
                      task.isOverdue
                        ? "text-[#c64c4c]"
                        : "text-[#72847c]"
                    }`}
                  >
                    <CalendarDays size={14} />

                    {new Date(task.dueAt).toLocaleDateString(
                      "uz-UZ",
                      { timeZone: "Asia/Tashkent" },
                    )}
                  </span>
                </div>
              </Link>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
