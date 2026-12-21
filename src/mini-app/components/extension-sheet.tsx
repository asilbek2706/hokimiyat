import {
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  CalendarPlus,
  CalendarClock,
  Send,
  X,
  LoaderCircle,
  CircleCheck,
} from "lucide-react";

import { useExtensionMutations } from "@/controllers/extensions/use-extension-controller";

import { getApiError } from "@/shared/api/error";

import "../styles/extension-sheet.css";

interface ExtensionSheetProps {
  taskId: string;
  dueAt: string;
}

function tashkentInput(timestamp: number) {
  return new Date(timestamp + 5 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 16);
}

export function ExtensionSheet({
  taskId,
  dueAt,
}: ExtensionSheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [minimum, setMinimum] = useState("");

  const { createExtension } = useExtensionMutations();

  const busy = createExtension.isPending;

  function open() {
    const earliest = Math.max(
      Date.now(),
      new Date(dueAt).getTime(),
    );

    setMinimum(
      tashkentInput(
        Math.floor(earliest / 60000) * 60000 + 60000,
      ),
    );

    setError("");
    createExtension.reset();
    dialog.current?.showModal();
  }

  function close() {
    if (!busy) dialog.current?.close();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy) return;

    setError("");

    if (!date || !reason.trim()) {
      setError("Barcha maydonlarni to‘ldiring.");
      return;
    }

    const requested = new Date(`${date}:00+05:00`);

    if (
      !Number.isFinite(requested.getTime()) ||
      requested.getTime() <= Date.now() ||
      requested.getTime() <= new Date(dueAt).getTime()
    ) {
      setError(
        "Yangi muddat amaldagi muddatdan va hozirgi vaqtdan keyin bo‘lishi kerak.",
      );

      return;
    }

    try {
      await createExtension.mutateAsync({
        task: taskId,
        requested_due_at: requested.toISOString(),
        reason: reason.trim(),
      });

      setDate("");
      setReason("");
    } catch (error) {
      setError(getApiError(error));
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        disabled={busy || createExtension.isSuccess}
        className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border border-[#e4d5b5] bg-[#faf4e6] px-4 text-sm font-semibold text-[#866128] transition active:scale-[0.98] disabled:opacity-70"
      >
        {createExtension.isSuccess ? (
          <CircleCheck size={20} />
        ) : (
          <CalendarPlus size={20} />
        )}

        {createExtension.isSuccess
          ? "Muddat uzaytirish so‘rovi yuborildi"
          : "Muddatni uzaytirishni so‘rash"}
      </button>

      <dialog
        ref={dialog}
        className="mini-extension-sheet"
        aria-labelledby="mini-extension-title"
        onCancel={(event) => {
          if (busy) event.preventDefault();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="mini-extension-content">
          <div
            aria-hidden="true"
            className="mx-auto mb-5 h-1.5 w-11 rounded-full bg-[#d8e2da]"
          />

          <div className="mb-6 flex items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#f5ead4] text-[#99712e]">
              <CalendarClock size={23} />
            </div>

            <div className="min-w-0 flex-1">
              <h2
                id="mini-extension-title"
                className="text-lg font-semibold text-[#173e3b]"
              >
                Muddatni uzaytirish
              </h2>

              <p className="mt-1 text-xs text-[#72847c]">
                Yangi muddat uchun so‘rov
              </p>
            </div>

            <button
              type="button"
              aria-label="Yopish"
              disabled={busy}
              onClick={close}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#edf2ed] text-[#61776c]"
            >
              <X size={20} />
            </button>
          </div>

          {createExtension.isSuccess ? (
            <div
              role="status"
              className="py-5 text-center"
            >
              <div className="mx-auto mb-5 flex size-20 items-center justify-center rounded-full bg-[#e2f0e7] text-[#287454]">
                <CircleCheck size={42} strokeWidth={1.6} />
              </div>

              <h3 className="text-xl font-semibold">
                So‘rov yuborildi
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#72847c]">
                Yangi muddat tasdiqlangunga qadar
                amaldagi ijro muddati saqlanadi.
              </p>

              <button
                type="button"
                onClick={close}
                className="mt-6 min-h-14 w-full rounded-2xl bg-[#176b5f] font-semibold text-white"
              >
                Tushunarli
              </button>
            </div>
          ) : (
            <form
              onSubmit={submit}
              className="space-y-5"
            >
              <div className="rounded-2xl bg-[#edf3ee] p-4">
                <p className="text-xs text-[#72847c]">
                  Amaldagi ijro muddati
                </p>

                <p className="mt-1.5 font-semibold text-[#173e3b]">
                  {new Date(dueAt).toLocaleString("uz-UZ", {
                    timeZone: "Asia/Tashkent",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>

              <div>
                <label
                  htmlFor="extension-date"
                  className="mb-2 block text-sm font-medium"
                >
                  Yangi muddat
                </label>

                <input
                  id="extension-date"
                  type="datetime-local"
                  required
                  min={minimum}
                  value={date}
                  disabled={busy}
                  onChange={(event) => {
                    setDate(event.target.value);
                    setError("");
                  }}
                  className="min-h-14 w-full min-w-0 rounded-2xl border border-[#dce5df] bg-[#f7f9f5] px-4 text-base outline-none focus:border-[#176b5f] focus:ring-2 focus:ring-[#176b5f]/10"
                />

                <p className="mt-2 text-xs text-[#72847c]">
                  Toshkent vaqti bo‘yicha
                </p>
              </div>

              <div>
                <label
                  htmlFor="extension-reason"
                  className="mb-2 block text-sm font-medium"
                >
                  Uzaytirish sababi
                </label>

                <textarea
                  id="extension-reason"
                  rows={4}
                  required
                  disabled={busy}
                  value={reason}
                  placeholder="Sababini batafsil yozing..."
                  onChange={(event) => {
                    setReason(event.target.value);
                    setError("");
                  }}
                  className="w-full resize-none rounded-2xl border border-[#dce5df] bg-[#f7f9f5] p-4 text-base leading-6 outline-none focus:border-[#176b5f] focus:ring-2 focus:ring-[#176b5f]/10"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-2xl bg-red-50 p-4 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy || !date || !reason.trim()}
                className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#176b5f] text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-40"
              >
                {busy ? (
                  <LoaderCircle
                    size={19}
                    className="animate-spin"
                  />
                ) : (
                  <Send size={19} />
                )}

                {busy
                  ? "Yuborilmoqda..."
                  : "So‘rov yuborish"}
              </button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
