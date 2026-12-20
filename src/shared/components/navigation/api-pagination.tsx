import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  page: number;
  count: number;
  pageSize: number;
  next?: string | null;
  previous?: string | null;
  loading?: boolean;
  onChange: (page: number) => void;
}

export function ApiPagination({
  page,
  count,
  pageSize,
  next,
  previous,
  loading = false,
  onChange,
}: Props) {
  const total = Math.max(1, Math.ceil(count / pageSize));

  const start = count ? (page - 1) * pageSize + 1 : 0;
  const end = Math.min(page * pageSize, count);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4">
      <p className="text-sm text-muted-foreground">
        {start}–{end} / {count} ta
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Oldingi sahifa"
          disabled={!previous || loading}
          onClick={() => onChange(page - 1)}
          className="flex size-11 items-center justify-center rounded-2xl border transition hover:bg-[#e3eee9] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronLeft size={18} />
        </button>

        <span className="rounded-xl bg-[#e7eee8] px-4 py-2 text-sm font-semibold text-[#176b5f]">
          {page} / {total}
        </span>

        <button
          type="button"
          aria-label="Keyingi sahifa"
          disabled={!next || loading}
          onClick={() => onChange(page + 1)}
          className="flex size-11 items-center justify-center rounded-2xl border transition hover:bg-[#e3eee9] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
