import { z } from "zod";
import type { OrganizationModule } from "../types/organization.types";

export function createOrganizationSchema(
  module: OrganizationModule,
  managerChanged: boolean,
) {
  return z.object({
    name: z.string()
      .trim()
      .min(1, "Nomini kiriting.")
      .max(255, "Nom 255 belgidan oshmasligi kerak."),

    code: z.string().trim(),

    telegram_id: z.string().trim(),

    confirmed: z.boolean(),
  }).superRefine((data, ctx) => {
    if (module === "directions") {
      if (!data.code) {
        ctx.addIssue({
          code: "custom",
          path: ["code"],
          message: "Yo'nalish kodini kiriting.",
        });
      } else if (!/^[a-zA-Z0-9_-]+$/.test(data.code)) {
        ctx.addIssue({
          code: "custom",
          path: ["code"],
          message: "Faqat lotin harflari, raqamlar, tire va pastki chiziq ishlating.",
        });
      } else if (data.code.length > 50) {
        ctx.addIssue({
          code: "custom",
          path: ["code"],
          message: "Kod 50 belgidan oshmasligi kerak.",
        });
      }
    }

    if (module === "groups") {
      if (!data.telegram_id) {
        ctx.addIssue({
          code: "custom",
          path: ["telegram_id"],
          message: "Telegram guruh ID sini kiriting.",
        });
      } else if (!/^-?\d+$/.test(data.telegram_id)) {
        ctx.addIssue({
          code: "custom",
          path: ["telegram_id"],
          message: "Guruh ID sini raqamlar bilan kiriting. Masalan, -1001234567890.",
        });
      } else if (data.telegram_id.length > 64) {
        ctx.addIssue({
          code: "custom",
          path: ["telegram_id"],
          message: "Guruh ID si 64 belgidan oshmasligi kerak.",
        });
      }
    }

    if (managerChanged && !data.confirmed) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmed"],
        message: "Mas'ul xodimni biriktirishni tasdiqlang.",
      });
    }
  });
}
