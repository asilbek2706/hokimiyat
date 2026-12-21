import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { inboxService } from "@/services/inbox/inbox.service";
import { tasksService } from "@/services/tasks/tasks.service";
import { useInboxMutations } from "@/controllers/inbox/use-inbox-controller";
import { useDirectionsOptions } from "@/controllers/administration/use-directory-options";
import { useEffect, useState } from "react";

import {
  AlertTriangle,
  Eye,
  FolderOpen,
  Link2,
  Send,
  Clock3,
  LoaderCircle,
} from "lucide-react";

import { useSessionStore } from "../auth/session.store";


import { formatDate } from "../tasks/task.constants";

type InboxDocument = Awaited<ReturnType<typeof inboxService.inboxRetrieve>>;

import type { TaskDocument } from "../../shared/types/domain";

import { PageHeader } from "../../shared/components/layout/page-header";
import { OfficeBadge } from "../../shared/components/data-display/office-badge";
import { OfficeDialog } from "../../shared/components/overlays/office-dialog";
import { OfficeSelect } from "../../shared/components/forms/office-select";
import { OfficeTooltip } from "../../shared/components/overlays/office-tooltip";
import { SearchInput } from "../../shared/components/filters/search-input";
import { FilePreview } from "../../shared/components/files/file-preview";
import { FileIcon } from "../../shared/components/files/file-icon";
import { EmptyState } from "../../shared/components/feedback/empty-state";
import { ExportButtons } from "../../shared/components/files/export-buttons";
import { formatDuration } from "../../shared/lib/format-duration";

export function UnclassifiedPage() {
  const user = useSessionStore((state) => state.user);

  

  const { attach } = useInboxMutations();

  const [now, setNow] = useState(() => Date.now());

  const [search, setSearch] = useState("");
  const [direction, setDirection] = useState("");
  const [overdue, setOverdue] = useState(false);

  const [selected, setSelected] = useState<InboxDocument | null>(null);

  const [preview, setPreview] = useState<TaskDocument | null>(null);

  const [taskId, setTaskId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000);

    return () => window.clearInterval(timer);
  }, []);

  const inbox = useQuery({
    queryKey: ["inbox", "list", user?.id, user?.role, direction],
    queryFn: ({ signal }) => inboxService.inboxList({
      direction: direction || undefined,
      page_size: 100,
    }, signal),
    enabled: Boolean(user),
  });

  const taskQuery = useQuery({
    queryKey: ["tasks", "inbox-options", user?.id, user?.role, selected?.direction],
    queryFn: ({ signal }) => tasksService.tasksList({
      direction: selected?.direction,
      page_size: 100,
    }, signal),
    enabled: Boolean(selected?.direction),
  });

  const directions = useDirectionsOptions(user?.role === "FINAL_SIGNER").data ?? [];

  if (!user) return null;

  const visible = (inbox.data?.results ?? []).filter((item) => !item.attached_task);

  function age(item: InboxDocument) {
    return Math.max(0, Math.floor((now - Date.parse(item.received_at)) / 60000));
  }

  const late = visible.filter((item) => age(item) >= 1440);

  const filtered = visible
    .filter((item) => {
      const text = [item.name, item.sender_name, (item.group_name || "Telegram")].join(" ").toLowerCase();

      return (
        text.includes(search.trim().toLowerCase()) &&
        (!direction || item.direction === direction) &&
        (!overdue || age(item) >= 1440)
      );
    })
    .sort((a, b) => Date.parse(a.received_at) - Date.parse(b.received_at));

  const available = selected
    ? (taskQuery.data?.results ?? []).filter((task) =>
        task.direction === selected.direction &&
        !["NEW", "COMPLETED", "CANCELLED"].includes(task.status) &&
        task.requirement !== "LIVE_PHOTO"
      )
    : [];

  const chosenTask = available.find((task) => task.id === taskId);

  async function openPreview(item: InboxDocument) {
    setLoading(true);
    setError("");

    try {
      const detail = await inboxService.inboxRetrieve(item.id);

      if (!detail.url) {
        throw new Error("Fayl mavjud emas.");
      }

      setPreview({
        id: detail.id,
        name: detail.name,
        mimeType: detail.mime_type,
        size: detail.size,
        version: 1,
        uploadedBy: detail.sender_name,
        uploadedAt: detail.received_at,
        channel: "TELEGRAM",
        checksum: detail.checksum,
        scanStatus: "PENDING",
        viewedBy: [],
        url: detail.url,
      });
    } catch {
      setError("Hujjatni ochish imkoni bo'lmadi.");
    } finally {
      setLoading(false);
    }
  }

  const canAttach =
    Boolean(selected) &&
    Boolean(chosenTask) &&
    !taskQuery.isFetching &&
    !taskQuery.isError &&
    !attach.isPending &&
    !loading;

  async function submit() {
    if (!selected || !user || !chosenTask || !canAttach) return;

    setLoading(true);
    setError("");

    try {
      await attach.mutateAsync({ id: selected.id, payload: { task: taskId } });

      setMessage(
        `${selected.name} hujjati ${chosenTask?.number} topshirig'iga biriktirildi.`,
      );

      setSelected(null);
      setTaskId("");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;

        setError(
          !status
            ? "Server bilan bog'lanib bo'lmadi."
            : status === 403
              ? "Hujjat biriktirishga ruxsatingiz yo'q."
              : status === 404
                ? "Hujjat yoki topshiriq topilmadi."
                : status === 400
                  ? "Hujjat yoki tanlangan topshiriq holatini tekshiring."
                  : "Hujjatni biriktirib bo'lmadi. Qayta urinib ko'ring.",
        );
      } else {
        setError("Hujjatni biriktirishda xatolik yuz berdi.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-5">
      <PageHeader
        title="Saralanmagan hujjatlar"
        description="Telegram guruhlaridan kelgan va topshiriqqa biriktirilmagan materiallar."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <button
          onClick={() => setOverdue(false)}
          className={`flex items-center gap-4 rounded-[20px] border bg-card p-5 text-left transition-all ${
            !overdue
              ? "border-primary/40 ring-2 ring-primary/5"
              : "hover:border-primary/30"
          }`}
        >
          <span className="flex size-13 shrink-0 items-center justify-center rounded-[17px] bg-accent text-primary">
            <FolderOpen size={25} strokeWidth={1.7} />
          </span>

          <span>
            <span className="block text-sm text-muted-foreground">
              Barcha materiallar
            </span>

            <span className="mt-1 block text-2xl font-semibold">
              {visible.length}
            </span>
          </span>
        </button>

        <button
          onClick={() => setOverdue(true)}
          className={`flex items-center gap-4 rounded-[20px] border bg-card p-5 text-left transition-all ${
            overdue
              ? "border-destructive/40 ring-2 ring-destructive/5"
              : "hover:border-destructive/30"
          }`}
        >
          <span className="flex size-13 shrink-0 items-center justify-center rounded-[17px] bg-[#f9e7e6] text-destructive">
            <AlertTriangle size={24} strokeWidth={1.7} />
          </span>

          <span>
            <span className="block text-sm text-muted-foreground">
              24 soatdan oshgan
            </span>

            <span className="mt-1 block text-2xl font-semibold text-destructive">
              {late.length}
            </span>
          </span>
        </button>
      </div>

      {message && (
        <div
          role="status"
          className="rounded-[16px] border border-[#c6dfd0] bg-[#e6f3eb] p-4 text-sm text-primary"
        >
          {message}
        </div>
      )}

      {error && !selected && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-[20px] border bg-card">
        <div className="flex flex-wrap items-center gap-3 border-b p-4">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Fayl, guruh yoki yuboruvchi..."
            className="w-full sm:min-w-60 sm:flex-1"
          />

          {user.role === "FINAL_SIGNER" && (
            <OfficeSelect
              aria-label="Yo'nalish"
              value={direction}
              onChange={(event) => setDirection(event.target.value)}
              className="min-h-11 rounded-lg border bg-card px-3"
            >
              <option value="">Barcha yo'nalishlar</option>

              {directions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </OfficeSelect>
          )}

          <ExportButtons
            filename="Saralanmagan-hujjatlar"
            report={{
              title: "Saralanmagan hujjatlar",
              description: `Jami ${filtered.length} ta material`,
              columns: [
                "Hujjat",
                "Guruh",
                "Yuboruvchi",
                "Qabul qilingan",
                "Kutilgan vaqt",
              ],
              rows: filtered.map((item) => [
                item.name,
                (item.group_name || "Telegram"),
                item.sender_name,
                formatDate(item.received_at),
                formatDuration(age(item)),
              ]),
            }}
          />
        </div>

        {inbox.isLoading ? (
          <div className="flex justify-center p-12">
            <LoaderCircle className="animate-spin text-primary" />
          </div>
        ) : inbox.isError ? (
          <div className="p-6 text-sm text-destructive">
            Hujjatlarni yuklashda xatolik yuz berdi.
            <button
              className="ml-3 underline"
              onClick={() => void inbox.refetch()}
            >
              Qayta urinish
            </button>
          </div>
        ) : !filtered.length ? (
          <EmptyState
            icon={FolderOpen}
            title="Saralanmagan hujjatlar topilmadi"
            description="Tanlangan filtrlar bo'yicha material mavjud emas."
          />
        ) : (
          <div className="divide-y">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="grid gap-4 p-5 transition-colors hover:bg-accent/20 md:grid-cols-2 xl:grid-cols-[1.6fr_1.4fr_1fr_auto] xl:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <FileIcon name={item.name} />

                  <div className="min-w-0">
                    <button
                      disabled={loading}
                      onClick={() => openPreview(item)}
                      className="block max-w-full truncate text-left text-sm font-semibold hover:text-primary"
                    >
                      {item.name}
                    </button>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.sender_name}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="flex items-center gap-2 text-sm font-medium">
                    <Send size={16} className="shrink-0 text-[#4786ad]" />

                    {(item.group_name || "Telegram")}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDate(item.received_at)}
                  </p>
                </div>

                <div>
                  <OfficeBadge variant={age(item) >= 1440 ? "danger" : "gold"}>
                    <Clock3 size={13} />
                    {formatDuration(age(item))}
                  </OfficeBadge>
                </div>

                <div className="flex items-center gap-2">
                  <OfficeTooltip label="Hujjatni ko'rish">
                    <button
                      type="button"
                      disabled={loading}
                      aria-label="Hujjatni ko'rish"
                      onClick={() => openPreview(item)}
                      className="flex size-11 items-center justify-center rounded-[14px] border text-primary transition-colors hover:bg-accent"
                    >
                      <Eye size={18} />
                    </button>
                  </OfficeTooltip>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setSelected(item);
                      setTaskId("");
                      setError("");
                      setMessage("");
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-[14px] bg-primary px-4 text-sm font-medium text-white transition-all hover:bg-primary/90 active:scale-[0.98]"
                  >
                    <Link2 size={17} />
                    Biriktirish
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {preview && (
        <FilePreview file={preview} onClose={() => setPreview(null)} />
      )}

      {selected && (
        <OfficeDialog
          title="Hujjatni biriktirish"
          description="Tegishli topshiriqni tanlang."
          onClose={() => {
            if (!loading) setSelected(null);
          }}
          footer={
            <>
              <button
                disabled={loading}
                onClick={() => setSelected(null)}
                className="min-h-11 rounded-lg border px-5 text-sm font-medium hover:bg-muted"
              >
                Bekor qilish
              </button>

              <button
                disabled={!canAttach}
                onClick={submit}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-white disabled:opacity-50"
              >
                {loading ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Link2 size={17} />
                )}
                Biriktirish
              </button>
            </>
          }
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-[16px] bg-muted p-4">
              <FileIcon name={selected.name} />

              <div className="min-w-0">
                <p className="break-all text-sm font-semibold">
                  {selected.name}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {(selected.group_name || "Telegram")}
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="attach-task"
                className="mb-2 block text-sm font-medium"
              >
                Topshiriq
              </label>

              <OfficeSelect
                id="attach-task" disabled={loading || taskQuery.isFetching || taskQuery.isError || !available.length}
                value={taskId}
                onChange={(event) => setTaskId(event.target.value)}
                className="min-h-11 w-full rounded-lg border bg-card px-3"
              >
                <option value="">
                  {taskQuery.isFetching
                    ? "Topshiriqlar yuklanmoqda..."
                    : taskQuery.isError
                      ? "Yuklashda xatolik"
                      : !available.length
                        ? "Mos topshiriq mavjud emas"
                        : "Topshiriqni tanlang"}
                </option>

                {available.map((task) => (
                  <option key={task.id} value={task.id}>
                    {`${task.number} · ${task.title}`}
                  </option>
                ))}
              </OfficeSelect>
            </div>

            {taskQuery.isError && (
              <div className="rounded-2xl border border-[#ecd8d5] bg-[#fbf2f0] p-4">
                <p className="text-sm text-[#9d4540]">
                  Topshiriqlarni yuklab bo'lmadi.
                </p>

                <button
                  type="button"
                  onClick={() => void taskQuery.refetch()}
                  disabled={taskQuery.isFetching}
                  className="mt-2 text-sm font-semibold text-primary hover:underline"
                >
                  Qayta urinish
                </button>
              </div>
            )}

            {!taskQuery.isFetching && !taskQuery.isError && !available.length && (
              <p className="text-sm text-muted-foreground">
                Ushbu yo'nalishda hujjat biriktirish mumkin bo'lgan topshiriq topilmadi.
              </p>
            )}

            {chosenTask && (
              <div className="rounded-[16px] border p-4">
                <p className="text-sm font-semibold">{chosenTask.title}</p>

                <p className="mt-2 text-xs text-muted-foreground">
                  Ijro muddati: {formatDate(chosenTask.due_at)}
                </p>
              </div>
            )}

            {chosenTask && ["DEPUTY_REVIEW", "FINAL_REVIEW"].includes(chosenTask.status) && (
              <div className="rounded-[14px] bg-[#f6ecd6] p-4 text-sm text-[#846122]">
                Yangi hujjat biriktirilganda amaldagi imzolar qayta olinishi
                talab qilinishi mumkin.
              </div>
            )}

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
        </OfficeDialog>
      )}
    </section>
  );
}
