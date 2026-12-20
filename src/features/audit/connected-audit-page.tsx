import { useEffect, useState } from "react";

import {
  History,
  Search,
  RefreshCw,
  RotateCcw,
  ChevronRight,
  ShieldCheck,
  Clock3,
} from "lucide-react";

import {
  useAuditController,
  type AuditFilters,
} from "@/controllers/audit/use-audit-controller";

import { OfficeInput } from "@/shared/components/forms/office-input";
import { OfficeSelect } from "@/shared/components/forms/office-select";
import { ApiPagination } from "@/shared/components/navigation/api-pagination";
import { RegistryEmpty } from "@/shared/components/feedback/registry-empty";
import { PageSkeleton } from "@/shared/components/feedback/page-skeleton";
import { ApiErrorState } from "@/shared/components/feedback/api-error-state";

import { AuditDetailDialog } from "./components/audit-detail-dialog";
import { auditCategories, formatAuditDate } from "./audit.constants";

import { cn } from "@/shared/lib/utils";



export function ConnectedAuditPage() {
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [channel, setChannel] = useState("");
  const [ordering, setOrdering] = useState("-occurred_at");
  const [category, setCategory] =
    useState<AuditFilters["category"]>();

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(input.trim());
    }, 350);

    return () => window.clearTimeout(timer);
  }, [input]);

  const invalidDates = Boolean(from && to && from > to);

  const query = useAuditController(
    {
      page,
      page_size: pageSize,
      channel: channel || undefined,
      ordering,
      search: search || undefined,
      category,
      occurred_from: from
        ? `${from}T00:00:00+05:00`
        : undefined,
      occurred_to: to
        ? `${to}T23:59:59.999999+05:00`
        : undefined,
    },
    !invalidDates,
  );

  function reset() {
    setInput("");
    setSearch("");
    setCategory(undefined);
    setChannel("");
    setOrdering("-occurred_at");
    setPageSize(15);
    setFrom("");
    setTo("");
    setPage(1);
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#74847b]">
            <ShieldCheck size={15} />
            Tizim xavfsizligi
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-[#173e3b]">
            Harakatlar jurnali
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Foydalanuvchilar va tizimda bajarilgan amallar tarixi
          </p>
        </div>

        <button
          type="button"
          disabled={query.isFetching || invalidDates}
          onClick={() => void query.refetch()}
          className="inline-flex min-h-12 items-center gap-2 rounded-2xl border bg-card px-5 text-sm font-medium text-[#176b5f] transition hover:bg-[#e3eee9] disabled:opacity-40"
        >
          <RefreshCw
            size={17}
            className={cn(query.isFetching && "animate-spin")}
          />
          Yangilash
        </button>
      </header>

      <div className="grid items-start gap-5 xl:grid-cols-[290px_minmax(0,1fr)]">
        <aside className="space-y-5 rounded-[24px] border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[#173e3b]">
              Filtrlar
            </h2>

            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#176b5f] hover:underline"
            >
              <RotateCcw size={14} />
              Tozalash
            </button>
          </div>

          <label className="block text-sm font-medium">
            Kategoriya

            <OfficeSelect
              className="mt-2 min-h-12 w-full rounded-2xl border bg-card px-3 text-sm"
              value={category ?? ""}
              onChange={(event) => {
                setCategory(
                  (event.target.value || undefined) as AuditFilters["category"],
                );
                setPage(1);
              }}
            >
              <option value="">Barcha kategoriyalar</option>

              {Object.entries(auditCategories).map(
                ([key, item]) => (
                  <option key={key} value={key}>
                    {item.label}
                  </option>
                ),
              )}
            </OfficeSelect>
          </label>

          <OfficeInput
            label="Davr boshlanishi"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(event) => {
              setFrom(event.target.value);
              setPage(1);
            }}
          />

          <OfficeInput
            label="Davr tugashi"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => {
              setTo(event.target.value);
              setPage(1);
            }}
          />

          <label className="block text-sm font-medium">
            Kanal
            <OfficeSelect
              className="mt-2 min-h-12 w-full rounded-2xl border bg-card px-3"
              value={channel}
              onChange={(event) => {
                setChannel(event.target.value);
                setPage(1);
              }}
            >
              <option value="">Barcha kanallar</option>
              <option value="WEB">Web</option>
              <option value="TELEGRAM">Telegram</option>
              <option value="TABLET">Planshet</option>
            </OfficeSelect>
          </label>

          <label className="block text-sm font-medium">
            Saralash
            <OfficeSelect
              className="mt-2 min-h-12 w-full rounded-2xl border bg-card px-3"
              value={ordering}
              onChange={(event) => {
                setOrdering(event.target.value);
                setPage(1);
              }}
            >
              <option value="-occurred_at">Eng yangi</option>
              <option value="occurred_at">Eng eski</option>
            </OfficeSelect>
          </label>

          <label className="block text-sm font-medium">
            Sahifadagi qaydlar
            <OfficeSelect
              className="mt-2 min-h-12 w-full rounded-2xl border bg-card px-3"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
            >
              <option value="15">15 ta</option>
              <option value="25">25 ta</option>
              <option value="50">50 ta</option>
            </OfficeSelect>
          </label>

          {invalidDates && (
            <p className="text-xs text-red-700">
              Tugash sanasi boshlanishdan oldin bo'lmasligi kerak.
            </p>
          )}

          <div className="flex items-start gap-3 rounded-[18px] bg-[#edf2ed] p-4 text-[#547168]">
            <ShieldCheck size={20} className="shrink-0" />

            <p className="text-xs leading-5">
              Jurnaldagi ma'lumotlarni tahrirlash va o'chirish
              imkoniyati mavjud emas.
            </p>
          </div>
        </aside>

        <div className="min-w-0 overflow-hidden rounded-[24px] border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
            <div className="flex items-center gap-3">
              <History size={21} className="text-[#176b5f]" />

              <h2 className="font-semibold">
                Faoliyat tarixi
              </h2>
            </div>

            <span className="rounded-full bg-[#f3ead6] px-3 py-1.5 text-xs font-semibold text-[#89682a]">
              {query.data?.count ?? "—"} ta qayd
            </span>
          </div>

          <div className="border-b p-5">
            <label className="flex min-h-12 items-center gap-3 rounded-2xl border bg-[#f7f8f4] px-4 transition focus-within:border-[#176b5f] focus-within:ring-4 focus-within:ring-[#176b5f]/10">
              <Search size={18} className="text-muted-foreground" />

              <input
                type="search"
                aria-label="Jurnal bo'yicha qidirish"
                placeholder="Xodim, harakat yoki topshiriq raqami..."
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  setPage(1);
                }}
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
            </label>
          </div>

          {invalidDates ? (
            <RegistryEmpty
              icon={Clock3}
              title="Sana oralig'ini tekshiring"
              description="To'g'ri sana oralig'ini tanlang."
            />
          ) : query.isPending ? (
            <PageSkeleton />
          ) : query.isError ? (
            <ApiErrorState
              message="Harakatlar jurnalini yuklab bo'lmadi."
              onRetry={() => void query.refetch()}
            />
          ) : !query.data.results.length ? (
            <RegistryEmpty
              icon={History}
              title="Qaydlar topilmadi"
              description="Tanlangan filtrlar bo'yicha harakatlar mavjud emas."
            />
          ) : (
            <>
              <div className="px-3 py-3 sm:px-5">
                {query.data.results.map((item, index) => {
                  const style = auditCategories[item.category];
                  const Icon = style?.icon ?? History;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelected(item.id)}
                      className="group relative flex w-full items-start gap-4 rounded-[18px] p-3 text-left transition hover:bg-[#f0f4ef] sm:p-4"
                    >
                      {index < query.data.results.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="absolute left-[35px] top-14 h-[calc(100%-28px)] w-px bg-[#d8e1d9] sm:left-[39px]"
                        />
                      )}

                      <div
                        className={cn(
                          "relative z-10 flex size-12 shrink-0 items-center justify-center rounded-2xl",
                          style?.color,
                        )}
                      >
                        <Icon size={21} strokeWidth={1.8} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <p className="break-words text-sm font-semibold text-[#173e3b]">
                            {item.action}
                          </p>

                          <span className="text-xs text-muted-foreground">
                            {formatAuditDate(item.occurred_at)}
                          </span>
                        </div>

                        <p className="mt-1.5 text-sm text-[#536960]">
                          {item.actor_name || "Tizim"}
                        </p>

                        {item.description && (
                          <p className="mt-2 line-clamp-2 break-words text-xs leading-5 text-muted-foreground">
                            {item.description}
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "rounded-lg px-2.5 py-1 text-[11px] font-medium",
                              style?.color,
                            )}
                          >
                            {style?.label ?? item.category}
                          </span>

                          {item.channel && (
                            <span className="rounded-lg bg-[#eef1ed] px-2.5 py-1 text-[11px] font-medium text-[#68756e]">
                              {item.channel}
                            </span>
                          )}

                          {item.task_number && (
                            <span className="text-xs font-semibold text-[#176b5f]">
                              {item.task_number}
                            </span>
                          )}
                        </div>
                      </div>

                      <ChevronRight
                        size={18}
                        className="mt-3 shrink-0 text-[#a4afa8] transition group-hover:translate-x-1 group-hover:text-[#176b5f]"
                      />
                    </button>
                  );
                })}
              </div>

              <ApiPagination
                page={page}
                pageSize={pageSize}
                count={query.data.count}
                next={query.data.next}
                previous={query.data.previous}
                loading={query.isFetching}
                onChange={setPage}
              />
            </>
          )}
        </div>
      </div>

      {selected && (
        <AuditDetailDialog
          id={selected}
          onClose={() => setSelected("")}
        />
      )}
    </section>
  );
}


