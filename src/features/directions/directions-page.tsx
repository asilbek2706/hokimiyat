import { useEffect, useState } from "react";

import {
  Building2,
  Search,
  RefreshCw,
  X,
  ChevronRight,
  ChevronLeft,
  UserRound,
  Hash,
  LoaderCircle,
} from "lucide-react";

import { useDirectoryController } from "@/controllers/administration/use-directory-controller";
import { useDirectionDetail } from "@/controllers/directions/use-direction-detail";

import { OfficeDialog } from "@/shared/components/overlays/office-dialog";

export function DirectionsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search]);

  const query = useDirectoryController("directions", {
    page,
    search: debouncedSearch,
  });

  const detail = useDirectionDetail(selectedId);

  const rows = query.data?.rows ?? [];
  const total = query.data?.count ?? 0;

  return (
    <div className="min-w-0 space-y-4 lg:space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h1 className="text-[22px] font-semibold tracking-tight text-[#173e3b] lg:text-2xl">
              Yo‘nalishlar
            </h1>

            {query.data && (
              <span className="rounded-full bg-[#e1eee7] px-2.5 py-1 text-xs font-semibold tabular-nums text-[#176b5f]">
                {total}
              </span>
            )}
          </div>

          <p className="mt-1 hidden text-sm text-muted-foreground lg:block">
            Tashkiliy yo‘nalishlar va mas’ul rahbarlar
          </p>
        </div>

        <button
          type="button"
          aria-label="Yangilash"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-[15px] border border-[#dfe6df] bg-card px-3 text-sm font-medium text-primary transition active:scale-95 disabled:opacity-50 lg:px-4"
        >
          <RefreshCw
            size={18}
            className={query.isFetching ? "animate-spin" : ""}
          />

          <span className="hidden lg:inline">
            Yangilash
          </span>
        </button>
      </header>

      <section className="min-w-0 lg:rounded-[22px] lg:border lg:bg-card lg:p-5">
        <div className="relative mb-4 w-full lg:mb-5 lg:max-w-md">
          <Search
            size={19}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#87968d]"
          />

          <input
            type="text"
            inputMode="search"
            aria-label="Yo‘nalish qidirish"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Yo‘nalishni qidirish..."
            className="h-12 w-full min-w-0 rounded-[16px] border border-[#dce5df] bg-card pl-11 pr-11 text-base outline-none transition placeholder:text-[#94a097] focus:border-[#176b5f] focus:ring-2 focus:ring-[#176b5f]/10 lg:text-sm"
          />

          {search && (
            <button
              type="button"
              aria-label="Qidiruvni tozalash"
              onClick={() => setSearch("")}
              className="absolute right-0 top-0 flex h-12 w-11 items-center justify-center text-muted-foreground"
            >
              <X size={17} />
            </button>
          )}
        </div>

        {query.isLoading ? (
          <div role="status" className="space-y-2">
            <span className="sr-only">
              Yuklanmoqda...
            </span>

            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="flex animate-pulse items-center gap-3 rounded-[18px] border bg-card p-3.5"
              >
                <div className="size-10 shrink-0 rounded-xl bg-muted" />

                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-2/3 rounded-full bg-muted" />
                  <div className="h-3 w-1/3 rounded-full bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : query.isError ? (
          <div
            role="alert"
            className="rounded-2xl border border-[#ecd8d5] bg-[#fbf2f0] p-6 text-center"
          >
            <p className="text-sm text-[#a34c45]">
              Yo‘nalishlarni yuklab bo‘lmadi.
            </p>

            <button
              type="button"
              onClick={() => void query.refetch()}
              className="mt-3 min-h-11 text-sm font-semibold text-primary"
            >
              Qayta urinish
            </button>
          </div>
        ) : !rows.length ? (
          <div className="rounded-[22px] border border-dashed bg-card px-5 py-12 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#e7efe9] text-[#176b5f]">
              <Building2 size={26} strokeWidth={1.7} />
            </div>

            <p className="mt-4 text-sm font-semibold">
              Yo‘nalishlar topilmadi
            </p>

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-2 min-h-11 text-sm font-medium text-primary"
              >
                Qidiruvni tozalash
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile */}
            <div className="divide-y divide-[#e6ebe5] overflow-hidden rounded-[22px] border border-[#dfe6df] bg-card lg:hidden">
              {rows.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => setSelectedId(row.id)}
                  className="flex min-h-[74px] w-full min-w-0 items-center gap-3 px-3.5 py-3 text-left transition-colors active:bg-[#e7f0ea] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-[#e3efe9] text-[#176b5f]">
                    <Building2 size={20} strokeWidth={1.8} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-[14px] font-semibold leading-5 text-[#173e3b]">
                      {row.title}
                    </span>

                    <span className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-[#75857c]">
                      <UserRound
                        size={13}
                        strokeWidth={1.8}
                        className="shrink-0"
                      />

                      <span className="truncate">
                        {row.association || "Biriktirilmagan"}
                      </span>
                    </span>
                  </span>

                  <ChevronRight
                    size={18}
                    strokeWidth={1.8}
                    className="shrink-0 text-[#93a69b]"
                  />
                </button>
              ))}
            </div>

            {/* Desktop */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-muted-foreground">
                  <tr>
                    <th className="p-3">Yo‘nalish</th>
                    <th className="p-3">Kod</th>
                    <th className="p-3">Mas’ul rahbar</th>
                    <th className="p-3">Holati</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b last:border-0 hover:bg-muted/40"
                    >
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => setSelectedId(row.id)}
                          className="flex items-center gap-3 text-left font-medium hover:text-primary"
                        >
                          <Building2 size={18} />
                          {row.title}
                        </button>
                      </td>

                      <td className="p-3">{row.subtitle}</td>
                      <td className="p-3">{row.association}</td>
                      <td className="p-3">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {(query.data?.hasPrevious || query.data?.hasNext) && (
          <footer className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              aria-label="Oldingi sahifa"
              disabled={!query.data?.hasPrevious || query.isFetching}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="flex size-11 items-center justify-center rounded-[14px] border bg-card text-primary transition active:scale-95 disabled:opacity-30"
            >
              <ChevronLeft size={19} />
            </button>

            <span className="text-sm font-medium text-muted-foreground">
              {page}-sahifa
            </span>

            <button
              type="button"
              aria-label="Keyingi sahifa"
              disabled={!query.data?.hasNext || query.isFetching}
              onClick={() => setPage((value) => value + 1)}
              className="flex size-11 items-center justify-center rounded-[14px] border bg-card text-primary transition active:scale-95 disabled:opacity-30"
            >
              <ChevronRight size={19} />
            </button>
          </footer>
        )}
      </section>

      {selectedId && (
        <OfficeDialog
          title="Yo‘nalish tafsilotlari"
          onClose={() => setSelectedId(undefined)}
        >
          {detail.isLoading ? (
            <div className="flex justify-center py-12">
              <LoaderCircle
                size={26}
                className="animate-spin text-primary"
              />
            </div>
          ) : detail.isError ? (
            <div className="py-6 text-center">
              <p role="alert" className="text-sm text-destructive">
                Ma’lumotni yuklab bo‘lmadi.
              </p>

              <button
                type="button"
                onClick={() => void detail.refetch()}
                className="mt-3 min-h-11 text-sm font-semibold text-primary"
              >
                Qayta urinish
              </button>
            </div>
          ) : detail.data ? (
            <div className="space-y-4">
              <div className="rounded-[22px] bg-[#173e3b] p-5">
                <div className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-white/10 text-[#e5c486]">
                  <Building2 size={23} strokeWidth={1.7} />
                </div>

                <h3 className="break-words text-lg font-semibold leading-6 text-[#faf9f4]">
                  {detail.data.name}
                </h3>

                <p className="mt-2 text-xs text-[#c3d5cc]">
                  {rows.find((row) => row.id === selectedId)?.status}
                </p>
              </div>

              <div className="divide-y rounded-[20px] border bg-card">
                <div className="flex items-center gap-3 p-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#f5ead4] text-[#99712e]">
                    <Hash size={19} />
                  </span>

                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      Yo‘nalish kodi
                    </p>

                    <p className="mt-1 break-words text-sm font-semibold">
                      {detail.data.code || "—"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#e1eee7] text-[#176b5f]">
                    <UserRound size={19} />
                  </span>

                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      Mas’ul rahbar
                    </p>

                    <p className="mt-1 break-words text-sm font-semibold">
                      {detail.data.deputy_name || "Biriktirilmagan"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </OfficeDialog>
      )}
    </div>
  );
}
