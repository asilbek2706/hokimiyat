import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string()
    .trim()
    .min(1, "Topshiriq nomini kiriting.")
    .max(200, "Topshiriq nomi 200 belgidan oshmasligi kerak."),

  description: z.string()
    .trim()
    .min(1, "Topshiriq matnini kiriting."),

  directionId: z.string()
    .min(1, "Yo'nalishni tanlang."),

  groupId: z.string().min(1, "Telegram guruhini tanlang."),

  executorId: z.string()
    .min(1, "Mas'ul ijrochini tanlang."),

  dueAt: z.string()
    .min(1, "Ijro muddatini belgilang.")
    .refine((value) => {
      if (!value) return true;

      const date = Date.parse(`${value}:00+05:00`);

      return Number.isFinite(date) && date > Date.now();
    }, "Ijro muddati hozirgi vaqtdan keyin bo'lishi kerak."),

  requirement: z.enum([
    "DOCUMENT",
    "EXCEL",
    "SIGNED_PDF",
    "PHOTO",
    "LIVE_PHOTO",
    "TEXT_ONLY",
  ]),
});

export type CreateTaskForm = z.infer<typeof createTaskSchema>;
