import { CircleAlert, RefreshCw } from "lucide-react";

interface ApiErrorStateProps {
  message: string;
  onRetry?: () => void;
  loading?: boolean;
}

export function ApiErrorState({
  message,
  onRetry,
  loading = false,
}: ApiErrorStateProps) {
  return (
    <section
      role="alert"
      className="flex min-h-72 flex-col items-center justify-center rounded-[24px] border bg-card p-8 text-center"
    >
      <div className="flex size-16 items-center justify-center rounded-[22px] bg-[#f5e6df] text-[#aa5545]">
        <CircleAlert size={30} strokeWidth={1.7} />
      </div>

      <h2 className="mt-5 text-xl font-semibold">
        Ma'lumotlarni yuklab bo'lmadi
      </h2>

      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {message}
      </p>

      {onRetry && (
        <button
          type="button"
          disabled={loading}
          onClick={onRetry}
          className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-primary px-5 text-sm font-semibold text-[#faf9f4] transition-colors hover:bg-[#12594f] disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Qayta urinish
        </button>
      )}
    </section>
  );
}
