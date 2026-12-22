import "./task-detail-responsive.css";
import { TaskDisclosure } from "./task-disclosure";
import { useConnectedTaskComments } from "@/controllers/tasks/use-connected-task-comments";
import { ReviewDocumentViewer } from "../../shared/components/files/review-document-viewer";
import { Camera as LiveCameraIcon } from "lucide-react";
import { UploadDocumentDialog as CameraDocumentDialog } from "../documents/upload-document-dialog";
import { OfficeDialog } from "../../shared/components/overlays/office-dialog";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileText,
  Upload,
  PenLine,

  Eye,
  AlertCircle,

} from "lucide-react";
import { useSessionStore } from "../auth/session.store";
import { useTaskDetailController } from "@/controllers/tasks/use-task-detail-controller";


import { formatDate, requirementLabels } from "./task.constants";
import { hasPermission, PERMISSIONS } from "../../shared/constants/permissions";
import { StatusBadge } from "../../shared/components/data-display/status-badge";
import type { TaskDocument } from "../../shared/types/domain";

type Action = "accept" | "submit" | "sign" | "return" | "cancel" | "deadline";

const actionLabels: Record<Action, string> = {
  accept: "Topshiriqni qabul qilish",
  submit: "Hisobotni topshirish",
  sign: "Imzolashni tasdiqlash",
  return: "Topshiriqni qaytarish",
  cancel: "Topshiriqni bekor qilish",
  deadline: "Ijro muddatini o'zgartirish",
};

export function TaskDetailPage() {
  const { taskId } = useParams();
  const commentQuery = useConnectedTaskComments(taskId);
  const user = useSessionStore((state) => state.user);
  const { task, detail, actions, approvals, documents, busy } = useTaskDetailController(taskId);

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 30_000);

    return () => window.clearInterval(timer);
  }, []);

  const [action, setAction] = useState<Action | null>(null);
  const [reason, setReason] = useState("");
  const [comment, setComment] = useState("");
  const [reportText, setReportText] = useState("");
  const [deadline, setDeadline] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [cameraDialogOpen, setCameraDialogOpen] = useState(false);
  const [preview, setPreview] = useState<TaskDocument | null>(null);
  const [previewOpened, setPreviewOpened] = useState(false);

  if (detail.isPending) {
    return (
      <section className="rounded-[20px] border bg-card p-10 text-center text-muted-foreground">
        Topshiriq yuklanmoqda...
      </section>
    );
  }

  if (!user || !task || detail.isError) {
    return (
      <section className="rounded-[20px] border bg-card shadow-[0_5px_24px_rgba(23,62,59,0.035)] p-10 text-center">
        <h1 className="text-xl font-semibold">
          Topshiriq topilmadi yoki kirish cheklangan.
        </h1>

        <Link to="/tasks" className="mt-4 inline-block text-primary">
          Reyestrga qaytish
        </Link>
      </section>
    );
  }

  const delay = !["COMPLETED", "CANCELLED"].includes(task.status) && now > Date.parse(task.stageDueAt)
    ? {
        responsibleName:
          task.status === "DEPUTY_REVIEW"
            ? task.directionName
            : task.status === "FINAL_REVIEW"
              ? "Yakuniy imzochi"
              : task.executorName,
        minutes: Math.max(
          0,
          Math.floor((now - Date.parse(task.stageDueAt)) / 60000),
        ),
      }
    : undefined;
  const signatures = task.currentSignatures;

  const canSign =
    (user.role === "DEPUTY" && task.status === "DEPUTY_REVIEW") ||
    (user.role === "FINAL_SIGNER" && task.status === "FINAL_REVIEW");

  const taskClosed = ["COMPLETED", "CANCELLED"].includes(task.status);

  const canAccept =
    user.role === "EXECUTOR" && task.status === "NEW";

  const canSubmit =
    user.role === "EXECUTOR" &&
    ["IN_PROGRESS", "RETURNED"].includes(task.status);

  const canChangeDeadline =
    !taskClosed &&
    hasPermission(user.role, PERMISSIONS.CHANGE_DEADLINE);

  const canCancel =
    !taskClosed &&
    hasPermission(user.role, PERMISSIONS.CANCEL_TASK);

  const hasAvailableActions =
    canAccept ||
    canSubmit ||
    canSign ||
    canChangeDeadline ||
    canCancel;

  const allowedActions = {
    accept: canAccept,
    submit: canSubmit,
    sign: canSign,
    return: canSign,
    deadline: canChangeDeadline,
    cancel: canCancel,
  };

  const steps = [
    { status: "NEW", label: "Yangi" },
    { status: "IN_PROGRESS", label: "Ijroda" },
    { status: "DEPUTY_REVIEW", label: "O'rinbosar imzosi" },
    { status: "FINAL_REVIEW", label: "Yakuniy imzo" },
    { status: "COMPLETED", label: "Bajarildi" },
  ];

  const isCancelled = task.status === "CANCELLED";
  const isReturned = task.status === "RETURNED";

  const activeStep = steps.findIndex(
    (step) => step.status === (isReturned ? "IN_PROGRESS" : task.status),
  );

  function openAction(value: Action) {
    if (taskClosed || !value || !allowedActions[value]) return;
    setReason("");
    setError("");
    setNotice("");
    setDeadline("");
    setAction(value);
  }

  const reasonRequired =
    action === "cancel" ||
    action === "return" ||
    (action === "deadline" && user?.role === "FINAL_SIGNER");

  const reasonMissing =
    reasonRequired && !reason.trim();

  const deadlineMissing =
    action === "deadline" && !deadline;

  const reportMissing =
    action === "submit" &&
    task.requirement === "TEXT_ONLY" &&
    !(reportText || task.reportText || "").trim();

  const actionInvalid =
    reasonMissing ||
    deadlineMissing ||
    reportMissing;

  const reasonLabel =
    action === "cancel"
      ? "Bekor qilish sababi"
      : action === "return"
        ? "Qaytarish sababi"
        : "Muddatni o'zgartirish sababi";

  const reasonHint =
    action === "cancel"
      ? "Topshiriqni bekor qilish sababini kiriting."
      : action === "return"
        ? "Topshiriqni qaytarish sababini kiriting."
        : "Muddatni o'zgartirish sababini kiriting.";

  async function confirmAction() {
    if (taskClosed || !action || !allowedActions[action]) return;
    if (actionInvalid || busy) return;

    if (action === "deadline") {
      const timestamp = Date.parse(`${deadline}:00+05:00`);

      if (!Number.isFinite(timestamp) || timestamp <= Date.now()) {
        setError("Kelajakdagi ijro muddatini tanlang.");
        return;
      }
    }

    if (!action || !task || !user || busy) return;

    try {
      if (action === "accept") {
        await actions.acceptTask.mutateAsync(task.id);
      }

      if (action === "submit") {
        await actions.submitReport.mutateAsync({
          id: task.id,
          payload: {
            report_text: reportText || task.reportText || "",
          },
        });
      }

      if (action === "sign") {
        await approvals.signTask.mutateAsync(task.id);
      }

      if (action === "return") {
        await approvals.returnTask.mutateAsync({ id: task.id, reason });
      }

      if (action === "cancel") {
        await actions.cancelTask.mutateAsync({ id: task.id, reason });
      }

      if (action === "deadline") {
        if (!deadline) throw new Error("Yangi muddatni kiriting.");

        await actions.changeDeadline.mutateAsync({
          id: task.id,
          dueAt: new Date(`${deadline}:00+05:00`).toISOString(),
          reason,
        });
      }

      setAction(null);
      setError("");
      setNotice("Amal muvaffaqiyatli bajarildi.");
    } catch (exception) {
      setError(
        exception instanceof Error ? exception.message : "Amal bajarilmadi.",
      );
    }
  }

  return (
    <section className={`task-detail-responsive w-full min-w-0 space-y-3 lg:space-y-6 ${canSubmit ? "task-mobile-submit-flow" : ""}`}>
      {/* Page heading */}
      <Link
        to="/tasks"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft size={18} />
        Topshiriqlar reyestri
      </Link>

      <header className="min-w-0 rounded-[20px] border bg-card p-3.5 shadow-sm lg:p-7">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-primary">{task.number}</span>

          <StatusBadge status={task.status} />

          {task.isMayorTask && (
            <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
              Hokim topshirig'i
            </span>
          )}
        </div>

        <h1 className="mt-2 break-words text-lg font-semibold leading-6 tracking-tight lg:mt-3 lg:text-3xl lg:leading-tight">
          {task.title}
        </h1>

        <dl className="mt-3 grid min-w-0 grid-cols-2 gap-x-3 gap-y-3 rounded-2xl bg-muted p-3 lg:mt-5 lg:gap-x-6 lg:gap-y-4 lg:p-4 2xl:grid-cols-4 [&>div]:min-w-0 [&_dd]:break-words">

          <div>
            <dt className="text-xs text-muted-foreground">
              Topshiriq bergan
            </dt>
            <dd className="mt-1 break-words text-xs font-semibold lg:text-sm lg:font-medium">
              {task.creatorName}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-muted-foreground">
              Berilgan sana
            </dt>
            <dd className="mt-1 text-xs font-semibold tabular-nums lg:text-sm lg:font-medium">
              {formatDate(task.createdAt)}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-muted-foreground">
              Umumiy ijro muddati
            </dt>
            <dd className="mt-1 text-xs font-semibold tabular-nums lg:text-sm lg:font-medium">
              {formatDate(task.dueAt)}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-muted-foreground">
              {task.completedAt
                ? "Yakunlangan"
                : "Joriy bosqich muddati"}
            </dt>
            <dd className={delay
              ? "mt-1 text-sm font-semibold text-destructive tabular-nums"
              : "mt-1 text-sm font-medium tabular-nums"}>
              {formatDate(task.completedAt ?? task.stageDueAt)}
            </dd>
          </div>

        </dl>

        {!isCancelled && (
<div className="mt-3 border-t pt-1 lg:mt-7 lg:pt-6">
          <TaskDisclosure
            title="Ijro bosqichlari"
            desktopTitleClass="mb-5 text-sm font-semibold"
          >
            <ol className="grid gap-2 py-2 sm:grid-cols-5 sm:gap-0 lg:py-0">
            {steps.map((step, index) => {
              const completed =
                index < activeStep ||
                (task.status === "COMPLETED" && index === activeStep);

              const active =
                index === activeStep && task.status !== "COMPLETED";

              return (
                <li
                  key={step.status}
                  className="relative flex items-center gap-3 sm:flex-col sm:gap-2 sm:text-center"
                >
                  {index < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={
                        completed
                          ? "workflow-connector bg-primary/40"
                          : "workflow-connector bg-border"
                      }
                    />
                  )}

                  <div
                    className={
                      completed
                        ? "flex size-9 shrink-0 items-center justify-center rounded-full lg:size-12 border border-[#bdd7c8] bg-accent text-primary"
                        : active
                          ? "flex size-9 shrink-0 items-center justify-center rounded-full lg:size-12 border border-gold bg-gold-soft text-gold-foreground"
                          : "flex size-9 shrink-0 items-center justify-center rounded-full lg:size-12 border bg-muted text-muted-foreground"
                    }
                  >
                    {completed ? (
                      <CheckCircle2 size={23} strokeWidth={1.8} />
                    ) : (
                      <Clock3 size={22} strokeWidth={1.7} />
                    )}
                  </div>

                  <div>
                    <p className="text-sm font-semibold">{isReturned && active ? "Tuzatishda" : step.label}</p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {completed
                        ? "Yakunlandi"
                        : active
                          ? (isReturned ? "Qayta ijroda" : "Joriy bosqich")
                          : "Kutilmoqda"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
          </TaskDisclosure>
        </div>
          )}
      </header>

      {delay && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
          <AlertCircle size={22} className="shrink-0" />

          <div>
            <p className="font-semibold">Bosqich muddati o'tgan</p>

            <p className="mt-1 text-sm">
              Mas'ul: {delay.responsibleName}. Kechikish:{" "}
              {Math.floor(delay.minutes / 1440)} kun{" "}
              {Math.floor((delay.minutes % 1440) / 60)} soat.
            </p>
          </div>
        </div>
      )}

      {isReturned && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#eadbb9] bg-[#faf5e9] p-3 lg:gap-4 lg:p-5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#f1e5ca] text-[#976f2b]">
            <Clock3 size={22} />
          </div>

          <div className="min-w-0">
            <p className="font-semibold text-[#805f29]">
              Topshiriq tuzatishga qaytarilgan
            </p>

            {task.returnReason && (
              <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-6 text-[#826d48]">
                {task.returnReason}
              </p>
            )}

            {user.role === "EXECUTOR" && (
              <p className="mt-2 text-xs text-[#917544]">
                Kamchiliklarni bartaraf etib, hisobotni qayta topshiring.
              </p>
            )}
          </div>
        </div>
      )}

      {isCancelled && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#ecd8d5] bg-[#fbf2f0] p-3 lg:gap-4 lg:p-5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#f5e0dc] text-[#ad5049]">
            <span aria-hidden="true" className="text-2xl font-medium">
              ×
            </span>
          </div>

          <div className="min-w-0">
            <p className="font-semibold text-[#9d4540]">
              Topshiriq bekor qilingan
            </p>

            {task.cancellationReason && (
              <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-6 text-[#885b56]">
                {task.cancellationReason}
              </p>
            )}
          </div>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          {notice}
        </div>
      )}

      {error && !action && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="task-detail-grid grid min-w-0 gap-3 lg:gap-5 xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_390px]">
        <div className="space-y-5">
          <section className="min-w-0 rounded-[18px] border bg-card p-3.5 shadow-sm lg:rounded-[20px] lg:p-6">
            <h2 className="text-base font-semibold tracking-tight">
              Topshiriq mazmuni
            </h2>

            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600 lg:mt-4 lg:text-base lg:leading-7">
              {task.description}
            </p>

            <div className="mt-3 grid min-w-0 grid-cols-2 gap-3 border-t pt-3 lg:mt-5 lg:gap-4 lg:pt-5 [&>div]:min-w-0 [&_p]:break-words">
              <div>
                <p className="text-xs text-muted-foreground">Yo'nalish</p>
                <p className="mt-1 break-words text-xs font-semibold lg:text-base lg:font-medium">
                  {
                    task.directionName
                  }
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Mas'ul ijrochi</p>
                <p className="mt-1 break-words text-xs font-semibold lg:text-base lg:font-medium">
                  {task.executorName}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Dastlabki muddat
                </p>
                <p className="mt-1 break-words text-xs font-semibold lg:text-base lg:font-medium">
                  {formatDate(task.originalDueAt)}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Talab qilingan hisobot
                </p>
                <p className="mt-1 break-words text-xs font-semibold lg:text-base lg:font-medium">
                  {requirementLabels[task.requirement]}
                </p>
              </div>
            </div>
          </section>

          {/* Documents */}
          <section className="task-mobile-documents rounded-[20px] border bg-card shadow-[0_5px_24px_rgba(23,62,59,0.035)]">
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b p-3.5 lg:gap-3 lg:p-5">
              <div>
                <h2 className="text-base font-semibold tracking-tight">
                  Hujjatlar va hisobotlar
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {task.documents.length} ta hujjat va versiya
                </p>

                {["PHOTO", "LIVE_PHOTO"].includes(task.requirement) &&
                  ["IN_PROGRESS", "RETURNED"].includes(task.status) && (
                    <p className="mt-2 text-xs font-medium text-[#89682a]">
                      Jonli kamera orqali surat talab qilinadi
                    </p>
                  )}
              </div>

              {hasPermission(user.role, PERMISSIONS.SUBMIT_REPORT) &&
                !["NEW", "COMPLETED", "CANCELLED"].includes(task.status) &&
                ["PHOTO", "LIVE_PHOTO", "DOCUMENT"].includes(task.requirement) && (
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => setCameraDialogOpen(true)}
                    className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2.5 rounded-2xl bg-[#176b5f] px-5 text-sm font-semibold text-[#faf9f4] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#12594f] hover:shadow-md active:scale-[0.98]"
                  >
                    <LiveCameraIcon size={20} strokeWidth={1.8} />
                    Suratga olish
                  </button>
                )}

              {cameraDialogOpen && (
                <CameraDocumentDialog
                  initialMode="camera"
                  user={user}
                  tasks={[task]}
                  onClose={() => setCameraDialogOpen(false)}
                  onUploaded={() => {
                    setCameraDialogOpen(false);
                    setError("");
                    setNotice("Hujjat muvaffaqiyatli biriktirildi.");
                  }}
                />
              )}

              {hasPermission(user.role, PERMISSIONS.SUBMIT_REPORT) &&
                !["NEW", "COMPLETED", "CANCELLED"].includes(task.status) &&
                !["PHOTO", "LIVE_PHOTO", "TEXT_ONLY"].includes(task.requirement) && (
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium text-primary hover:bg-blue-50">
                    <Upload size={17} />
                    {uploading ? "Yuklanmoqda..." : "Fayl biriktirish"}

                    <input
                      type="file"
                      accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png,.heic"
                      disabled={uploading}
                      className="sr-only"
                      onChange={async (event) => {
                        const file = event.target.files?.[0];
                        event.target.value = "";

                        if (!file) return;

                        setUploading(true);
                        setError("");

                        try {
                          const data = new FormData();
                          data.append("file", file);
                          data.append("channel", "WEB");
                          data.append("live_photo", "false");

                          await documents.uploadDocument.mutateAsync({
                            taskId: task.id,
                            data,
                          });
                          setNotice("Hujjat biriktirildi.");
                        } catch (exception) {
                          setError(
                            exception instanceof Error
                              ? exception.message
                              : "Yuklash muvaffaqiyatsiz.",
                          );
                        } finally {
                          setUploading(false);
                        }
                      }}
                    />
                  </label>
                )}
            </div>

            <div className="divide-y">
              {task.documents.map((document) => (
                <div key={document.id} className="flex min-w-0 items-start gap-2.5 p-3 lg:gap-4 lg:p-5">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-primary">
                    <FileText size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="break-all text-[13px] font-semibold leading-5 lg:text-sm">
                      {document.name}
                    </p>

                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <span
                        className={[
                          "rounded-lg px-2 py-1 text-[11px] font-medium",
                          document.scanStatus === "SAFE"
                            ? "bg-[#e2f0e7] text-[#287454]"
                            : document.scanStatus === "PENDING"
                              ? "bg-[#f5ead4] text-[#89682a]"
                              : "bg-[#f9e7e6] text-[#b44e54]",
                        ].join(" ")}
                      >
                        {document.scanStatus === "SAFE"
                          ? "Tekshirilgan"
                          : document.scanStatus === "PENDING"
                            ? "Tekshirilmoqda"
                            : "Tekshiruvdan o‘tmadi"}
                      </span>

                      {document.livePhoto && (
                        <span className="rounded-lg bg-[#e4edf7] px-2 py-1 text-[11px] font-medium text-[#436c9d]">
                          Jonli surat
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {document.uploadedBy} · {document.channel}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {formatDate(document.uploadedAt)}
                      {" · "}
                      {document.version}-versiya
                      {" · "}
                      {(document.size / 1024).toFixed(1)} KB
                    </p>

                    <p title={document.checksum} className="mt-2 hidden font-mono text-[11px] text-muted-foreground lg:block">
                      SHA-256: {document.checksum.slice(0, 12)}...{document.checksum.slice(-8)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPreview(document);
                      setPreviewOpened(false);
                    }}
                    aria-label="Hujjatni ko'rish"
                    className="flex size-11 shrink-0 items-center justify-center rounded-lg border text-primary hover:bg-blue-50"
                  >
                    <Eye size={19} />
                  </button>
                </div>
              ))}

              {task.documents.length === 0 && (
                <p className="p-4 text-center text-xs text-muted-foreground lg:p-8 lg:text-sm">
                  Hozircha hujjat biriktirilmagan.
                </p>
              )}
            </div>

            {task.reportText && (
              <div className="border-t p-3.5 lg:p-5">
                <h3 className="mb-2 text-sm font-semibold">Matnli hisobot</h3>
                <p className="whitespace-pre-wrap text-sm text-slate-600">
                  {task.reportText}
                </p>
              </div>
            )}

            {user.role === "EXECUTOR" &&
              task.requirement === "TEXT_ONLY" &&
              ["IN_PROGRESS", "RETURNED"].includes(task.status) && (
                <div className="border-t p-3.5 lg:p-5">
                  <label className="mb-2 block text-sm font-medium">
                    Matnli hisobot
                  </label>

                  <textarea
                    value={reportText}
                    onChange={(event) => setReportText(event.target.value)}
                    rows={4}
                    className="min-h-24 w-full min-w-0 resize-y rounded-2xl border bg-[#f8faf7] p-3 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 lg:text-sm"
                    placeholder="Bajarilgan ishlar to'g'risida hisobot..."
                  />
                </div>
              )}
          </section>

          {/* Comments */}
          <section className="task-mobile-comments min-w-0 rounded-[18px] border bg-card p-3.5 shadow-sm lg:rounded-[20px] lg:p-5">
            
            <TaskDisclosure
              title="Izohlar va ko'rsatmalar"
              count={(commentQuery.data ?? task.comments).length}
            >
              

            <div className="mt-3 space-y-2.5 lg:mt-4 lg:space-y-4">
              {commentQuery.isError && (
                <div className="flex items-center justify-between rounded-xl bg-red-50 p-3 text-sm text-destructive">
                  Izohlarni yangilab bo'lmadi.

                  <button
                    type="button"
                    className="font-medium underline"
                    onClick={() => void commentQuery.refetch()}
                  >
                    Qayta urinish
                  </button>
                </div>
              )}

              {(commentQuery.data ?? task.comments).map((item) => (
                <article key={item.id} className="rounded-2xl bg-[#f3f6f2] p-3 lg:p-4">
                  <div className="flex flex-wrap justify-between gap-2">
                    <p className="text-sm font-semibold">{item.authorName}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(item.createdAt)}
                    </p>
                  </div>

                  <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-5 lg:leading-6">
                    {item.text}
                  </p>
                </article>
              ))}

              {(commentQuery.data ?? task.comments).length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Izohlar mavjud emas.
                </p>
              )}
            </div>

            {hasPermission(user.role, PERMISSIONS.COMMENT) && (
              <form
                className="mt-5 space-y-3"
                onSubmit={async (event) => {
                  event.preventDefault();

                  try {
                    if (busy || !comment.trim()) return;

                    await actions.addComment.mutateAsync({
                      id: task.id,
                      text: comment.trim(),
                    });
                    setComment("");
                    setError("");
                  } catch (exception) {
                    setError(
                      exception instanceof Error
                        ? exception.message
                        : "Izoh saqlanmadi.",
                    );
                  }
                }}
              >
                <textarea
                  required
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Izoh yoki ko'rsatma yozing..."
                  rows={3}
                  className="min-h-24 w-full min-w-0 resize-y rounded-2xl border bg-[#f8faf7] p-3 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 lg:text-sm"
                />

                <button className="min-h-11 w-full rounded-2xl bg-primary px-4 text-sm font-semibold text-white active:scale-[0.98] lg:w-auto">
                  Izoh yuborish
                </button>
              </form>
            )}
          
            </TaskDisclosure>
          </section>
        </div>

        <aside className="space-y-5">
          {/* Actions */}
          {!taskClosed && hasAvailableActions && (
            <section className="task-mobile-actions min-w-0 rounded-[18px] border bg-card p-3.5 shadow-sm lg:rounded-[20px] lg:p-5">
              <h2 className="text-base font-semibold tracking-tight">
                Topshiriq amallari
              </h2>

              <div className="mt-3 grid gap-2 lg:mt-4 lg:block lg:space-y-3">
                {canAccept && (
                  <button
                    type="button"
                    onClick={() => openAction("accept")}
                    className="min-h-12 w-full rounded-2xl bg-primary font-medium text-white transition hover:bg-primary/90"
                  >
                    Qabul qildim
                  </button>
                )}

                {canSubmit && (
                  <button
                    type="button"
                    onClick={() => openAction("submit")}
                    className="min-h-12 w-full rounded-2xl bg-primary font-medium text-white transition hover:bg-primary/90"
                  >
                    Hisobotni topshirish
                  </button>
                )}

                {canSign && (
                  <>
                    <button
                      type="button"
                      onClick={() => openAction("sign")}
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary font-medium text-white transition hover:bg-primary/90"
                    >
                      <PenLine size={18} />
                      Imzolash
                    </button>

                    <button
                      type="button"
                      onClick={() => openAction("return")}
                      className="min-h-11 w-full rounded-2xl border border-[#e5d6b4] bg-[#f7efdd] text-sm font-medium text-[#805f29] hover:bg-[#efe1c5]"
                    >
                      Tuzatishga qaytarish
                    </button>
                  </>
                )}

                {canChangeDeadline && (
                  <button
                    type="button"
                    onClick={() => openAction("deadline")}
                    className="min-h-11 w-full rounded-2xl border text-sm font-medium transition hover:bg-muted"
                  >
                    Muddatni o'zgartirish
                  </button>
                )}

                {canCancel && (
                  <button
                    type="button"
                    onClick={() => openAction("cancel")}
                    className="min-h-11 w-full rounded-2xl border border-red-200 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    Topshiriqni bekor qilish
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Signatures */}
          <section className="task-mobile-signatures min-w-0 rounded-[18px] border bg-card p-3.5 shadow-sm lg:rounded-[20px] lg:p-5">
            
            <TaskDisclosure
              title="Imzo zanjiri"
              
            >
              

            <div className="mt-5 space-y-4">
              {(["DEPUTY", "FINAL"] as const).map((stage) => {
                const signature = signatures.find(
                  (item) => item.stage === stage,
                );

                return (
                  <div key={stage} className="flex items-start gap-3">
                    <div
                      className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
                        signature
                          ? "bg-emerald-50 text-success"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {signature ? (
                        <CheckCircle2 size={19} />
                      ) : (
                        <Clock3 size={19} />
                      )}
                    </div>

                    <div>
                      <p className="text-sm font-medium">
                        {stage === "DEPUTY" ? "Birinchi imzo" : "Yakuniy imzo"}
                      </p>

                      {signature ? (
                        <>
                          <p className="mt-1 text-xs text-slate-600">
                            {signature.signerName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(signature.signedAt)}
                          </p>
                        </>
                      ) : (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Imzo qo'yilmagan
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          
            </TaskDisclosure>
          </section>

          {/* Timeline */}
          <section className="task-mobile-history min-w-0 rounded-[18px] border bg-card p-3.5 shadow-sm lg:rounded-xl lg:p-5">
            
            <TaskDisclosure
              title="Harakatlar tarixi"
              count={task.timeline.length}
            >
              

            <div className="mt-5 space-y-5 border-l border-slate-200 pl-4">
              {[...task.timeline].reverse().map((event) => (
                <article key={event.id} className="relative">
                  <span className="absolute -left-5.25 top-1.5 size-2.5 rounded-full border-2 border-white bg-primary" />

                  <p className="text-sm font-medium">{event.action}</p>

                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {event.actorName}
                    <br />
                    {formatDate(event.occurredAt)}
                  </p>

                  {event.reason && (
                    <p className="mt-2 rounded-md bg-slate-50 p-2 text-xs text-slate-600">
                      {event.reason}
                    </p>
                  )}
                </article>
              ))}
            </div>
          
            </TaskDisclosure>
          </section>
        </aside>
      </div>

      {action && (
        <OfficeDialog
          title={actionLabels[action]}
          description={`${task.number} topshirig'i bo'yicha amalni tasdiqlang.`}
          onClose={() => setAction(null)}
          footer={
            <>
              <button
                onClick={() => setAction(null)}
                className="min-h-11 rounded-xl border px-4"
              >
                Orqaga
              </button>

              <button
                disabled={busy || actionInvalid}
                onClick={confirmAction}
                className={action === "cancel"
                  ? "min-h-11 rounded-xl bg-destructive px-5 font-medium text-white transition-all disabled:cursor-not-allowed disabled:bg-[#e5e7e6] disabled:text-[#87908c]"
                  : "min-h-11 rounded-xl bg-primary px-5 font-medium text-white transition-all disabled:cursor-not-allowed disabled:bg-[#dce4e0] disabled:text-[#60756d]"}
              >
                {busy ? "Bajarilmoqda..." : "Tasdiqlash"}
              </button>
            </>
          }
        >

          {action === "deadline" && (
            <div className="mb-4">
              <label className="mb-2 block text-sm font-medium">
                Yangi ijro muddati <span className="text-destructive">*</span>
              </label>

              <input
                type="datetime-local"
                value={deadline}
                onChange={(event) => setDeadline(event.target.value)}
                className="min-h-12 w-full rounded-xl border px-3"
              />
            </div>
          )}

          {["return", "cancel", "deadline"].includes(action) && (
            <div className="space-y-2">
              <label
                htmlFor="task-action-reason"
                className="block text-sm font-medium text-[#304943]"
              >
                {reasonLabel}

                {reasonRequired ? (
                  <span className="ml-1 text-[#bd4646]">*</span>
                ) : (
                  <span className="ml-1 text-xs font-normal text-muted-foreground">
                    (ixtiyoriy)
                  </span>
                )}
              </label>

              <textarea
                id="task-action-reason"
                rows={4}
                disabled={busy}
                required={reasonRequired}
                aria-required={reasonRequired}
                aria-describedby={
                  reasonMissing ? "reason-hint" : undefined
                }
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);
                  setError("");
                }}
                placeholder={reasonLabel + "ni yozing..."}
                className="min-h-28 w-full resize-y rounded-2xl border border-[#d9dfda] bg-[#f8f9f5] p-4 text-sm leading-6 outline-none transition focus:border-[#176b5f] focus:ring-4 focus:ring-[#176b5f]/10 disabled:opacity-60"
              />

              {reasonMissing && (
                <p
                  id="reason-hint"
                  className="text-xs leading-5 text-muted-foreground"
                >
                  {reasonHint}
                </p>
              )}
            </div>
          )}

          {reportMissing && (
            <p className="rounded-xl border border-[#eadcba] bg-[#faf3e3] p-3 text-sm text-[#886929]">
              Hisobotni topshirish uchun avval hisobot matnini kiriting.
            </p>
          )}

          {["accept", "submit", "sign"].includes(action) && (
            <p className="rounded-xl bg-gold-soft p-4 text-sm leading-6 text-gold-foreground">
              Amal bajarilgach, topshiriqning holati va harakatlar
              tarixi yangilanadi.
            </p>
          )}

          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-[#f4e0e0] p-3 text-sm text-destructive">
              {error}
            </p>
          )}

        </OfficeDialog>
      )}

      {preview && (
        <OfficeDialog
          title={preview.name}
          description={`${preview.uploadedBy} · ${formatDate(preview.uploadedAt)}`}
          extraWide
          onClose={() => setPreview(null)}
          footer={
            <>
              <button
                onClick={() => setPreview(null)}
                className="min-h-11 rounded-xl border px-4"
              >
                Yopish
              </button>

              <button
                disabled={busy || !previewOpened || preview.scanStatus !== "SAFE"}
                onClick={async () => {
                  try {
                    await documents.markViewed.mutateAsync({
                      taskId: task.id,
                      documentId: preview.id,
                    });
                    setPreview(null);
                  } catch (exception) {
                    setError(
                      exception instanceof Error
                        ? exception.message
                        : "Hujjatni tasdiqlashda xatolik.",
                    );
                  }
                }}
                className="flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 font-medium text-white"
              >
                <CheckCircle2 size={17} />
                Ko'rib chiqildi
              </button>
            </>
          }
        >

          {preview.url ? (
            <ReviewDocumentViewer
              key={`${preview.id}-${preview.version}`}
              file={preview}
              onReady={setPreviewOpened}
            />
          ) : (
            <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed bg-muted/40 p-8 text-center">
              <FileText size={32} className="text-muted-foreground" />

              <p className="text-sm font-semibold">
                Hujjatni ochib bo'lmadi
              </p>

              <p className="text-xs text-muted-foreground">
                Fayl havolasi mavjud emas yoki muddati tugagan.
              </p>
            </div>
          )}

          <div className="mt-5 space-y-2 rounded-xl bg-muted p-4">
            <p className="text-sm font-medium">
              {preview.version}-versiya
            </p>

            <p className="break-all font-mono text-xs text-muted-foreground">
              SHA-256: {preview.checksum}
            </p>
          </div>

        </OfficeDialog>
      )}
    </section>
  );
}





