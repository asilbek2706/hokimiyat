import { useState } from "react";
import type { ReactNode } from "react";

import {
  Search,
  SlidersHorizontal,
  ChevronRight,
  MapPin,
  X,
  ChartNoAxesCombined,
} from "lucide-react";

import { OfficeDialog } from "@/shared/components/overlays/office-dialog";

import type {
  MahallaSort,
  MahallaStatus,
} from "./mahallas.utils";

interface MahallaRow {
  id: string;
  name: string;
  total: number;
  completed: number;
  overdue: number;
  completionRate: number;
  status: MahallaStatus;
}

interface Props {
  rows: MahallaRow[];
  total: number;
  search: string;
  month: string;
  monthLabel: string;
  filter: string;
  sort: MahallaSort;
  onSearch: (value: string) => void;
  onMonth: (value: string) => void;
  onFilter: (value: string) => void;
  onSort: (value: MahallaSort) => void;
  onSelect: (id: string) => void;
  onReset: () => void;
  statistics: ReactNode;
  exports: ReactNode;
  defaultMonth: string;
}

const statusOptions = [
  { value: "", label: "Barcha holatlar" },
  { value: "good", label: "Yaxshi" },
  { value: "warning", label: "Nazoratda" },
  { value: "danger", label: "Muammoli" },
  { value: "empty", label: "Faol topshiriqsiz" },
];

const sortOptions = [
  { value: "name", label: "Alifbo tartibida" },
  { value: "ranking", label: "Reyting bo‘yicha" },
  { value: "total", label: "Topshiriqlar soni" },
  { value: "completion", label: "Bajarilish darajasi" },
  { value: "overdue", label: "Kechikkanlar soni" },
];

const appearance: Record<MahallaStatus, string> = {
  good: "bg-[#e2f0e7] text-[#287454]",
  warning: "bg-[#f5ead4] text-[#99712e]",
  danger: "bg-[#f9e7e6] text-[#b44e54]",
  empty: "bg-[#edf0ec] text-[#829188]",
};

export function MobileMahallas({
  rows,
  total,
  search,
  month,
  monthLabel,
  filter,
  sort,
  onSearch,
  onMonth,
  onFilter,
  onSort,
  onSelect,
  onReset,
  statistics,
  exports,
  defaultMonth,
}: Props) {
  const [panel, setPanel] = useState<
    "filters" | "statistics" | null
  >(null);

  const [draftMonth, setDraftMonth] = useState(month);
  const [draftFilter, setDraftFilter] = useState(filter);
  const [draftSort, setDraftSort] = useState(sort);

  const activeCount = [
    Boolean(filter),
    month !== defaultMonth,
    sort !== "name",
  ].filter(Boolean).length;

  function openFilters() {
    setDraftMonth(month);
    setDraftFilter(filter);
    setDraftSort(sort);
    setPanel("filters");
  }

  function applyFilters() {
    onMonth(draftMonth || defaultMonth);
    onFilter(draftFilter);
    onSort(draftSort);
    setPanel(null);
  }

  const field =
    "min-h-12 w-full min-w-0 rounded-2xl border border-[#dce5df] bg-[#f8faf7] px-3 text-base text-[#173e3b] outline-none focus:border-[#176b5f]";

  return (
    <div className="min-w-0 space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-[#173e3b]">
              Mahallalar
            </h1>

            <span className="rounded-full bg-[#e0ede6] px-2.5 py-1 text-xs font-semibold text-[#176b5f]">
              {total}
            </span>
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            {monthLabel}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Statistika"
            onClick={() => setPanel("statistics")}
            className="flex size-11 shrink-0 items-center justify-center rounded-[14px] border border-[#dce5df] bg-card text-[#176b5f] transition active:scale-95"
          >
            <ChartNoAxesCombined size={20} strokeWidth={1.8} />
          </button>

          {exports}
        </div>
      </header>

      <div className="flex min-w-0 items-center gap-2.5">
        <div className="relative min-w-0 flex-1">
          <Search
            size={19}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#819189]"
          />

          <input
            type="text"
            inputMode="search"
            aria-label="Mahalla nomini qidirish"
            placeholder="Mahallani qidirish..."
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            className="h-12 w-full min-w-0 rounded-2xl border border-[#dce5df] bg-card pl-11 pr-10 text-base outline-none transition focus:border-[#176b5f] focus:ring-2 focus:ring-[#176b5f]/10"
          />

          {search && (
            <button
              type="button"
              aria-label="Qidiruvni tozalash"
              onClick={() => onSearch("")}
              className="absolute right-0 top-0 flex h-12 w-11 items-center justify-center text-muted-foreground"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <button
          type="button"
          aria-label={`Filtrlar, ${activeCount} ta faol`}
          onClick={openFilters}
          className="relative flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#173e3b] text-white transition active:scale-95"
        >
          <SlidersHorizontal size={20} />

          {activeCount > 0 && (
            <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-[#e5c486] text-[11px] font-bold text-[#173e3b]">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {(activeCount > 0 || search) && (
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            {rows.length} ta natija
          </p>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-10 items-center gap-1 text-xs font-medium text-primary"
          >
            <X size={14} />
            Tozalash
          </button>
        </div>
      )}

      {rows.length > 0 ? (
        <div className="divide-y divide-[#e8ede7] overflow-hidden rounded-[22px] border border-[#e0e7df] bg-card">
          {rows.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => onSelect(item.id)}
              className="flex min-h-[72px] w-full items-center gap-3 px-3.5 py-3 text-left transition-colors active:bg-[#e9f1eb] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
            >
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-[14px] ${appearance[item.status]}`}
              >
                <MapPin size={19} strokeWidth={1.8} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block break-words text-[14px] font-semibold leading-5 text-[#173e3b]">
                  {item.name}
                </span>

                <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#75857c]">
                  {item.total > 0 ? (
                    <>
                      <span>
                        {item.completed}/{item.total} bajarildi
                      </span>

                      {item.overdue > 0 && (
                        <span className="font-medium text-[#b44e54]">
                          {item.overdue} kechikkan
                        </span>
                      )}
                    </>
                  ) : (
                    "Faol topshiriq yo‘q"
                  )}
                </span>
              </span>

              {item.total > 0 && (
                <span
                  className={`shrink-0 rounded-xl px-2 py-1.5 text-xs font-semibold tabular-nums ${appearance[item.status]}`}
                >
                  {item.completionRate}%
                </span>
              )}

              <ChevronRight
                size={17}
                className="shrink-0 text-[#9aaa9f]"
              />
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed bg-card px-5 py-12 text-center">
          <MapPin
            size={34}
            className="mx-auto text-[#9aae9f]"
          />

          <p className="mt-3 text-sm font-medium">
            Mahalla topilmadi
          </p>

          <button
            type="button"
            onClick={onReset}
            className="mt-3 min-h-11 text-sm font-medium text-primary"
          >
            Filtrlarni tozalash
          </button>
        </div>
      )}

      {panel === "filters" && (
        <OfficeDialog
          title="Filtr va saralash"
          onClose={() => setPanel(null)}
        >
          <div className="space-y-5">
            <label className="block space-y-2">
              <span className="text-sm font-medium">
                Hisobot oyi
              </span>

              <input
                type="month"
                value={draftMonth}
                onChange={(event) =>
                  setDraftMonth(event.target.value)
                }
                className={field}
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">
                Mahalla holati
              </span>

              <select
                value={draftFilter}
                onChange={(event) =>
                  setDraftFilter(event.target.value)
                }
                className={field}
              >
                {statusOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">
                Saralash
              </span>

              <select
                value={draftSort}
                onChange={(event) =>
                  setDraftSort(event.target.value as MahallaSort)
                }
                className={field}
              >
                {sortOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDraftMonth(defaultMonth);
                  setDraftFilter("");
                  setDraftSort("name");
                }}
                className="min-h-12 rounded-2xl border text-sm font-medium text-primary"
              >
                Tozalash
              </button>

              <button
                type="button"
                onClick={applyFilters}
                className="min-h-12 rounded-2xl bg-[#176b5f] text-sm font-semibold text-white"
              >
                Qo‘llash
              </button>
            </div>
          </div>
        </OfficeDialog>
      )}

      

      {panel === "statistics" && (
        <OfficeDialog
          title="Mahallalar statistikasi"
          description={monthLabel}
          onClose={() => setPanel(null)}
        >
          {statistics}

          <button
            type="button"
            onClick={() => setPanel(null)}
            className="mt-4 min-h-12 w-full rounded-2xl bg-[#176b5f] text-sm font-semibold text-white"
          >
            Ro‘yxatni ko‘rish
          </button>
        </OfficeDialog>
      )}

      
    </div>
  );
}
