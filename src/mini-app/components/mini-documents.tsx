import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  FileText,
  FileSpreadsheet,
  FileImage,
  Eye,
  X,
  Clock3,
  CircleCheck,
  TriangleAlert,
} from "lucide-react";

import type { TaskRecord } from "@/controllers/tasks/use-task-actions";

import { DocumentViewer } from "@/shared/components/files/document-viewer";
import { formatFileSize } from "@/shared/lib/format-file-size";
import { mapTaskDocument } from "@/services/tasks/mappers/task-document.mapper";

import "../styles/mini-documents.css";

type DocumentRecord = TaskRecord["documents"][number];

interface MiniDocumentsProps {
  documents: TaskRecord["documents"];
}

function getFileAppearance(name: string) {
  const extension = name.split(".").pop()?.toLowerCase();

  if (extension === "pdf") {
    return {
      icon: FileText,
      style: "bg-[#fbe9e7] text-[#be5454]",
    };
  }

  if (extension === "xlsx" || extension === "xls") {
    return {
      icon: FileSpreadsheet,
      style: "bg-[#e2f0e7] text-[#287454]",
    };
  }

  if (
    ["jpg", "jpeg", "png", "heic", "webp"].includes(
      extension ?? "",
    )
  ) {
    return {
      icon: FileImage,
      style: "bg-[#f5ead4] text-[#99712e]",
    };
  }

  return {
    icon: FileText,
    style: "bg-[#e6edf8] text-[#496b9c]",
  };
}

interface PreviewProps {
  document: DocumentRecord;
  onClose: () => void;
}

function MobilePreview({
  document,
  onClose,
}: PreviewProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;

    if (!element) return;

    element.showModal();

    return () => {
      element.close();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label="Hujjatni ko‘rish"
      className="mini-document-preview"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-[#e0e8e1] bg-[#fdfefa] px-4 py-4">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-sm font-semibold text-[#173e3b]">
              {document.name}
            </h2>

            <p className="mt-1 text-xs text-[#72847c]">
              {formatFileSize(document.size)}
              {" · "}
              v{document.version}
            </p>
          </div>

          <button
            type="button"
            aria-label="Yopish"
            onClick={onClose}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#e8efe9] text-[#173e3b] transition active:scale-90"
          >
            <X size={21} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-auto p-2">
          <DocumentViewer
            key={`${document.id}-${document.version}`}
            file={mapTaskDocument(document)}
          />
        </div>
      </div>
    </dialog>
  );
}

export function MiniDocuments({
  documents,
}: MiniDocumentsProps) {
  const [selectedId, setSelectedId] = useState("");

  const current = documents.filter(
    (document) => document.is_current,
  );

  const selected = current.find(
    (document) =>
      document.id === selectedId &&
      document.scan_status === "SAFE" &&
      Boolean(document.url),
  );

  if (!current.length) return null;

  return (
    <>
      <section className="rounded-[24px] border border-[#e1e8e2] bg-[#fdfefa] p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-[#173e3b]">
            Biriktirilgan fayllar
          </h2>

          <span className="rounded-full bg-[#e5eee8] px-3 py-1 text-xs font-medium text-[#176b5f]">
            {current.length} ta
          </span>
        </div>

        <div className="space-y-3">
          {current.map((document) => {
            const appearance = getFileAppearance(document.name);

            const Icon = appearance.icon;

            const safe = document.scan_status === "SAFE";
            const pending = document.scan_status === "PENDING";

            const canOpen = safe && Boolean(document.url);

            return (
              <article
                key={document.id}
                className="rounded-[18px] border border-[#e2e9e3] bg-[#f7f9f5] p-3.5"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${appearance.style}`}
                  >
                    <Icon size={23} strokeWidth={1.7} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3
                      className="truncate text-sm font-semibold"
                      title={document.name}
                    >
                      {document.name}
                    </h3>

                    <p className="mt-1 text-xs text-[#72847c]">
                      {formatFileSize(document.size)}
                      {" · "}
                      v{document.version}
                    </p>
                  </div>

                  {canOpen && (
                    <button
                      type="button"
                      aria-label={`${document.name} faylini ko‘rish`}
                      onClick={() => setSelectedId(document.id)}
                      className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#e2eee6] text-[#176b5f] transition active:scale-90"
                    >
                      <Eye size={20} />
                    </button>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#e3eae4] pt-3">
                  <span className="text-[11px] text-[#72847c]">
                    {new Date(document.uploaded_at).toLocaleString(
                      "uz-UZ",
                      {
                        timeZone: "Asia/Tashkent",
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      },
                    )}
                  </span>

                  {safe ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#287454]">
                      <CircleCheck size={14} />
                      {document.url
                        ? "Tekshirilgan"
                        : "Havola mavjud emas"}
                    </span>
                  ) : pending ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#99712e]">
                      <Clock3 size={14} />
                      Tekshirilmoqda
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#b44e54]">
                      <TriangleAlert size={14} />
                      Rad etilgan
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {selected && (
        <MobilePreview
          document={selected}
          onClose={() => setSelectedId("")}
        />
      )}
    </>
  );
}
