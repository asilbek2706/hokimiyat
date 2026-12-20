import { useEffect, useState } from "react";
import { Building2, Search, RefreshCw, X } from "lucide-react";
import { useDirectoryController } from "@/controllers/administration/use-directory-controller";
import { useDirectionDetail } from "@/controllers/directions/use-direction-detail";

export function DirectionsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search]);

  const query = useDirectoryController("directions", {
    page,
    search: debouncedSearch,
  });

  const detail = useDirectionDetail(selectedId);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold">Yo'nalishlar</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tashkiliy yo'nalishlar va mas'ul rahbarlar
        </p>
      </header>

      <section className="rounded-2xl border bg-card p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Yo'nalish qidirish..."
              className="h-10 w-full rounded-xl border bg-background pl-9 pr-4 outline-none focus:ring-2 focus:ring-primary/20 sm:w-72"
            />
          </div>

          <button
            type="button"
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
            className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Yangilash
          </button>
        </div>

        {query.isLoading ? (
          <p className="py-12 text-center text-muted-foreground">
            Yuklanmoqda...
          </p>
        ) : query.isError ? (
          <p className="py-12 text-center text-red-600">
            Yo'nalishlarni yuklashda xatolik yuz berdi.
          </p>
        ) : !query.data?.rows.length ? (
          <p className="py-12 text-center text-muted-foreground">
            Yo'nalishlar topilmadi.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-muted-foreground">
                <tr>
                  <th className="p-3">Yo'nalish</th>
                  <th className="p-3">Kod</th>
                  <th className="p-3">Mas'ul rahbar</th>
                  <th className="p-3">Holati</th>
                </tr>
              </thead>
              <tbody>
                {query.data.rows.map((row) => (
                  <tr key={row.id} className="border-b last:border-0 hover:bg-muted/40">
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
        )}

        <footer className="mt-5 flex items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">
            Jami: {query.data?.count ?? 0}
          </span>

          <div className="flex items-center gap-3 text-sm">
            <button
              disabled={!query.data?.hasPrevious || query.isFetching}
              onClick={() => setPage((value) => value - 1)}
              className="rounded-lg border px-3 py-2 disabled:opacity-40"
            >
              Oldingi
            </button>
            {page}
            <button
              disabled={!query.data?.hasNext || query.isFetching}
              onClick={() => setPage((value) => value + 1)}
              className="rounded-lg border px-3 py-2 disabled:opacity-40"
            >
              Keyingi
            </button>
          </div>
        </footer>
      </section>

      {selectedId && (
        <section className="rounded-2xl border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Yo'nalish tafsilotlari</h2>
            <button
              aria-label="Yopish"
              onClick={() => setSelectedId(undefined)}
            >
              <X size={20} />
            </button>
          </div>

          {detail.isLoading ? (
            <p>Yuklanmoqda...</p>
          ) : detail.isError ? (
            <p className="text-red-600">Ma'lumotni yuklab bo'lmadi.</p>
          ) : detail.data ? (
            <dl className="grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-sm text-muted-foreground">Nomi</dt>
                <dd className="font-medium">{detail.data.name}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Kod</dt>
                <dd className="font-medium">{detail.data.code}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Mas'ul rahbar</dt>
                <dd className="font-medium">
                  {detail.data.deputy_name || "Biriktirilmagan"}
                </dd>
              </div>
            </dl>
          ) : null}
        </section>
      )}
    </div>
  );
}
