import { useEffect } from "react";
import { ReportForm } from "../components/report-form";
import { MiniDocuments } from "../components/mini-documents";
import { TaskAttachments } from "../components/task-attachments";
import { ExtensionHistory } from "../components/extension-history";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, LoaderCircle } from "lucide-react";

import {
  useTaskDetail,
  useTaskMutations,
} from "@/controllers/tasks/use-task-actions";

import { useSessionStore } from "@/stores/auth/session.store";
import { TASK_STATUS_LABELS } from "@/shared/types/domain";

export function MiniTaskDetailPage() {
  const { taskId } = useParams();
  const user = useSessionStore((state) => state.user);

  const query = useTaskDetail(taskId);
  const { acceptTask } = useTaskMutations();

  const task = query.data;

  const hasPendingDocument =
    task?.executor === user?.id &&
    task?.documents.some(
      (document) =>
        document.is_current &&
        document.scan_status === "PENDING",
    );

  const refetchTask = query.refetch;

  useEffect(() => {
    if (!hasPendingDocument) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refetchTask({ cancelRefetch: false });
      }
    }, 10000);

    return () => window.clearInterval(timer);
  }, [hasPendingDocument, refetchTask]);

  if (query.isLoading) {
    return (
      <div role="status" className="flex justify-center py-24">
        <LoaderCircle className="animate-spin text-[#176b5f]" />
      </div>
    );
  }

  if (query.isError || !task || task.executor !== user?.id) {
    return (
      <div className="space-y-4 rounded-2xl border bg-white p-6 text-center">
        <p>Topshiriqni ochib bo‘lmadi.</p>

        <Link
          to="/mini-app/tasks"
          className="inline-block text-[#176b5f]"
        >
          Ortga qaytish
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link
        to="/mini-app/tasks"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-medium"
      >
        <ArrowLeft size={19} />
        Topshiriqlar
      </Link>

      <section className="rounded-[24px] border border-[#e1e7e1] bg-[#fdfefa] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold text-[#176b5f]">
            {task.number}
          </span>

          <span className="rounded-xl bg-[#e5eee8] px-3 py-2 text-xs font-medium">
            {TASK_STATUS_LABELS[task.status]}
          </span>
        </div>

        <h1 className="mt-5 text-xl font-semibold leading-7">
          {task.title}
        </h1>

        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-[#64776e]">
          {task.description}
        </p>
      </section>

      <section className="space-y-4 rounded-[24px] border border-[#e1e7e1] bg-[#fdfefa] p-5">
        <div>
          <p className="text-xs text-[#72847c]">Topshiriq beruvchi</p>
          <p className="mt-1 font-medium">{task.creator_name}</p>
        </div>

        <div>
          <p className="text-xs text-[#72847c]">Yo‘nalish</p>
          <p className="mt-1 font-medium">{task.direction_name}</p>
        </div>

        <div>
          <p className="text-xs text-[#72847c]">Ijro muddati</p>

          <p className={task.is_overdue ? "mt-1 font-medium text-red-600" : "mt-1 font-medium"}>
            {new Date(task.due_at).toLocaleString(
              "uz-UZ",
              { timeZone: "Asia/Tashkent" },
            )}
          </p>
        </div>

        <div>
          <p className="text-xs text-[#72847c]">Hujjatlar</p>
          <p className="mt-1 font-medium">{task.documents.length} ta</p>
        </div>
      </section>

      <MiniDocuments
        key={task.id}
        documents={task.documents}
      />

      {task.status === "NEW" && (
        <button
          type="button"
          disabled={acceptTask.isPending}
          onClick={() => acceptTask.mutate(task.id)}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#176b5f] text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-50"
        >
          {acceptTask.isPending ? (
            <LoaderCircle size={19} className="animate-spin" />
          ) : (
            <CheckCircle2 size={19} />
          )}

          {acceptTask.isPending
            ? "Qabul qilinmoqda..."
            : "Topshiriqni qabul qilish"}
        </button>
      )}

      {(task.status === "IN_PROGRESS" ||
        task.status === "RETURNED") && (
        <>
          <TaskAttachments
            key={`attachments-${task.id}`}
            task={task}
          />

          {task.requirement === "TEXT_ONLY" ||
          task.documents.some(
            (document) =>
              document.is_current &&
              document.scan_status === "SAFE" &&
              (task.requirement !== "LIVE_PHOTO" ||
                document.live_photo),
          ) ? (
            <ReportForm
              key={`report-${task.id}`}
              taskId={task.id}
              initialText={task.report_text ?? ""}
              textRequired={task.requirement === "TEXT_ONLY"}
            />
          ) : (
            <div className="rounded-2xl border border-[#eadfca] bg-[#faf5e9] p-4">
              <p className="text-sm leading-6 text-[#88672e]">
                Hisobotni topshirish uchun tekshiruvdan o'tgan, talab
                qilingan hujjat yoki surat kerak.
              </p>
            </div>
          )}


        </>
      )}

      {task.status !== "NEW" && (
        <ExtensionHistory
          key={task.id}
          taskId={task.id}
          dueAt={task.due_at}
          canRequest={
            task.status === "IN_PROGRESS" ||
            task.status === "RETURNED"
          }
        />
      )}

      {acceptTask.isError && (
        <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          Topshiriqni qabul qilib bo‘lmadi.
        </p>
      )}
    </div>
  );
}
