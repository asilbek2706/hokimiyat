import { useForm, useController } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createTaskSchema,
  type CreateTaskForm,
} from "./schemas/create-task.schema";
import { useQuery } from "@tanstack/react-query";
import { demoEnabled } from "@/stores/auth/session.store";
import { useTaskMutations } from "@/controllers/tasks/use-task-actions";
import { directionsService } from "@/services/directions/directions.service";
import { groupsService } from "@/services/groups/groups.service";
import { mahallasService } from "@/services/mahallas/mahallas.service";
import { usersService } from "@/services/users/users.service";
import { OfficeSelect } from "../../shared/components/forms/office-select";
import { useEffect, useRef, useState } from "react";
import {
  X,
  FilePlus2,
  Send,
  ClipboardCheck,
  PenLine,
  ShieldCheck,
  FileText,
  Info,
} from "lucide-react";
import { directions as demoDirections } from "../../mocks/data";
import { useSessionStore } from "../auth/session.store";
import { useTaskStore } from "./task.store";
import {
  executors as demoExecutors,
  groups as demoGroups,
  mahallas as demoMahallas,
  requirementLabels,
} from "./task.constants";
import type { DocumentRequirement } from "../../shared/types/domain";

interface CreateTaskDialogProps {
  onClose: () => void;
  onCreated: (taskId: string) => void;
}

const fieldClass =
  "min-h-12 w-full rounded-lg border border-input aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/10 bg-card px-4 text-sm transition-colors hover:border-primary/40 focus:border-primary";

export function CreateTaskDialog({
  onClose,
  onCreated,
}: CreateTaskDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const user = useSessionStore((state) => state.user);
  const createTask = useTaskStore((state) => state.createTask);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTaskForm>({
    resolver: zodResolver(createTaskSchema),
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      title: "",
      description: "",
      directionId: user?.directionId ?? "",
      groupId: "",
      executorId: "",
      dueAt: "",
      requirement: "DOCUMENT",
    },
  });

  const titleField = useController({ control, name: "title" }).field;
  const descriptionField = useController({ control, name: "description" }).field;
  const directionField = useController({ control, name: "directionId" }).field;
  const groupField = useController({ control, name: "groupId" }).field;
  const executorField = useController({ control, name: "executorId" }).field;
  const deadlineField = useController({ control, name: "dueAt" }).field;
  const requirementField = useController({ control, name: "requirement" }).field;

  const { value: title, onChange: setTitle } = titleField;
  const { value: description, onChange: setDescription } = descriptionField;
  const { value: directionId, onChange: setDirectionId } = directionField;
  const { value: groupId, onChange: setGroupId } = groupField;
  const { value: executorId, onChange: setExecutorId } = executorField;
  const { value: dueAt, onChange: setDueAt } = deadlineField;
  const { value: requirement, onChange: setRequirement } = requirementField;

  function fieldError(name: keyof CreateTaskForm) {
    const message = errors[name]?.message;

    if (!message) return null;

    return (
      <p
        id={`error-${name}`}
        role="alert"
        className="mt-1.5 text-xs font-medium text-destructive"
      >
        {message}
      </p>
    );
  }

  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      if (dialog?.open) dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const { createTask: createRemoteTask } = useTaskMutations();

  const directionsQuery = useQuery({
    queryKey: ["task-form", "directions"],
    queryFn: ({ signal }) =>
      directionsService.directionsList({ page_size: 100 }, signal),
    enabled: !demoEnabled && Boolean(user),
  });

  const groupsQuery = useQuery({
    queryKey: ["task-form", "groups"],
    queryFn: ({ signal }) =>
      groupsService.groupsList({ page_size: 100 }, signal),
    enabled: !demoEnabled && Boolean(user),
  });

  const mahallasQuery = useQuery({
    queryKey: ["task-form", "mahallas"],
    queryFn: ({ signal }) =>
      mahallasService.mahallasList({ page_size: 100 }, signal),
    enabled: !demoEnabled && Boolean(user),
  });

  const executorsQuery = useQuery({
    queryKey: ["task-form", "executors", directionId],
    queryFn: ({ signal }) =>
      usersService.usersList(
        {
          role: "EXECUTOR",
          is_active: true,
          direction: directionId,
          page_size: 100,
        },
        signal,
      ),
    enabled: !demoEnabled && Boolean(user) && Boolean(directionId),
  });

  const directions = demoEnabled
    ? demoDirections
    : (directionsQuery.data?.results ?? []);

  const groups = demoEnabled
    ? demoGroups
    : (groupsQuery.data?.results ?? []).map((item) => ({
        id: item.id,
        name: item.name,
        directionId: item.direction ?? "",
      }));

  const mahallas = demoEnabled
    ? demoMahallas
    : (mahallasQuery.data?.results ?? []);

  const executors = demoEnabled
    ? demoExecutors
    : (executorsQuery.data?.results ?? []).map((item) => ({
        id: item.id,
        name: item.full_name,
        directionId: item.direction ?? "",
        mahallaId: item.mahalla ?? undefined,
      }));

  const referenceQueries = [
    directionsQuery,
    groupsQuery,
    mahallasQuery,
    executorsQuery,
  ];

  const referenceLoading =
    !demoEnabled && referenceQueries.some((query) => query.isFetching);

  const referenceError =
    !demoEnabled && referenceQueries.some((query) => query.isError);

  if (!user) return null;

  const availableDirections = directions.filter(
    (item) => user.role !== "DEPUTY" || item.id === user.directionId,
  );

  const selectedExecutor = executors.find((item) => item.id === executorId);

  const selectedMahalla = mahallas.find(
    (item) => item.id === selectedExecutor?.mahallaId,
  );

  return (
    <dialog
      ref={dialogRef}
      className="task-dialog"
      aria-labelledby="create-task-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <form noValidate
        className="flex max-h-[inherit] flex-col overflow-hidden"
        onSubmit={handleSubmit(async () => {
          setError("");

          try {
            if (!demoEnabled) {
              if (createRemoteTask.isPending) return;

              const task = await createRemoteTask.mutateAsync({
                title: title.trim(),
                description: description.trim(),
                direction: directionId,
                executor: executorId,
                group: groupId || null,
                mahalla: selectedExecutor?.mahallaId || null,
                due_at: new Date(`${dueAt}:00+05:00`).toISOString(),
                requirement,
              });

              onCreated(task.id);
              return;
            }

            const taskId = createTask(
              {
                title,
                description,
                directionId,
                groupId,
                executorId,
                mahallaId: selectedExecutor?.mahallaId,
                dueAt: new Date(`${dueAt}:00+05:00`).toISOString(),
                requirement,
              },
              user,
            );

            onCreated(taskId);
          } catch (exception) {
            setError(
              exception instanceof Error
                ? exception.message
                : "Topshiriq yaratilmadi.",
            );
          }
        })}
      >
        {/* Modal header */}
        <header className="flex shrink-0 items-center gap-4 border-b px-5 py-5 md:px-7">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <FilePlus2 size={25} strokeWidth={1.7} />
          </div>

          <div className="min-w-0 flex-1">
            <h2
              id="create-task-title"
              className="text-xl font-semibold tracking-tight"
            >
              Yangi topshiriq
            </h2>

            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Topshiriqning mazmuni va ijro parametrlarini belgilang.
            </p>
          </div>

          <button
            type="button"
            aria-label="Modalni yopish"
            onClick={onClose}
            className="flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X size={21} />
          </button>
        </header>

        {/* Scrollable content */}
        <div className="min-h-0 overflow-y-auto">
          <div className="grid gap-6 p-5 md:p-7 lg:grid-cols-[minmax(0,1fr)_250px]">
            <div className="space-y-6">
              <section className="space-y-4">
                <h3 className="text-sm font-semibold text-foreground">
                  Topshiriq ma'lumotlari
                </h3>

                <div>
                  <label
                    htmlFor="new-task-title"
                    className="mb-2 block text-sm font-medium"
                  >
                    Topshiriq nomi
                    <span className="ml-1 text-destructive">*</span>
                  </label>

                  <input
                    id="new-task-title"
                      onBlur={titleField.onBlur}
                      aria-invalid={Boolean(errors.title)}
                      aria-describedby={errors.title ? "error-title" : undefined}
                    autoFocus
                    required
                    maxLength={200}
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="Topshiriqning qisqacha nomi"
                    className={fieldClass}
                  />
                    {fieldError("title")}

                  <div className="mt-1 flex justify-end text-xs text-muted-foreground">
                    {title.length}/200
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="new-task-description"
                    className="mb-2 block text-sm font-medium"
                  >
                    Topshiriq matni
                    <span className="ml-1 text-destructive">*</span>
                  </label>

                  <textarea
                    id="new-task-description"
                      onBlur={descriptionField.onBlur}
                      aria-invalid={Boolean(errors.description)}
                      aria-describedby={errors.description ? "error-description" : undefined}
                    rows={4}
                    required
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Bajarilishi lozim bo'lgan ishni batafsil yozing..."
                    className="w-full resize-y rounded-lg border border-input aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/10 bg-card p-4 text-sm leading-6"
                  />
                    {fieldError("description")}
                </div>
              </section>

              <section className="border-t pt-6">
                <h3 className="mb-4 text-sm font-semibold">
                  Ijro parametrlari
                </h3>

                <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="new-task-direction"
                      className="mb-2 block text-sm font-medium"
                    >
                      Yo'nalish *
                    </label>

                    <OfficeSelect
                      required
                      id="new-task-direction"
                      aria-invalid={Boolean(errors.directionId)}
                      aria-describedby={errors.directionId ? "error-directionId" : undefined}
                      value={directionId}
                      onChange={(event) => {
                        setDirectionId(event.target.value);
                        setGroupId("");
                        setExecutorId("");
                      }}
                      className={fieldClass}
                    >
                      <option value="">Tanlang</option>

                      {availableDirections.map((direction) => (
                        <option key={direction.id} value={direction.id}>
                          {direction.name}
                        </option>
                      ))}
                    </OfficeSelect>
                    {fieldError("directionId")}
                  </div>

                  <div>
                    <label
                      htmlFor="new-task-group"
                      className="mb-2 block text-sm font-medium"
                    >
                      Telegram guruhi
                    </label>

                    <OfficeSelect
                      id="new-task-group"
                      aria-invalid={Boolean(errors.groupId)}
                      aria-describedby={errors.groupId ? "error-groupId" : undefined}
                      disabled={!directionId}
                      value={groupId}
                      onChange={(event) => setGroupId(event.target.value)}
                      className={fieldClass}
                    >
                      <option value="">Tanlang</option>

                      {groups
                        .filter((group) => group.directionId === directionId)
                        .map((group) => (
                          <option key={group.id} value={group.id}>
                            {group.name}
                          </option>
                        ))}
                    </OfficeSelect>
                    {fieldError("groupId")}
                  </div>

                  <div>
                    <label
                      htmlFor="new-task-executor"
                      className="mb-2 block text-sm font-medium"
                    >
                      Mas'ul ijrochi *
                    </label>

                    <OfficeSelect
                      id="new-task-executor"
                      aria-invalid={Boolean(errors.executorId)}
                      aria-describedby={errors.executorId ? "error-executorId" : undefined}
                      required
                      disabled={!directionId}
                      value={executorId}
                      onChange={(event) => setExecutorId(event.target.value)}
                      className={fieldClass}
                    >
                      <option value="">Ijrochini tanlang</option>

                      {executors
                        .filter((item) => item.directionId === directionId)
                        .map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                    </OfficeSelect>
                    {fieldError("executorId")}
                  </div>

                  <div>
                    <label
                      htmlFor="new-task-mahalla"
                      className="mb-2 block text-sm font-medium"
                    >
                      Mahalla
                    </label>

                    <input
                      id="new-task-mahalla"
                      readOnly
                      value={selectedMahalla?.name ?? ""}
                      placeholder="Avtomatik aniqlanadi"
                      className={`${fieldClass} bg-muted text-muted-foreground`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="new-task-deadline"
                      className="mb-2 block text-sm font-medium"
                    >
                      Ijro muddati *
                    </label>

                    <input
                      id="new-task-deadline"
                      onBlur={deadlineField.onBlur}
                      aria-invalid={Boolean(errors.dueAt)}
                      aria-describedby={errors.dueAt ? "error-dueAt" : undefined}
                      required
                      type="datetime-local"
                      value={dueAt}
                      onChange={(event) => setDueAt(event.target.value)}
                      className={fieldClass}
                    />
                    {fieldError("dueAt")}

                    <p className="mt-1 text-xs text-muted-foreground">
                      Toshkent vaqti
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="new-task-requirement"
                      className="mb-2 block text-sm font-medium"
                    >
                      Talab qilinadigan hisobot *
                    </label>

                    <OfficeSelect
                      id="new-task-requirement"
                      aria-invalid={Boolean(errors.requirement)}
                      aria-describedby={errors.requirement ? "error-requirement" : undefined}
                      value={requirement}
                      onChange={(event) =>
                        setRequirement(
                          event.target.value as DocumentRequirement,
                        )
                      }
                      className={fieldClass}
                    >
                      {Object.entries(requirementLabels).map(
                        ([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ),
                      )}
                    </OfficeSelect>
                    {fieldError("requirement")}
                  </div>
                </div>
              </section>

              {referenceLoading && (
                <p role="status" className="text-sm text-muted-foreground">
                  Ma'lumotlar yuklanmoqda...
                </p>
              )}

              {referenceError && (
                <p role="alert" className="text-sm text-destructive">
                  Ma'lumotlarni serverdan yuklab bo'lmadi.
                </p>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-lg bg-[#f4e0e0] p-4 text-sm text-destructive"
                >
                  {error}
                </div>
              )}
            </div>

            {/* Contextual side panel */}
            <aside className="h-fit space-y-4">
              <div className="rounded-xl bg-muted p-5">
                <h3 className="font-semibold">Ijro jarayoni</h3>

                <div className="mt-6 space-y-5">
                  {[
                    {
                      label: "Qabul qilish",
                      detail: "Mas'ul ijrochi",
                      icon: ClipboardCheck,
                      color: "bg-[#dce9e4] text-[#286f5e]",
                    },
                    {
                      label: "Hisobot yuborish",
                      detail: "Ijro natijasi",
                      icon: FileText,
                      color: "bg-[#e0e8f0] text-[#496883]",
                    },
                    {
                      label: "Birinchi imzo",
                      detail: "Yo'nalish rahbari",
                      icon: PenLine,
                      color: "bg-[#f1e7d4] text-[#91682c]",
                    },
                    {
                      label: "Yakuniy imzo",
                      detail: "Yakuniy imzochi",
                      icon: ShieldCheck,
                      color: "bg-[#e8e3f0] text-[#796095]",
                    },
                  ].map(({ label, detail, icon: Icon, color }) => (
                    <div key={label} className="flex items-center gap-3">
                      <div
                        className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${color}`}
                      >
                        <Icon size={19} strokeWidth={1.8} />
                      </div>

                      <div>
                        <p className="text-xs font-semibold">{label}</p>

                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#cadfd3] bg-[#e3eee8] p-4">
                <Info size={18} className="mt-0.5 shrink-0 text-primary" />

                <p className="text-xs leading-5 text-[#365e50]">
                  Topshiriq faqat ikki imzo qo'yilgandan keyin bajarilgan deb
                  hisoblanadi.
                </p>
              </div>

              {user.role === "MAYOR" && (
                <div className="rounded-xl border border-[#ddd5e9] bg-[#eae7f3] p-4">
                  <p className="text-xs font-semibold text-[#685583]">
                    Hokim topshirig'i
                  </p>

                  <p className="mt-2 text-xs leading-5 text-[#796b8b]">
                    Ushbu topshiriq ustuvor bo'lib, ro'yxatlarda birinchi
                    ko'rsatiladi.
                  </p>
                </div>
              )}
            </aside>
          </div>
        </div>

        {/* Sticky footer */}
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t bg-card px-5 py-4 md:px-7">
          <p className="text-xs text-muted-foreground">* Majburiy maydonlar</p>

          <div className="ml-auto flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-12 rounded-lg border px-5 text-sm font-medium transition-colors hover:bg-muted"
            >
              Bekor qilish
            </button>

            <button
              type="submit"
              disabled={
                createRemoteTask.isPending || referenceLoading || referenceError
              }
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              <Send size={17} />
              {createRemoteTask.isPending
                ? "Yuborilmoqda..."
                : "Topshiriq berish"}
            </button>
          </div>
        </footer>
      </form>
    </dialog>
  );
}
