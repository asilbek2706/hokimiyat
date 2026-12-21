import { useState } from "react";

import {
  FileText,
  Send,
  LoaderCircle,
  CircleCheck,
  AlertTriangle,
} from "lucide-react";

import { useTaskMutations } from "@/controllers/tasks/use-task-actions";
import { getApiError } from "@/shared/api/error";

interface ReportFormProps {
  taskId: string;
  initialText?: string;
  textRequired?: boolean;
}

export function ReportForm({
  taskId,
  initialText = "",
  textRequired = true,
}: ReportFormProps) {
  const [text, setText] = useState(initialText);
  const [confirm, setConfirm] = useState(false);

  const { submitReport } = useTaskMutations();

  const busy = submitReport.isPending;
  const valid = !textRequired || text.trim().length > 0;

  async function submit() {
    if (!valid || busy || !confirm) return;

    try {
      await submitReport.mutateAsync({
        id: taskId,
        payload: {
          report_text: text.trim(),
        },
      });

      setConfirm(false);
    } catch {
      // Mutation error is displayed below.
    }
  }

  if (submitReport.isSuccess) {
    return (
      <section
        role="status"
        className="flex items-center gap-3 rounded-[20px] border border-[#d6e8dc] bg-[#e7f3eb] p-5 text-[#287454]"
      >
        <CircleCheck size={24} />
        Hisobot muvaffaqiyatli yuborildi.
      </section>
    );
  }

  return (
    <section className="space-y-4 rounded-[24px] border border-[#e1e7e1] bg-[#fdfefa] p-5">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-[#e5eee8] text-[#176b5f]">
          <FileText size={21} strokeWidth={1.8} />
        </div>

        <div>
          <h2 className="font-semibold">Ijro hisoboti</h2>

          <p className="mt-1 text-xs text-[#72847c]">
            Bajarilgan ishlar haqida ma’lumot
          </p>
        </div>
      </div>

      <label htmlFor="mini-report-text" className="block text-sm font-medium">
        {textRequired ? "Hisobot matni" : "Izoh (ixtiyoriy)"}
      </label>

      <textarea
        id="mini-report-text"
        rows={5}
        value={text}
        disabled={busy}
        placeholder={
          textRequired
            ? "Bajarilgan ishlarni batafsil yozing..."
            : "Biriktirilgan hujjatga izoh yozing..."
        }
        onChange={(event) => {
          setText(event.target.value);
          setConfirm(false);

          if (submitReport.isError) {
            submitReport.reset();
          }
        }}
        className="w-full resize-y rounded-[16px] border border-[#dce5df] bg-[#f5f8f4] p-4 text-base leading-6 outline-none transition-colors focus:border-[#176b5f] focus:ring-2 focus:ring-[#176b5f]/10"
      />

      <div className="text-right text-xs text-[#72847c]">
        {text.trim().length} ta belgi
      </div>

      {submitReport.isError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
        >
          {getApiError(submitReport.error)}
        </div>
      )}

      {confirm ? (
        <div className="space-y-4 rounded-[18px] border border-[#e8dbbc] bg-[#faf4e5] p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle size={19} className="shrink-0 text-[#99712e]" />

            <p className="text-sm leading-6 text-[#805f29]">
              Hisobotni tasdiqlash uchun yubormoqchimisiz?
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirm(false)}
              className="min-h-12 rounded-2xl border border-[#dfd6be] bg-[#fdfefa] text-sm font-medium"
            >
              Bekor qilish
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void submit()}
              className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#176b5f] text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Send size={17} />
              )}

              {busy ? "Yuborilmoqda" : "Yuborish"}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={!valid || busy}
          onClick={() => setConfirm(true)}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#176b5f] text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98] disabled:opacity-40"
        >
          <Send size={18} />
          Hisobotni topshirish
        </button>
      )}
    </section>
  );
}
