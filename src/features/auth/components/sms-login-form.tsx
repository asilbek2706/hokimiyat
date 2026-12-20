import {
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  Clock3,
  LoaderCircle,
  LockKeyhole,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

import { useLoginController } from "@/controllers/auth/use-login-controller";

function formatTimer(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

export function SmsLoginForm() {
  const controller = useLoginController();

  const otp = controller.step === "otp";

  return (
    <div>
      {otp && (
        <button
          type="button"
          disabled={controller.loading}
          onClick={controller.back}
          className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-[#b18c48]"
        >
          <ArrowLeft size={17} />
          Raqamni o'zgartirish
        </button>
      )}

      <div className="mb-6 flex size-16 items-center justify-center rounded-[21px] bg-[#e2eee7] text-primary">
        {otp ? (
          <MessageSquareText size={29} strokeWidth={1.7} />
        ) : (
          <LockKeyhole size={29} strokeWidth={1.7} />
        )}
      </div>

      <h2 className="text-3xl font-semibold tracking-tight text-[#173e3b]">
        {otp ? "Kodni tasdiqlang" : "Tizimga kirish"}
      </h2>

      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {otp
          ? `${controller.maskedPhone} raqamiga kelgan SMS kodni kiriting.`
          : "Xizmat kabinetingizga kirish uchun tizimda ro'yxatdan o'tgan telefon raqamingizni kiriting."}
      </p>

      <form
        className="mt-7 space-y-5"
        onSubmit={(event) => {
          event.preventDefault();

          if (otp) {
            void controller.verifyOtp();
          } else {
            void controller.requestOtp();
          }
        }}
      >
        {!otp ? (
          <div>
            <label
              htmlFor="login-phone"
              className="mb-2.5 block text-sm font-semibold"
            >
              Telefon raqami
            </label>

            <div className="flex min-h-14 items-center gap-3 rounded-2xl border border-[#d5ded6] bg-[#f7f8f3] px-4 transition-all focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
              <Smartphone size={20} className="shrink-0 text-primary" />

              <span className="font-semibold text-[#244b45]">+998</span>

              <span className="h-6 w-px bg-[#d2dbd3]" />

              <input
                id="login-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="90 123 45 67"
                value={controller.phone}
                disabled={controller.loading}
                onChange={(event) => controller.changePhone(event.target.value)}
                className="min-w-0 flex-1 bg-transparent py-4 text-base font-medium tracking-wide outline-none"
              />
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <label htmlFor="otp-code" className="text-sm font-semibold">
                Tasdiqlash kodi
              </label>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3e9d3] px-3 py-1.5 text-xs font-semibold tabular-nums text-[#896529]">
                <Clock3 size={14} />
                {formatTimer(controller.expiresSeconds)}
              </span>
            </div>

            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="••••••"
              maxLength={8}
              value={controller.code}
              disabled={controller.loading}
              onChange={(event) => controller.changeCode(event.target.value)}
              className="min-h-16 w-full rounded-2xl border border-[#d5ded6] bg-[#f7f8f3] px-4 text-center text-2xl font-semibold tracking-[0.35em] tabular-nums outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10"
            />

            {controller.message && (
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                {controller.message}
              </p>
            )}
          </div>
        )}

        {controller.error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-[#efd5d1] bg-[#faece9] p-4 text-sm leading-6 text-[#a14540]"
          >
            <CircleAlert size={19} className="mt-0.5 shrink-0" />

            {controller.error}
          </div>
        )}

        <button
          type="submit"
          disabled={
            controller.loading ||
            (otp
              ? !controller.codeValid || controller.expiresSeconds === 0
              : !controller.phoneValid)
          }
          className="group flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#176b5f] px-5 font-semibold text-[#faf9f4] transition-all duration-200 hover:bg-[#12594f] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {controller.loading ? (
            <LoaderCircle size={21} className="animate-spin" />
          ) : (
            <>
              {otp ? "Tasdiqlash" : "SMS kodni olish"}

              <ArrowRight
                size={19}
                className="transition-transform group-hover:translate-x-1"
              />
            </>
          )}
        </button>

        {otp && (
          <button
            type="button"
            disabled={controller.loading || controller.resendSeconds > 0}
            onClick={() => void controller.requestOtp()}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium text-primary transition-colors hover:bg-[#e8eee7] disabled:text-muted-foreground"
          >
            <RefreshCw size={16} />

            {controller.resendSeconds > 0
              ? `Qayta yuborish (${controller.resendSeconds} soniya)`
              : "Kodni qayta yuborish"}
          </button>
        )}
      </form>

      <div className="mt-7 flex items-start gap-3 border-t pt-5">
        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-primary" />

        <p className="text-xs leading-5 text-muted-foreground">
          Tizimdan faqat ro'yxatdan o'tgan vakolatli xodimlar foydalanishi
          mumkin. SMS kodingizni boshqa shaxslarga bermang.
        </p>
      </div>
    </div>
  );
}
