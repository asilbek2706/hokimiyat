import { OfficeDialog } from "@/shared/components/overlays/office-dialog";
import { OfficeSelect } from "@/shared/components/forms/office-select";
import { OfficeInput } from "@/shared/components/forms/office-input";
import { OfficeTextarea } from "@/shared/components/forms/office-textarea";
import { useState } from "react";
import { CalendarClock, Plus, RefreshCw } from "lucide-react";
import { useSessionStore } from "@/stores/auth/session.store";
import {
  useExtensions,
  useExtensionDetail,
  useExtensionMutations,
} from "@/controllers/extensions/use-extension-controller";
import { useExtensionTaskOptions } from "@/controllers/extensions/use-extension-task-options";

const labels: Record<string, string> = {
  DEPUTY_REVIEW: "O'rinbosar ko'rib chiqmoqda",
  FINAL_REVIEW: "Yakuniy qaror kutilmoqda",
  APPROVED: "Tasdiqlangan",
  REJECTED: "Rad etilgan",
};

const inputClass =
  "w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20";

const buttonClass =
  "rounded-xl border px-4 py-2 text-sm font-medium disabled:opacity-40";

function formatDate(value?: string | null) {
  return value
    ? new Date(value).toLocaleString("uz-UZ", {
        timeZone: "Asia/Tashkent",
      })
    : "-";
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Amal bajarilmadi.";
}

export function ConnectedExtensionsPage() {
  const role = useSessionStore((state) => state.user?.role);
  const canCreate = role === "EXECUTOR" || role === "DEPUTY";

  const [page, setPage] = useState(1);
  const [taskPage, setTaskPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string>();
  const [creating, setCreating] = useState(false);
  const [taskId, setTaskId] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [reason, setReason] = useState("");
  const [actionReason, setActionReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const registry = useExtensions({
    page,
    page_size: 15,
    ordering: "-created_at",
  });

  const detail = useExtensionDetail(selectedId);
  const tasks = useExtensionTaskOptions(creating && canCreate, taskPage);
  const mutations = useExtensionMutations();

  const pending =
    mutations.createExtension.isPending ||
    mutations.giveOpinion.isPending ||
    mutations.decideExtension.isPending;

  const item = detail.data;

  const canOpinion =
    role === "DEPUTY" && item?.status === "DEPUTY_REVIEW";

  const canDecide =
    role === "FINAL_SIGNER" && item?.status === "FINAL_REVIEW";

  async function createRequest() {
    setError("");
    setMessage("");

    if (!canCreate || pending) return;

    const task = tasks.data?.results.find((row) => row.id === taskId);
    const timestamp = new Date(dueAt).getTime();

    if (!task || !reason.trim() || !Number.isFinite(timestamp)) {
      setError("Barcha maydonlarni to'ldiring.");
      return;
    }

    if (timestamp <= Math.max(Date.now(), new Date(task.due_at).getTime())) {
      setError("Yangi muddat amaldagi muddatdan keyin bo'lishi kerak.");
      return;
    }

    try {
      await mutations.createExtension.mutateAsync({
        task: taskId,
        requested_due_at: new Date(dueAt).toISOString(),
        reason: reason.trim(),
      });

      setCreating(false);
      setTaskId("");
      setDueAt("");
      setReason("");
      setPage(1);
      setMessage("So'rov muvaffaqiyatli yuborildi.");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function review(approved?: boolean) {
    setError("");
    setMessage("");

    if (!item || !actionReason.trim() || pending) return;

    try {
      if (approved === undefined && canOpinion) {
        await mutations.giveOpinion.mutateAsync({
          id: item.id,
          payload: { opinion: actionReason.trim() },
        });
      } else if (approved !== undefined && canDecide) {
        await mutations.decideExtension.mutateAsync({
          id: item.id,
          payload: {
            approved,
            reason: actionReason.trim(),
          },
        });
      } else {
        return;
      }

      setActionReason("");
      setMessage("Amal muvaffaqiyatli bajarildi.");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          
          <p className="mt-1 text-sm text-muted-foreground">
            Ijro muddatlarini uzaytirish va nazorat qilish
          </p>
        </div>

        {canCreate && (
          <button
            onClick={() => {
              setCreating(true);
              setError("");
              setMessage("");
            }}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm text-primary-foreground"
          >
            <Plus size={17} />
            Yangi so'rov
          </button>
        )}
      </header>

      {message && (
        <div role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          {message}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {creating && canCreate && (
        <OfficeDialog
          title="Muddat uzaytirish"
          description="Topshiriqni tanlang va yangi ijro muddatini belgilang."
          onClose={() => {
            if (!pending) setCreating(false);
          }}
          footer={
            <>
              <button
                className="min-h-11 rounded-xl border px-4 text-sm"
                disabled={pending}
                onClick={() => setCreating(false)}
              >
                Bekor qilish
              </button>
              <button
                className="min-h-11 rounded-xl bg-primary px-5 text-sm font-medium text-white disabled:opacity-40"
                disabled={pending || !taskId || !dueAt || !reason.trim()}
                onClick={() => void createRequest()}
              >
                {pending ? "Yuborilmoqda..." : "So'rov yuborish"}
              </button>
            </>
          }
        >
          <div className="space-y-5">
<label className="block space-y-2 text-sm">
            <span>Topshiriq</span>
            <OfficeSelect
              className={inputClass}
              value={taskId}
              onChange={(event) => setTaskId(event.target.value)}
              disabled={tasks.isLoading || pending}
            >
              <option value="">Topshiriqni tanlang</option>
              {tasks.data?.results
                .filter((task) =>
                  ["NEW", "IN_PROGRESS", "RETURNED"].includes(task.status ?? "")
                )
                .map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
            </OfficeSelect>
          </label>

          {tasks.isError && (
            <p className="text-sm text-red-600">
              Topshiriqlarni yuklashda xatolik.
            </p>
          )}

          <div hidden={!tasks.data?.next && !tasks.data?.previous} className="items-center justify-end gap-2 text-xs" style={{ display: tasks.data?.next || tasks.data?.previous ? "flex" : "none" }}>
            <button
              className={buttonClass}
              disabled={!tasks.data?.previous || pending}
              onClick={() => {
                setTaskId("");
                setTaskPage((value) => value - 1);
              }}
            >
              Oldingi
            </button>
            <span className="text-sm">{taskPage}</span>
            <button
              className={buttonClass}
              disabled={!tasks.data?.next || pending}
              onClick={() => {
                setTaskId("");
                setTaskPage((value) => value + 1);
              }}
            >
              Keyingi
            </button>
          </div>

          <label className="block space-y-2 text-sm">
            
            <OfficeInput label="Yangi muddat"
              type="datetime-local"
              className={inputClass}
              value={dueAt}
              onChange={(event) => setDueAt(event.target.value)}
            />
          </label>

          <label className="block space-y-2 text-sm">
            
            <OfficeTextarea label="Izoh"
              rows={3}
              value={reason}
              onChange={setReason}
            />
          </label>

          </div>
        </OfficeDialog>
      )}

      <section className="rounded-2xl border bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">
            So'rovlar ({registry.data?.count ?? 0})
          </h2>
          <button
            aria-label="Yangilash"
            disabled={registry.isFetching}
            onClick={() => void registry.refetch()}
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {registry.isLoading ? (
          <p className="py-10 text-center">Yuklanmoqda...</p>
        ) : registry.isError ? (
          <p className="py-10 text-center text-red-600">
            So'rovlarni yuklashda xatolik.
          </p>
        ) : !registry.data?.results.length ? (
          <p className="py-10 text-center text-muted-foreground">
            Muddat so'rovlari mavjud emas.
          </p>
        ) : (
          <div className="space-y-3">
            {registry.data.results.map((row) => (
              <button
                key={row.id}
                onClick={() => {
                  setSelectedId(row.id);
                  setActionReason("");
                  setError("");
                }}
                className="flex w-full items-start gap-3 rounded-xl border p-4 text-left hover:bg-muted/40"
              >
                <CalendarClock className="mt-1 size-5 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{row.task_title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {row.requested_by_name}
                  </p>
                  <p className="mt-2 text-sm">
                    {formatDate(row.original_due_at)} - {formatDate(row.requested_due_at)}
                  </p>
                </div>
                <span className="rounded-lg bg-muted px-2 py-1 text-xs">
                  {labels[row.status ?? ""] || row.status}
                </span>
              </button>
            ))}
          </div>
        )}

        <footer className="mt-5 flex justify-end gap-3">
          <button
            className={buttonClass}
            disabled={!registry.data?.previous || registry.isFetching}
            onClick={() => setPage((value) => value - 1)}
          >
            Oldingi
          </button>
          <span className="self-center text-sm">{page}</span>
          <button
            className={buttonClass}
            disabled={!registry.data?.next || registry.isFetching}
            onClick={() => setPage((value) => value + 1)}
          >
            Keyingi
          </button>
        </footer>
      </section>

      {selectedId && (
        <OfficeDialog
          title="So'rov tafsilotlari"
          description="Muddat uzaytirish jarayoni va qarorlar"
          onClose={() => {
            if (!pending) setSelectedId(undefined);
          }}
        >
          <div className="space-y-4">
{detail.isLoading ? (
            <p>Yuklanmoqda...</p>
          ) : detail.isError ? (
            <p className="text-red-600">Tafsilotlarni yuklab bo'lmadi.</p>
          ) : item ? (
            <>
              <h3 className="font-medium">{item.task_title}</h3>
              <p className="text-sm">Holati: {labels[item.status ?? ""]}</p>
              <p className="text-sm">So'rovchi: {item.requested_by_name}</p>
              <p className="text-sm">Amaldagi muddat: {formatDate(item.original_due_at)}</p>
              <p className="text-sm">Yangi muddat: {formatDate(item.requested_due_at)}</p>
              <p className="text-sm">Sabab: {item.reason}</p>
              {item.deputy_opinion && (
                <p className="text-sm">O'rinbosar fikri: {item.deputy_opinion}</p>
              )}
              {item.decision_reason && (
                <p className="text-sm">Qaror sababi: {item.decision_reason}</p>
              )}

              {(canOpinion || canDecide) && (
                <div className="space-y-3 border-t pt-4">
                  <OfficeTextarea label="Izoh"
                    rows={3}
                    placeholder={canOpinion ? "Fikringizni kiriting" : "Qaror sababini kiriting"}
                    value={actionReason}
                    onChange={setActionReason}
                  />

                  {canOpinion && (
                    <button
                      className={buttonClass}
                      disabled={pending || !actionReason.trim()}
                      onClick={() => void review()}
                    >
                      Fikr bildirish
                    </button>
                  )}

                  {canDecide && (
                    <div className="flex flex-wrap gap-3">
                      <button
                        className="rounded-xl bg-green-700 px-4 py-2 text-sm text-white disabled:opacity-40"
                        disabled={pending || !actionReason.trim()}
                        onClick={() => void review(true)}
                      >
                        Tasdiqlash
                      </button>
                      <button
                        className="rounded-xl bg-red-700 px-4 py-2 text-sm text-white disabled:opacity-40"
                        disabled={pending || !actionReason.trim()}
                        onClick={() => void review(false)}
                      >
                        Rad etish
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : null}
        </div>
        </OfficeDialog>
      )}
    </div>
  );
}
