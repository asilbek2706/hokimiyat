import { useSessionStore } from "@/stores/auth/session.store";
import { useState } from "react";

import {
  ArrowRight,
  CalendarClock,
  ChevronRight,
  Plus,
  ShieldCheck,
  UserRound,
  Ban,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import {
  useDelegationsController,
  useDelegationDetailController,
  useDelegationMutations,
  type Delegation,
} from "@/controllers/delegations/use-delegations-controller";

import { CreateDelegationDialog } from "./components/create-delegation-dialog";
import { OfficeDialog } from "@/shared/components/overlays/office-dialog";
import { ApiPagination } from "@/shared/components/navigation/api-pagination";
import { RegistryEmpty } from "@/shared/components/feedback/registry-empty";
import { ApiValidationAlert } from "@/shared/components/feedback/api-validation-alert";
import { PageSkeleton } from "@/shared/components/feedback/page-skeleton";
import { ApiErrorState } from "@/shared/components/feedback/api-error-state";
import { cn } from "@/shared/lib/utils";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("uz-UZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tashkent",
  }).format(new Date(value));
}

function getStatus(item: Delegation) {
  if (item.revoked_at) {
    return {
      label: "Bekor qilingan",
      className: "bg-[#f8e7e4] text-[#a34f47]",
    };
  }

  if (item.is_active) {
    return {
      label: "Faol",
      className: "bg-[#e2f1e7] text-[#176b5f]",
    };
  }

  if (new Date(item.start) > new Date()) {
    return {
      label: "Rejalashtirilgan",
      className: "bg-[#f5ecd7] text-[#89682a]",
    };
  }

  return {
    label: "Muddati tugagan",
    className: "bg-[#eceeea] text-[#68746d]",
  };
}

function Person({
  name,
  label,
}: {
  name: string;
  label: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#e7eee8] text-[#176b5f]">
        <UserRound size={21} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-[#173e3b]">
          {name}
        </p>
      </div>
    </div>
  );
}

function DelegationDetails({
  id,
  onClose,
  onSuccess,
}: {
  id: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const query = useDelegationDetailController(id);
  const canManage = useSessionStore(
    (state) => state.user?.role === "ADMIN",
  );
  const { revoke } = useDelegationMutations();

  const [confirm, setConfirm] = useState(false);

  const item = query.data;

  async function handleRevoke() {
    if (!canManage || !item || revoke.isPending) return;

    try {
      await revoke.mutateAsync(item.id);
      onSuccess();
    } catch {
      // Server errors are displayed below.
    }
  }

  return (
    <OfficeDialog
      title="Vakolat tafsilotlari"
      description="Vaqtinchalik vakolat va uning amal qilish muddati"
      onClose={() => {
        if (!revoke.isPending) onClose();
      }}
      footer={
        <>
          <button
            type="button"
            disabled={revoke.isPending}
            onClick={onClose}
            className="min-h-12 rounded-2xl border px-5 text-sm font-medium"
          >
            Yopish
          </button>

          {canManage && item && !item.revoked_at &&
            new Date(item.end) > new Date() && (
              <button
                type="button"
                disabled={revoke.isPending}
                onClick={() => {
                  if (confirm) {
                    void handleRevoke();
                  } else {
                    setConfirm(true);
                  }
                }}
                className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#a84d46] px-5 text-sm font-semibold text-[#faf9f4] disabled:opacity-50"
              >
                {revoke.isPending ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Ban size={17} />
                )}

                {confirm
                  ? "Bekor qilishni tasdiqlash"
                  : "Vakolatni bekor qilish"}
              </button>
            )}
        </>
      }
    >
      {query.isPending ? (
        <PageSkeleton />
      ) : query.isError ? (
        <ApiValidationAlert error={query.error} />
      ) : item ? (
        <div className="space-y-5">
          <div className="space-y-4 rounded-[20px] bg-[#f0f3ee] p-5">
            <Person
              name={item.owner_name}
              label="Vakolat beruvchi"
            />

            <div className="ml-5 h-5 border-l-2 border-dashed border-[#c4aa70]" />

            <Person
              name={item.substitute_name}
              label="Vakolat oluvchi"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">
                Boshlanish vaqti
              </p>
              <p className="mt-1 text-sm font-semibold">
                {formatDate(item.start)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">
                Tugash vaqti
              </p>
              <p className="mt-1 text-sm font-semibold">
                {formatDate(item.end)}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Vakolat berish sababi
            </p>

            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">
              {item.reason}
            </p>
          </div>

          <div className="border-t pt-4 text-sm">
            Rasmiylashtirgan xodim — {item.created_by_name || "—"}
          </div>

          {confirm && (
            <p className="rounded-2xl bg-[#f9e9e6] p-4 text-sm text-[#a34f47]">
              Tasdiqlasangiz, ushbu vaqtinchalik vakolat
              bekor qilinadi.
            </p>
          )}

          <ApiValidationAlert error={revoke.error} />
        </div>
      ) : null}
    </OfficeDialog>
  );
}

export function ConnectedDelegationsPage() {
  const canManage = useSessionStore(
    (state) => state.user?.role === "ADMIN",
  );
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const [message, setMessage] = useState("");

  const query = useDelegationsController({ page });

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#173e3b]">
            Vakolatlar
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Xodimlar o'rtasida vaqtinchalik vakolatlarni boshqarish
          </p>
        </div>

        <button
          hidden={!canManage}
          type="button"
          onClick={() => {
            setMessage("");
            if (canManage) setCreateOpen(true);
          }}
          className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#176b5f] px-5 text-sm font-semibold text-[#faf9f4] transition hover:bg-[#12564d]"
        >
          <Plus size={19} />
          Vakolat berish
        </button>
      </header>

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl bg-[#e2f1e7] p-4 text-sm text-[#176b5f]"
        >
          <CheckCircle2 size={19} />
          {message}
        </div>
      )}

      <div className="overflow-hidden rounded-[24px] border bg-card">
        <div className="flex items-center justify-between border-b px-6 py-5">
          <div className="flex items-center gap-3">
            <ShieldCheck size={21} className="text-[#176b5f]" />
            <h2 className="font-semibold">
              Vakolatlar reyestri
            </h2>
          </div>

          <span className="rounded-full bg-[#f3ead6] px-3 py-1 text-sm font-semibold text-[#89682a]">
            {query.data?.count ?? "—"}
          </span>
        </div>

        {query.isPending ? (
          <PageSkeleton />
        ) : query.isError ? (
          <ApiErrorState
            message="Vakolatlarni yuklab bo'lmadi."
            onRetry={() => void query.refetch()}
          />
        ) : !query.data.results.length ? (
          <RegistryEmpty
            icon={ShieldCheck}
            title="Vakolatlar mavjud emas"
            description="Yangi vaqtinchalik vakolat yaratilganda ushbu reyestrda ko'rinadi."
          />
        ) : (
          <>
            <div className="divide-y">
              {query.data.results.map((item) => {
                const status = getStatus(item);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelected(item.id);
                      setMessage("");
                    }}
                    className="grid w-full items-center gap-5 p-5 text-left transition hover:bg-[#f0f5ef] lg:grid-cols-[1fr_auto_1fr_1fr_auto]"
                  >
                    <Person
                      name={item.owner_name}
                      label="Vakolat beruvchi"
                    />

                    <ArrowRight
                      size={19}
                      className="hidden text-[#b6985b] lg:block"
                    />

                    <Person
                      name={item.substitute_name}
                      label="Vakolat oluvchi"
                    />

                    <div className="space-y-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <CalendarClock size={15} />
                        {formatDate(item.start)}
                      </div>

                      <p className="pl-6">
                        {formatDate(item.end)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={cn(
                          "rounded-full px-3 py-1.5 text-xs font-semibold",
                          status.className,
                        )}
                      >
                        {status.label}
                      </span>

                      <ChevronRight
                        size={17}
                        className="text-muted-foreground"
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <ApiPagination
              page={page}
              pageSize={12}
              count={query.data.count}
              next={query.data.next}
              previous={query.data.previous}
              loading={query.isFetching}
              onChange={setPage}
            />
          </>
        )}
      </div>

      {canManage && createOpen && (
        <CreateDelegationDialog
          onClose={() => setCreateOpen(false)}
          onSaved={() => {
            setCreateOpen(false);
            setPage(1);
            setMessage("Vakolat muvaffaqiyatli berildi.");
          }}
        />
      )}

      {selected && (
        <DelegationDetails
          id={selected}
          onClose={() => setSelected("")}
          onSuccess={() => {
            setSelected("");
            setMessage("Vakolat bekor qilindi.");
          }}
        />
      )}
    </section>
  );
}
