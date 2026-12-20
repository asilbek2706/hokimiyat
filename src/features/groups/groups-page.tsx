import { useState, useEffect } from "react";
import { Send, RefreshCw } from "lucide-react";
import { useGroups } from "@/controllers/groups/use-groups-controller";
import {
  useDirectionsOptions,
  useMahallasOptions,
} from "@/controllers/administration/use-directory-options";
import { PageHeader } from "@/shared/components/layout/page-header";
import { SearchInput } from "@/shared/components/filters/search-input";
import { OfficeSelect } from "@/shared/components/forms/office-select";
import { OfficeBadge } from "@/shared/components/data-display/office-badge";
import { EmptyState } from "@/shared/components/feedback/empty-state";
import { Pagination } from "@/shared/components/navigation/pagination";
import { PageSkeleton } from "@/shared/components/feedback/page-skeleton";
import { ExportButtons } from "@/shared/components/files/export-buttons";

const labels = {
  ACTIVE: "Faol",
  PENDING: "Kutilmoqda",
  DISABLED: "Nofaol",
};

export function GroupsPage() {
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [status, setStatus] = useState("");
  const [direction, setDirection] = useState("");
  const [mahalla, setMahalla] = useState("");
  const [ordering, setOrdering] = useState("name");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTerm(search.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search]);

  const directions = useDirectionsOptions();
  const mahallas = useMahallasOptions();

  const query = useGroups({
    page,
    page_size: 15,
    search: term || undefined,
    status: (status || undefined) as
      | "ACTIVE"
      | "PENDING"
      | "DISABLED"
      | undefined,
    direction: direction || undefined,
    mahalla: mahalla || undefined,
    ordering,
  });

  const rows = query.data?.results ?? [];
  const selectClass = "min-h-11 rounded-xl border bg-card px-3";

  return (
    <section className="space-y-5">
      <PageHeader
        title="Guruhlar monitoringi"
        description="Telegram ishchi guruhlari va ularning biriktirilish holati."
        actions={
          <ExportButtons
            filename="Telegram-guruhlari"
            report={{
              title: "Telegram guruhlari - joriy sahifa",
              columns: ["Guruh", "Yo'nalish", "Mahalla", "Holat"],
              rows: rows.map((item) => [
                item.name,
                item.direction_name || "-",
                item.mahalla_name || "-",
                item.status ? labels[item.status] : "-",
              ]),
            }}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-3 rounded-[20px] border bg-card p-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Guruh nomini qidirish..."
          className="w-full sm:flex-1"
        />

        <OfficeSelect
          aria-label="Holat"
          value={status}
          className={selectClass}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Barcha holatlar</option>
          {Object.entries(labels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </OfficeSelect>

        <OfficeSelect
          aria-label="Yo'nalish"
          value={direction}
          className={selectClass}
          onChange={(e) => {
            setDirection(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Barcha yo'nalishlar</option>
          {directions.data?.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </OfficeSelect>

        <OfficeSelect
          aria-label="Mahalla"
          value={mahalla}
          className={selectClass}
          onChange={(e) => {
            setMahalla(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Barcha mahallalar</option>
          {mahallas.data?.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </OfficeSelect>

        <OfficeSelect
          aria-label="Saralash"
          value={ordering}
          className={selectClass}
          onChange={(e) => {
            setOrdering(e.target.value);
            setPage(1);
          }}
        >
          <option value="name">Nomi bo'yicha</option>
          <option value="-created_at">Eng yangi</option>
          <option value="created_at">Eng eski</option>
          <option value="status">Holati bo'yicha</option>
        </OfficeSelect>

        <button
          type="button"
          aria-label="Yangilash"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
          className="flex size-11 items-center justify-center rounded-xl border"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {query.isLoading ? (
        <PageSkeleton />
      ) : query.isError ? (
        <div role="alert" className="rounded-xl border p-5 text-destructive">
          Guruhlarni olishda xatolik yuz berdi.
          <button
            className="ml-3 underline"
            onClick={() => void query.refetch()}
          >
            Qayta urinish
          </button>
        </div>
      ) : !rows.length ? (
        <EmptyState icon={Send} title="Guruhlar topilmadi" />
      ) : (
        <div className="overflow-hidden rounded-[20px] border bg-card">
          <div className="divide-y">
            {rows.map((item) => (
              <article
                key={item.id}
                className="grid items-center gap-5 p-5 hover:bg-accent/25 md:grid-cols-3"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-[#e2edf7] text-[#397ba9]">
                    <Send size={23} />
                  </span>
                  <p className="truncate font-semibold">{item.name}</p>
                </div>

                <div>
                  <p className="text-sm font-medium">
                    {item.direction_name || "Biriktirilmagan"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.mahalla_name || "Mahalla biriktirilmagan"}
                  </p>
                </div>

                <div>
                  <OfficeBadge
                    dot
                    variant={
                      item.status === "ACTIVE"
                        ? "success"
                        : item.status === "PENDING"
                          ? "warning"
                          : "neutral"
                    }
                  >
                    {item.status ? labels[item.status] : "Noma'lum"}
                  </OfficeBadge>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            page={page}
            pageSize={15}
            total={query.data?.count ?? 0}
            onChange={setPage}
          />
        </div>
      )}
    </section>
  );
}
