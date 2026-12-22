import axios from "axios";
import { LiveCamera } from "../../shared/components/files/live-camera";
import { Camera, FolderOpen } from "lucide-react";
import { useState } from "react";
import { LoaderCircle, Upload } from "lucide-react";
import { OfficeDialog } from "../../shared/components/overlays/office-dialog";
import { OfficeSelect } from "../../shared/components/forms/office-select";
import { FileUploader } from "../../shared/components/files/file-uploader";
import { useDocumentMutations } from "@/controllers/documents/use-document-controller";
import { getCameraCapture } from "@/shared/lib/camera-capture";
import { useQueryClient } from "@tanstack/react-query";
import type { Task, User } from "../../shared/types/domain";

interface UploadDocumentDialogProps {
  initialMode?: "file" | "camera";
  user: User;
  tasks: Task[];
  onClose: () => void;
  onUploaded: () => void;
}

export function UploadDocumentDialog({
  initialMode = "file",
  tasks,
  onClose,
  onUploaded,
}: UploadDocumentDialogProps) {
  const [taskId, setTaskId] = useState(
    tasks.length === 1 ? tasks[0].id : "",
  );

  const [mode, setMode] = useState<"file" | "camera">(initialMode);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { uploadDocument } = useDocumentMutations();
  const queryClient = useQueryClient();

  const available = tasks.filter(
    (task) => !["NEW", "COMPLETED", "CANCELLED"].includes(task.status),
  );

  const selected = available.find((task) => task.id === taskId);

  const existing = selected?.documents.some((item) => item.name === file?.name);

  if (available.length === 0) {
    return (
      <OfficeDialog
        title="Hujjat yuklash"
        onClose={onClose}
        footer={
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-2xl bg-primary px-6 text-sm font-medium text-white transition hover:bg-primary/90"
          >
            Tushunarli
          </button>
        }
      >
        <div className="flex flex-col items-center px-4 py-8 text-center">
          <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-[#e3eee9] text-[#176b5f]">
            <FolderOpen size={30} strokeWidth={1.7} />
          </div>

          <h3 className="text-base font-semibold text-[#173e3b]">
            Faol topshiriqlar mavjud emas
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Yangi topshiriq ijrochi tomonidan qabul qilingandan
            so'ng unga hujjat biriktirish mumkin.
          </p>
        </div>
      </OfficeDialog>
    );
  }

  async function submit() {
    if (!selected || !file || !file.size || loading) return;

    setLoading(true);
    setError("");

    try {
      const capture = getCameraCapture(file);

      if (capture && capture.taskId !== selected.id) {
        throw new Error("Surat boshqa topshiriqqa tegishli.");
      }

      if (["PHOTO", "LIVE_PHOTO"].includes(selected.requirement) && !capture) {
        throw new Error("Jonli kamera orqali suratga oling.");
      }

      const data = new FormData();

      data.append("file", file);
      data.append("channel", "WEB");
      data.append("live_photo", capture ? "true" : "false");

      if (capture) {
        data.append("captured_at", capture.capturedAt);

        if (capture.original) {
          data.append("original_file", capture.original);
        }

        if (capture.location) {
          data.append("capture_location", capture.location);
        }
      }

      await uploadDocument.mutateAsync({
        taskId: selected.id,
        data,
      });

      await queryClient.invalidateQueries({
        queryKey: ["tasks", "full-registry"],
      });
      onUploaded();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;

        setError(
          !status
            ? "Server bilan bog'lanib bo'lmadi."
            : status === 401
              ? "Sessiya tugagan. Qayta tizimga kiring."
              : status === 403
                ? "Hujjat yuklashga ruxsatingiz yo'q."
                : status === 404
                  ? "Topshiriq topilmadi."
                  : status === 413
                    ? "Fayl hajmi ruxsat etilgan chegaradan oshgan."
                    : status === 400
                      ? "Fayl formati, hajmi va topshiriq talablarini tekshiring."
                      : "Hujjat yuklanmadi. Qayta urinib ko'ring.",
        );
      } else {
        setError(
          error instanceof Error
            ? error.message
            : "Faylni yuklashda xatolik yuz berdi.",
        );
      }

    } finally {
      setLoading(false);
    }
  }

  return (
    <OfficeDialog
      title={mode === "camera" || ["PHOTO", "LIVE_PHOTO"].includes(selected?.requirement ?? "") ? "Jonli suratga olish" : "Hujjat yuklash"}
      description={tasks.length === 1 ? tasks[0].title : "Hujjat yoki surat biriktiriladigan topshiriqni tanlang."}
      onClose={() => {
        if (!loading) onClose();
      }}
      footer={
        <>
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="min-h-11 rounded-lg border px-5 text-sm font-medium hover:bg-muted"
          >
            Bekor qilish
          </button>

          <button
            type="button"
            disabled={!selected || !file || !file.size || loading}
            onClick={submit}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Upload size={17} />
            )}

            {loading ? "Yuklanmoqda..." : "Yuklash"}
          </button>
        </>
      }
    >
      <div className="min-w-0 space-y-3 lg:space-y-5">
        <div>
          <label
            htmlFor="upload-task"
            className="mb-2 block text-sm font-medium"
          >
            Topshiriq
          </label>

          <OfficeSelect
            id="upload-task" disabled={loading}
            value={taskId}
            onChange={(event) => {
              setTaskId(event.target.value);
              setFile(null);
              if (event.target.value === "") setMode(initialMode);
              setError("");
            }}
            className="min-h-11 w-full rounded-lg border bg-card px-3 text-sm"
          >
            <option value="">Topshiriqni tanlang</option>

            {available.map((task) => (
              <option key={task.id} value={task.id}>
                {`${task.number} · ${task.title}`}
              </option>
            ))}
          </OfficeSelect>

          {!available.length && (
            <p className="mt-2 text-sm text-muted-foreground">
              Hujjat yuklash uchun faol topshiriq mavjud emas.
            </p>
          )}
        </div>

        {(selected || available.length > 0) && (
          <div className="min-w-0 space-y-3 lg:space-y-4">
            {!["PHOTO", "LIVE_PHOTO"].includes(selected?.requirement ?? "") && (
              <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#e9ede7] p-1.5">
                {[
                  {
                    value: "file" as const,
                    label: "Fayl tanlash",
                    icon: FolderOpen,
                  },
                  {
                    value: "camera" as const,
                    label: "Kamera",
                    icon: Camera,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      type="button"
                      key={item.value}
                      disabled={loading}
                      aria-pressed={mode === item.value}
                      onClick={() => {
                        if (mode === item.value) return;

                        setMode(item.value);
                        setFile(null);
                        setError("");
                      }}
                      className={`flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-medium transition-all ${
                        mode === item.value
                          ? "bg-card text-primary shadow-sm"
                          : "text-muted-foreground hover:text-primary"
                      }`}
                    >
                      <Icon size={18} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}

            {["PHOTO", "LIVE_PHOTO"].includes(selected?.requirement ?? "") && (
              <div className="flex items-center gap-2 rounded-2xl bg-[#f5ead3] p-3 text-xs leading-5 text-[#805d25] lg:p-4 lg:text-sm">
                <Camera size={20} className="shrink-0" />
                Suratni hozir kamerada oling. Galereyadan yuklash mumkin emas.
              </div>
            )}

            {!selected ? (
              <div className="rounded-2xl border border-dashed border-[#bdcec4] bg-[#edf2ed] p-6 text-center">
                <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-2xl bg-[#dce9df] text-primary">
                  {mode === "camera" ? (
                    <Camera size={26} />
                  ) : (
                    <FolderOpen size={26} />
                  )}
                </div>

                <p className="text-sm font-semibold">
                  {mode === "camera"
                    ? "Suratga olish uchun topshiriqni tanlang"
                    : "Fayl yuklash uchun topshiriqni tanlang"}
                </p>

                <p className="mt-2 text-xs text-muted-foreground">
                  Yuqoridagi ro'yxatdan kerakli topshiriqni tanlang.
                </p>
              </div>
            ) : ["PHOTO", "LIVE_PHOTO"].includes(selected.requirement) || mode === "camera" ? (
              <LiveCamera
                key={selected.id}
                taskId={selected.id}
                taskNumber={selected.number}
                disabled={loading}
                onChange={(value) => {
                  setFile(value);
                  setError("");
                }}
              />
            ) : (
              <FileUploader
                value={file}
                disabled={loading}
                onChange={(value) => {
                  setFile(value);
                  setError("");
                }}
              />
            )}
          </div>
        )}

        {existing && (
          <div className="rounded-lg bg-[#f6ecd6] p-4 text-sm text-[#846122]">
            Shu nomdagi hujjat mavjud. Yangi versiya yaratiladi.
          </div>
        )}

        {selected && selected.signatures.length > 0 && (
          <div className="rounded-lg bg-[#f6ecd6] p-4 text-sm text-[#846122]">
            Yangi hujjat yuklanganda qayta imzolash talab qilinishi mumkin.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-lg bg-[#f9e7e6] p-4 text-sm text-destructive"
          >
            {error}
          </div>
        )}
      </div>
    </OfficeDialog>
  );
}


