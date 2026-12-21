import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  Building2,
  RefreshCw,
  WifiOff,
} from "lucide-react";

import { initializeSession } from "@/services/auth/session-initializer";
import { tokenManager } from "@/shared/api/token-manager";

import {
  demoEnabled,
  useSessionStore,
} from "@/stores/auth/session.store";

interface SessionProviderProps {
  children: ReactNode;
}

type SessionStatus = "loading" | "ready" | "error";

export function SessionProvider({
  children,
}: SessionProviderProps) {
  const [status, setStatus] = useState<SessionStatus>(() =>
    demoEnabled || !tokenManager.hasSession()
      ? "ready"
      : "loading",
  );

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (status !== "loading") return;

    let active = true;

    initializeSession()
      .then(() => {
        if (active) {
          setStatus("ready");
        }
      })
      .catch(() => {
        if (active) {
          setStatus("error");
        }
      });

    return () => {
      active = false;
    };
  }, [attempt, status]);

  function retry() {
    setStatus("loading");
    setAttempt((current) => current + 1);
  }

  function returnToLogin() {
    useSessionStore.getState().clearSession();
    setStatus("ready");
  }

  if (status === "ready") {
    return <>{children}</>;
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#eef1ed] px-5">
      <div className="flex w-full max-w-sm flex-col items-center text-center">
        <div className="relative mb-7">
          {status === "loading" && (
            <div className="absolute -inset-3 animate-spin rounded-[30px] border-2 border-transparent border-t-[#b99b5d]" />
          )}

          <div className="flex size-20 items-center justify-center rounded-[24px] bg-[#173e3b] text-[#d4b574] shadow-lg">
            {status === "loading" ? (
              <Building2 size={36} strokeWidth={1.7} />
            ) : (
              <WifiOff size={34} strokeWidth={1.7} />
            )}
          </div>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-[#173e3b]">
          {status === "loading"
            ? "Hokimlik"
            : "Ulanishda muammo"}
        </h1>

        <p
          role="status"
          className="mt-3 text-sm leading-6 text-[#687b74]"
        >
          {status === "loading"
            ? "Ish kabinetingiz tayyorlanmoqda..."
            : "Sessiyani tekshirib bo'lmadi. Internet aloqasini tekshiring va qayta urinib ko'ring."}
        </p>

        {status === "loading" && (
          <div className="mt-7 flex items-center gap-2">
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className="size-2 animate-pulse rounded-full bg-[#176b5f]"
                style={{
                  animationDelay: `${index * 150}ms`,
                }}
              />
            ))}
          </div>
        )}

        {status === "error" && (
          <div className="mt-7 flex w-full flex-col gap-3">
            <button
              type="button"
              onClick={retry}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#176b5f] px-5 text-sm font-semibold text-[#faf9f4] transition hover:bg-[#12564d]"
            >
              <RefreshCw size={18} />
              Qayta urinish
            </button>

            <button
              type="button"
              onClick={returnToLogin}
              className="min-h-12 rounded-2xl border border-[#d5ddd6] bg-[#faf9f5] px-5 text-sm font-medium text-[#173e3b] transition hover:bg-[#e3eee9]"
            >
              Sessiyadan chiqish
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
