import { useState } from "react";

import {
  Camera,
  FileUp,
  FileSpreadsheet,
  FileText,
  Image,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";

import { UploadDocumentDialog } from "@/features/documents/upload-document-dialog";

import { mapTaskDetail } from "@/services/tasks/mappers/task-detail.mapper";

import { useSessionStore } from "@/stores/auth/session.store";

import type { TaskRecord } from "@/controllers/tasks/use-task-actions";

interface TaskAttachmentsProps {
  task: TaskRecord;
}

const requirements = {
  EXCEL: {
    title: "Excel hujjati",
    description: "XLSX formatidagi faylni biriktiring",
    icon: FileSpreadsheet,
  },

  SIGNED_PDF: {
    title: "Imzolangan hujjat",
    description: "Imzolangan PDF faylni biriktiring",
    icon: FileText,
  },

  PHOTO: {
    title: "Surat biriktirish",
    description: "Galereyadan tanlang yoki suratga oling",
    icon: Image,
  },

  LIVE_PHOTO: {
    title: "Jonli surat",
    description: "Kamera orqali yangi suratga oling",
    icon: Camera,
  },

  DOCUMENT: {
    title: "Hujjat biriktirish",
    description: "Topshiriqqa tegishli faylni yuklang",
    icon: FileUp,
  },

  TEXT_ONLY: {
    title: "Matnli hisobot",
    description: "Hisobot matnini kiriting",
    icon: FileText,
  },
} as const;

export function TaskAttachments({
  task,
}: TaskAttachmentsProps) {
  const user = useSessionStore((state) => state.user);

  const [mode, setMode] = useState<
    "file" | "camera" | null
  >(null);

  const [uploaded, setUploaded] = useState(false);

  if (!user || task.executor !== user.id) return null;

  if (task.requirement === "TEXT_ONLY") return null;

  if (
    task.status !== "IN_PROGRESS" &&
    task.status !== "RETURNED"
  ) {
    return null;
  }

  const requirement = requirements[task.requirement];

  const Icon = requirement.icon;

  const liveOnly = task.requirement === "LIVE_PHOTO";

  const canUseCamera =
    liveOnly || task.requirement === "PHOTO";

  function open(nextMode: "file" | "camera") {
    setUploaded(false);
    setMode(nextMode);
  }

  return (
    <>
      <section className="rounded-[24px] border border-[#e0e8e1] bg-[#fdfefa] p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[#173e3b]">
            Ijro hujjatlari
          </h2>

          <span className="rounded-full bg-[#e8efe9] px-3 py-1 text-xs font-medium text-[#176b5f]">
            {task.documents.length} ta
          </span>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#f1f5ef] p-3.5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[#e0ede5] text-[#176b5f]">
            <Icon size={22} strokeWidth={1.8} />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#173e3b]">
              {requirement.title}
            </p>

            <p className="mt-1 text-xs leading-5 text-[#687e73]">
              {requirement.description}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {canUseCamera && (
            <button
              type="button"
              onClick={() => open("camera")}
              className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-[#176b5f] px-4 text-sm font-semibold text-white transition-all duration-200 active:scale-[0.97]"
            >
              <Camera size={21} />

              Suratga olish

              <ChevronRight
                size={18}
                className="ml-auto opacity-70"
              />
            </button>
          )}

          {!liveOnly && (
            <button
              type="button"
              onClick={() => open("file")}
              className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-[#d5e2d8] bg-[#f8faf6] px-4 text-sm font-semibold text-[#176b5f] transition-all duration-200 active:scale-[0.97]"
            >
              <FileUp size={21} />

              {task.requirement === "PHOTO"
                ? "Galereyadan tanlash"
                : "Fayl tanlash"}

              <ChevronRight
                size={18}
                className="ml-auto opacity-70"
              />
            </button>
          )}
        </div>

        {uploaded && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2.5 rounded-2xl bg-[#e4f2e8] p-3.5 text-sm font-medium text-[#287454]"
          >
            <CheckCircle2
              size={19}
              className="shrink-0"
            />

            Fayl muvaffaqiyatli yuklandi.
          </div>
        )}

        {liveOnly && (
          <p className="mt-3 text-xs leading-5 text-[#856629]">
            Ushbu topshiriq uchun faqat kamera orqali
            olingan yangi surat qabul qilinadi.
          </p>
        )}
      </section>

      {mode && (
        <UploadDocumentDialog
          initialMode={mode}
          user={user}
          tasks={[mapTaskDetail(task)]}
          onClose={() => setMode(null)}
          onUploaded={() => {
            setMode(null);
            setUploaded(true);
          }}
        />
      )}
    </>
  );
}
