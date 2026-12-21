import { z } from "zod";

export function createEmployeeSchema(editing: boolean) {
  return z.object({
    full_name: z.string()
      .trim()
      .min(1, "Ism va familiyani kiriting.")
      .max(255, "F.I.Sh. 255 belgidan oshmasligi kerak."),

    username: z.string()
      .trim()
      .max(150, "Login 150 belgidan oshmasligi kerak.")
      .refine(
        (value) => !editing || value.length > 0,
        "Loginni kiriting.",
      )
      .refine(
        (value) => !value || /^[\p{L}\p{N}_.@+-]+$/u.test(value),
        "Loginda bo'sh joy yoki noto'g'ri belgi mavjud.",
      ),

    phone: z.string()
      .trim()
      .refine(
        (value) => !value || /^\+998\d{9}$/.test(value),
        "Telefon raqamini +998901234567 shaklida kiriting.",
      ),

    position: z.string()
      .trim()
      .max(255, "Lavozim 255 belgidan oshmasligi kerak."),

    telegram_id: z.string()
      .trim()
      .max(64, "Telegram ID juda uzun.")
      .refine(
        (value) => !value || /^\d+$/.test(value),
        "Telegram ID faqat raqamlardan iborat bo'lishi kerak.",
      ),

    role: z.string().min(1, "Xodim rolini tanlang."),
    direction: z.string(),
    mahalla: z.string(),
    active: z.boolean(),
  }).superRefine((data, ctx) => {
    if (data.role === "DEPUTY" && !data.direction) {
      ctx.addIssue({
        code: "custom",
        path: ["direction"],
        message: "Hokim o'rinbosari uchun yo'nalishni tanlang.",
      });
    }
  });
}
