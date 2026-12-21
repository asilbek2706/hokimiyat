import { useEffect, useRef, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { ShieldCheck, RefreshCw, LoaderCircle } from "lucide-react";

import { useSessionStore } from "@/stores/auth/session.store";
import { authenticateTelegram } from "../telegram/telegram-auth";
import { getTelegramInitData, initializeTelegram } from "../telegram/telegram";

export function MiniAppGuard() {
  const user = useSessionStore((state) => state.user);

  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );

  const request = useRef<Promise<void> | null>(null);

  const telegram = Boolean(getTelegramInitData());

  useEffect(() => {
    if (!telegram) return;

    initializeTelegram();

    let active = true;

    if (!request.current) {
      request.current = authenticateTelegram();
    }

    request.current
      .then(() => {
        if (active) setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("error");
      });

    return () => {
      active = false;
    };
  }, [telegram, attempt]);

  function retry() {
    request.current = null;
    setStatus("loading");
    setAttempt((current) => current + 1);
  }

  if (telegram && status === "loading") {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-[#f4f6f3] px-6">
        <div className="flex size-20 items-center justify-center rounded-3xl bg-[#173e3b] text-[#d4b574]">
          <ShieldCheck size={38} strokeWidth={1.5} />
        </div>

        <h1 className="text-xl font-semibold text-[#173e3b]">Hokimlik</h1>

        <div
          role="status"
          className="flex items-center gap-2 text-sm text-[#64776e]"
        >
          <LoaderCircle size={18} className="animate-spin" />
          Tizimga kirilmoqda...
        </div>
      </main>
    );
  }

  if ((telegram && status === "error") || !user) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f4f6f3] px-5">
        <section className="w-full max-w-sm rounded-3xl border border-[#e1e7e1] bg-[#fdfefa] p-7 text-center">
          <ShieldCheck size={42} className="mx-auto text-[#176b5f]" />

          <h1 className="mt-5 text-xl font-semibold text-[#173e3b]">
            Tizimga kirish
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#64776e]">
            {telegram
              ? "Telegram orqali kirish amalga oshmadi. Akkauntingiz tizimga biriktirilganini tekshiring."
              : "Davom etish uchun tizimga kiring yoki ilovani Telegram orqali oching."}
          </p>

          {telegram ? (
            <button
              type="button"
              onClick={retry}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#176b5f] text-sm font-semibold text-white"
            >
              <RefreshCw size={17} />
              Qayta urinish
            </button>
          ) : (
            <Link
              to="/login"
              className="mt-6 flex min-h-12 items-center justify-center rounded-2xl bg-[#176b5f] text-sm font-semibold text-white"
            >
              Telefon orqali kirish
            </Link>
          )}
        </section>
      </main>
    );
  }

  if (user.role !== "EXECUTOR") {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f4f6f3] px-6">
        <div className="max-w-sm text-center">
          <ShieldCheck size={40} className="mx-auto text-[#176b5f]" />

          <h1 className="mt-4 text-xl font-semibold">Ijrochi kabineti</h1>

          <p className="mt-3 text-sm text-muted-foreground">
            Ushbu mobil kabinet hozircha ijrochilar uchun mo‘ljallangan.
          </p>

          <Link to="/" className="mt-5 inline-block font-medium text-[#176b5f]">
            Asosiy kabinetga qaytish
          </Link>
        </div>
      </main>
    );
  }

  return <Outlet />;
}
