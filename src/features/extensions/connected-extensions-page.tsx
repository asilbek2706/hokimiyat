import axios from "axios";
import { OfficeDialog } from "@/shared/components/overlays/office-dialog";
import { OfficeSelect } from "@/shared/components/forms/office-select";
import { OfficeInput } from "@/shared/components/forms/office-input";
import { OfficeTextarea } from "@/shared/components/forms/office-textarea";
import { useEffect, useState } from "react";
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
  "min-h-11 rounded-xl border px-4 py-2 text-sm font-medium disabled:opacity-40";

function formatDate(value?: string | null) {
  return value
    ? new Date(value).toLocaleString("uz-UZ", {
        timeZone: "Asia/Tashkent",
      })
    : "-";
}

function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const detail = error.response?.data?.detail;

    if (!status) return "Server bilan bog'lanib bo'lmadi.";
    if (status === 403) return "Ushbu amal uchun ruxsatingiz yo'q.";
    if (status === 404) return "So'rov yoki topshiriq topilmadi.";

    if (status === 400 && typeof detail === "string") {
      return detail;
    }

    if (status === 400) return "Kiritilgan ma'lumotlarni tekshiring.";
    if (status >= 500) return "Serverda xatolik yuz berdi.";
  }

  return "Amalni bajarib bo'lmadi. Qayta urinib ko'ring.";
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

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!creating && !selectedId) return;

    const timer = window.setInterval(
      () => setNow(Date.now()),
      15000,
    );

    return () => window.clearInterval(timer);
  }, [creating, selectedId]);

  const selectedTask = tasks.data?.results.find(
    (row) =>
      row.id === taskId &&
      ["IN_PROGRESS", "RETURNED"].includes(row.status ?? ""),
  );

  const requestedTime = dueAt
    ? Date.parse(`${dueAt}+05:00`)
    : Number.NaN;

  const currentDeadline = selectedTask
    ? Date.parse(selectedTask.due_at)
    : Number.NaN;

  const deadlineError =
    !dueAt
      ? ""
      : !Number.isFinite(requestedTime)
        ? "To'g'ri sana va vaqtni kiriting."
        : requestedTime <= now
          ? "Kelajakdagi sana va vaqtni tanlang."
          : selectedTask && requestedTime <= currentDeadline
            ? "Yangi muddat amaldagi muddatdan keyin bo'lishi kerak."
            : "";

  const canSendRequest =
    canCreate &&
    Boolean(selectedTask) &&
    Number.isFinite(requestedTime) &&
    Number.isFinite(currentDeadline) &&
    !deadlineError &&
    Boolean(reason.trim()) &&
    !tasks.isFetching &&
    !tasks.isError &&
    !pending;

  const requestedExpired = Boolean(
    item && Date.parse(item.requested_due_at) <= now,
  );

  async function createRequest() {
    setError("");
    setMessage("");

    if (!canSendRequest || !selectedTask) return;

    if (requestedTime <= Math.max(Date.now(), currentDeadline)) {
      setError("Yangi muddatni qayta tanlang.");
      return;
    }

    try {
      await mutations.createExtension.mutateAsync({
        task: taskId,
        requested_due_at: new Date(requestedTime).toISOString(),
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

    if (approved === true && Date.parse(item.requested_due_at) <= Date.now()) {
      setError("So'ralgan muddat o'tib ketgan.");
      return;
    }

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
      <header className="flex flex-wrap items-center justify-between gap-2 lg:gap-4">
        <div>
          
          <h1 className="text-xl font-semibold tracking-tight text-[#173e3b] lg:hidden">
            Muddat so‘rovlari
          </h1>

          <p className="mt-1 hidden text-sm text-muted-foreground lg:block">
            Ijro muddatlarini uzaytirish va nazorat qilish
          </p>
        </div>

        {canCreate && (
          <button
            onClick={() => {
              setNow(Date.now());
              setTaskId("");
              setTaskPage(1);
              setDueAt("");
              setReason("");
              setCreating(true);
              setError("");
              setMessage("");
            }}
            className="flex min-h-11 items-center justify-center gap-1.5 rounded-[14px] bg-primary px-3 text-sm font-medium text-primary-foreground active:scale-[0.98] lg:px-4"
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

      {error && !creating && !selectedId && (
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
                disabled={!canSendRequest}
                onClick={() => void createRequest()}
              >
                {pending ? "Yuborilmoqda..." : "So'rov yuborish"}
              </button>
            </>
          }
        >
          <div className="space-y-5">
<label className="block space-y-2 text-sm">
            <span>Topshiriq <span className="text-destructive">*</span></span>
            <OfficeSelect
              className={inputClass}
              value={taskId}
              onChange={(event) => {
                setTaskId(event.target.value);
                setDueAt("");
                setError("");
              }}
              disabled={tasks.isFetching || tasks.isError || pending}
            >
              <option value="">Topshiriqni tanlang</option>
              {tasks.data?.results
                .filter((task) =>
                  ["IN_PROGRESS", "RETURNED"].includes(task.status ?? "")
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
            
            {selectedTask && (
              <div className="mb-4 rounded-2xl border border-[#d4e4da] bg-[#edf5ef] p-4">
                <p className="text-xs text-muted-foreground">
                  Amaldagi ijro muddati
                </p>
                <p className="mt-1 text-sm font-semibold text-primary">
                  {formatDate(selectedTask.due_at)}
                </p>
              </div>
            )}

            <OfficeInput label="Yangi muddat *"
              type="datetime-local"
              className={inputClass}
              value={dueAt}
              onChange={(event) => {
                setDueAt(event.target.value);
                setError("");
              }}
            />
          </label>

          <label className="block space-y-2 text-sm">
            
            <div className="mb-3">
              {deadlineError ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {deadlineError}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Toshkent vaqti
                </p>
              )}
            </div>

            <OfficeTextarea label="Izoh *"
              rows={3}
              value={reason}
              placeholder="Muddatni uzaytirish sababini yozing..."
              onChange={(value) => {
                setReason(value);
                setError("");
              }}
            />
          </label>

          </div>
        {error && (
            <div role="alert" className="mt-4 rounded-2xl border border-[#ecd8d5] bg-[#fbf2f0] p-4 text-sm text-[#a34c45]">
              {error}
            </div>
          )}

        </OfficeDialog>
      )}

      <section className="min-w-0 rounded-[20px] border bg-card p-3 lg:p-5">
        <div className="mb-2 flex items-center justify-between lg:mb-4">
          <h2 className="font-semibold">
            So'rovlar ({registry.data?.count ?? 0})
          </h2>
          <button
            aria-label="Yangilash" className="flex size-11 items-center justify-center rounded-xl text-primary active:bg-muted"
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
                  setNow(Date.now());
                  setSelectedId(row.id);
                  setActionReason("");
                  setError("");
                }}
                
                className="flex w-full min-w-0 items-start gap-3 rounded-2xl border border-[#e0e7e0] bg-[#fafbf8] p-3 text-left transition active:bg-[#e8f1eb] lg:p-4 lg:hover:bg-muted/40"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-[#e1eee8] text-[#176b5f]">
                  <CalendarClock size={20} strokeWidth={1.8} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block line-clamp-2 break-words text-sm font-semibold leading-5 text-[#173e3b]">
                    {row.task_title}
                  </span>

                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    {row.requested_by_name}
                  </span>

                  <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <span className="text-muted-foreground line-through">
                      {formatDate(row.original_due_at)}
                    </span>

                    <span className="font-medium text-primary">
                      → {formatDate(row.requested_due_at)}
                    </span>
                  </span>

                  <span
                    className={[
                      "mt-2 inline-flex max-w-full rounded-lg px-2.5 py-1.5 text-[11px] font-medium",
                      row.status === "APPROVED"
                        ? "bg-[#e2f0e7] text-[#287454]"
                        : row.status === "REJECTED"
                          ? "bg-[#f9e7e6] text-[#b44e54]"
                          : "bg-[#f5ead4] text-[#89682a]",
                    ].join(" ")}
                  >
                    {labels[row.status ?? ""] || row.status}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}

        <footer
          className={
            registry.data?.previous || registry.data?.next
              ? "mt-4 flex items-center justify-between gap-2 lg:justify-end"
              : "hidden"
          }
        >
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

              {canDecide && requestedExpired && (
                <div className="rounded-2xl border border-[#eadbb9] bg-[#faf5e9] p-4 text-sm text-[#805f29]">
                  So'ralgan muddat o'tib ketgan. Ushbu so'rovni tasdiqlab bo'lmaydi.
                </div>
              )}

              {error && (
                <div role="alert" className="rounded-2xl bg-[#fbf2f0] p-4 text-sm text-[#a34c45]">
                  {error}
                </div>
              )}

              {(canOpinion || canDecide) && (
                <div className="space-y-3 border-t pt-4">
                  <OfficeTextarea label="Izoh *"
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
                        disabled={pending || !actionReason.trim() || requestedExpired}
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
