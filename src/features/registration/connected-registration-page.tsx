import { ResponsiveFilterTabs } from "@/shared/components/navigation/responsive-filter-tabs";
import { OfficeSelect } from "@/shared/components/forms/office-select";
import { useEffect, useState } from "react";

import {
  Send,
  Search,
  RefreshCw,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  XCircle,
  Inbox,
} from "lucide-react";

import {
  useRegistrationController,
  type RegistrationStatus,
} from "@/controllers/registration/use-registration-controller";

import { RegistrationReviewDialog } from "./components/registration-review-dialog";

import { ApiPagination } from "@/shared/components/navigation/api-pagination";
import { RegistryEmpty } from "@/shared/components/feedback/registry-empty";
import { PageSkeleton } from "@/shared/components/feedback/page-skeleton";
import { ApiErrorState } from "@/shared/components/feedback/api-error-state";

import { cn } from "@/shared/lib/utils";

const statuses = {
  PENDING: {
    label: "Kutilmoqda",
    icon: Clock3,
    className: "bg-[#f5ecd7] text-[#89682a]",
  },

  APPROVED: {
    label: "Tasdiqlangan",
    icon: CheckCircle2,
    className: "bg-[#e2f1e7] text-[#176b5f]",
  },

  REJECTED: {
    label: "Rad etilgan",
    icon: XCircle,
    className: "bg-[#f8e7e4] text-[#a34f47]",
  },
};

const tabs = [
  { value: "ALL", label: "Barchasi" },
  { value: "PENDING", label: "Kutilmoqda" },
  { value: "APPROVED", label: "Tasdiqlangan" },
  { value: "REJECTED", label: "Rad etilgan" },
] as const;

export function ConnectedRegistrationPage() {
  const [input, setInput] = useState("");
  const [selected, setSelected] = useState("");
  const [message, setMessage] = useState("");

  const [filters, setFilters] = useState<{
    page: number;
    search: string;
    status?: RegistrationStatus;
    ordering?: string;
    pageSize?: number;
  }>({
    page: 1,
    search: "",
    ordering: "-created_at",
    pageSize: 12,
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((current) =>
        current.search === input.trim()
          ? current
          : {
              ...current,
              search: input.trim(),
              page: 1,
            },
      );
    }, 350);

    return () => window.clearTimeout(timer);
  }, [input]);

  useEffect(() => {
    if (!message) return;

    const timer = window.setTimeout(
      () => setMessage(""),
      4000,
    );

    return () => window.clearTimeout(timer);
  }, [message]);

  const query = useRegistrationController(filters);

  return (
    <section className="space-y-3 lg:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex size-11 lg:size-14 shrink-0 items-center justify-center rounded-[19px] bg-[#e2eee8] text-[#176b5f]">
            <Send size={26} strokeWidth={1.7} />
          </div>

          <div>
            <h1 className="text-xl lg:text-2xl font-semibold tracking-tight text-[#173e3b]">
              Telegram arizalari
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Telegram hisoblarini xodimlar bilan bog'lash
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
          className="inline-flex min-h-12 items-center gap-2 rounded-2xl border bg-card px-5 text-sm font-medium text-[#176b5f] transition hover:bg-[#e3eee9] disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={cn(query.isFetching && "animate-spin")}
          />
          Yangilash
        </button>
      </div>

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-[#c6dfd0] bg-[#e3f1e8] p-4 text-sm font-medium text-[#176b5f]"
        >
          <CheckCircle2 size={19} />
          {message}
        </div>
      )}

      <div className="overflow-hidden rounded-[18px] lg:rounded-[24px] border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-3 lg:gap-4 lg:p-5">
                    <div className="w-full min-w-0 lg:hidden">
            <ResponsiveFilterTabs
              options={tabs}
              value={filters.status ?? "ALL"}
              onChange={(value) =>
                setFilters((current) => ({
                  ...current,
                  page: 1,
                  status: value === "ALL" ? undefined : value,
                }))
              }
            />
          </div>
<div className="hidden max-w-full gap-1 overflow-x-auto rounded-2xl bg-[#edf0eb] p-1.5 lg:flex">
            {tabs.map((tab) => {
              const active =
                (filters.status || "ALL") === tab.value;

              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setFilters((current) => ({
                      ...current,
                      page: 1,
                      status:
                        tab.value === "ALL"
                          ? undefined
                          : tab.value,
                    }))
                  }
                  className={cn(
                    "min-h-10 shrink-0 rounded-xl px-4 text-sm font-medium transition-all duration-200",
                    active
                      ? "bg-[#173e3b] text-[#faf9f4] shadow-sm"
                      : "text-[#60746b] hover:bg-[#e0e8e1]",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className="text-sm text-muted-foreground">
            Jami{" "}
            <strong className="text-[#173e3b]">
              {query.data?.count ?? "—"}
            </strong>{" "}
            ta ariza
          </span>
        </div>

        <div className="grid grid-cols-2 items-center gap-2 border-b p-3 lg:flex lg:flex-wrap lg:gap-3 lg:p-5">
          <label className="col-span-2 flex min-w-0 flex-1 min-h-11 lg:min-w-[220px] lg:min-h-12 items-center gap-3 rounded-2xl border bg-[#f7f8f4] px-4 transition focus-within:border-[#176b5f] focus-within:ring-4 focus-within:ring-[#176b5f]/10">
            <Search
              size={19}
              className="shrink-0 text-muted-foreground"
            />

            <input
              type="search"
              aria-label="Arizalarni qidirish"
              placeholder="F.I.Sh., telefon raqami yoki Telegram ID..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </label>

          <OfficeSelect
            aria-label="Arizalarni saralash"
            value={filters.ordering ?? "-created_at"}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                ordering: event.target.value,
                page: 1,
              }))
            }
            className="min-h-11 w-full min-w-0 lg:min-h-12 lg:w-auto lg:min-w-[160px]"
          >
            <option value="-created_at">Eng yangilari</option>
            <option value="created_at">Eng eskilari</option>
            <option value="full_name">Ism bo'yicha</option>
          </OfficeSelect>

          <OfficeSelect
            aria-label="Sahifadagi arizalar soni"
            value={String(filters.pageSize ?? 12)}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                pageSize: Number(event.target.value),
                page: 1,
              }))
            }
            className="min-h-11 w-full min-w-0 lg:min-h-12 lg:w-auto"
          >
            <option value="12">12 ta</option>
            <option value="25">25 ta</option>
            <option value="50">50 ta</option>
          </OfficeSelect>
        </div>

        {query.isPending ? (
          <PageSkeleton />
        ) : query.isError ? (
          <ApiErrorState
            message="Telegram arizalarini olishda xatolik."
            onRetry={() => void query.refetch()}
          />
        ) : query.data.results.length === 0 ? (
          <RegistryEmpty
            icon={Inbox}
            title="Arizalar topilmadi"
            description={
              filters.search || filters.status
                ? "Tanlangan filtrlarga mos arizalar mavjud emas."
                : "Telegram bot orqali yuborilgan yangi arizalar shu yerda ko'rinadi."
            }
          />
        ) : (
          <>
            <div className="hidden grid-cols-[1.3fr_1fr_1fr_150px_44px] gap-4 bg-[#f2f4ef] px-6 py-4 text-xs font-semibold text-muted-foreground lg:grid">
              <span>Arizachi</span>
              <span>Telegram ID</span>
              <span>Yuborilgan vaqt</span>
              <span>Holati</span>
              <span />
            </div>

            <div className="divide-y">
              {query.data.results.map((item) => {
                const status = statuses[item.status];
                const Icon = status.icon;

                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setSelected(item.id)}
                    className="group grid w-full items-center gap-2 px-3 py-3 text-left lg:gap-4 lg:px-5 lg:py-5 transition hover:bg-[#eef5ef] lg:grid-cols-[1.3fr_1fr_1fr_150px_44px] lg:px-6"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-10 lg:size-12 shrink-0 items-center justify-center rounded-2xl bg-[#e5eee8] font-semibold text-[#176b5f]">
                        {item.full_name.charAt(0).toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-[#173e3b]">
                          {item.full_name}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.phone}
                        </p>
                      </div>
                    </div>

                    <span className="break-all font-mono text-xs text-[#65776e]">
                      {item.telegram_id}
                    </span>

                    <span className="text-sm text-muted-foreground">
                      {new Date(item.created_at).toLocaleString(
                        "uz-UZ",
                        {
                          timeZone: "Asia/Tashkent",
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )}
                    </span>

                    <span
                      className={cn(
                        "inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold",
                        status.className,
                      )}
                    >
                      <Icon size={15} />
                      {status.label}
                    </span>

                    <span className="flex size-11 items-center justify-center rounded-2xl border text-[#176b5f] transition group-hover:bg-[#176b5f] group-hover:text-[#faf9f4]">
                      <ArrowUpRight size={19} />
                    </span>
                  </button>
                );
              })}
            </div>

            <ApiPagination
              page={filters.page}
              pageSize={filters.pageSize ?? 12}
              count={query.data.count}
              next={query.data.next}
              previous={query.data.previous}
              loading={query.isFetching}
              onChange={(page) =>
                setFilters((current) => ({
                  ...current,
                  page,
                }))
              }
            />
          </>
        )}
      </div>

      {selected && (
        <RegistrationReviewDialog
          id={selected}
          onClose={() => setSelected("")}
          onSuccess={(text) => {
            setMessage(text);
            setSelected("");
            setFilters((current) => ({
              ...current,
              page: 1,
            }));
          }}
        />
      )}
    </section>
  );
}
