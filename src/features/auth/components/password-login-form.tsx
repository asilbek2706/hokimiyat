import { useState } from "react";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  LoaderCircle,
  ArrowRight,
  CircleAlert,
} from "lucide-react";

import {
  useAuthenticationController,
} from "@/controllers/auth/use-authentication-controller";

export function PasswordLoginForm() {
  const controller = useAuthenticationController();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);

  const valid = Boolean(
    username.trim() && password,
  );

  return (
    <div>
      <div className="mb-6 flex size-16 items-center justify-center rounded-[21px] bg-[#e2eee7] text-primary">
        <LockKeyhole size={29} strokeWidth={1.7} />
      </div>

      <h2 className="text-3xl font-semibold tracking-tight text-[#173e3b]">
        Tizimga kirish
      </h2>

      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Login va parolingizni kiriting.
      </p>

      <form
        className="mt-7 space-y-5"
        onSubmit={(event) => {
          event.preventDefault();

          if (!valid || controller.isPending) return;

          controller.passwordLogin.mutate(
            { username, password },
            {
              onSettled: () => {
                setPassword("");
                setVisible(false);
              },
            },
          );
        }}
      >
        <label className="block space-y-2">
          <span className="text-sm font-semibold">
            Login
          </span>

          <input
            autoComplete="username"
            value={username}
            disabled={controller.isPending}
            onChange={(event) => {
              setUsername(event.target.value);
              controller.passwordLogin.reset();
            }}
            required
            className="min-h-14 w-full rounded-2xl border bg-[#f7f8f3] px-4 outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-semibold">
            Parol
          </span>

          <div className="flex min-h-14 items-center rounded-2xl border bg-[#f7f8f3] focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
            <input
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              disabled={controller.isPending}
              onChange={(event) => {
                setPassword(event.target.value);
                controller.passwordLogin.reset();
              }}
              required
              className="min-w-0 flex-1 bg-transparent px-4 py-4 outline-none"
            />

            <button
              type="button"
              aria-label={
                visible
                  ? "Parolni yashirish"
                  : "Parolni ko'rsatish"
              }
              aria-pressed={visible}
              onClick={() => setVisible(!visible)}
              className="px-4 text-muted-foreground"
            >
              {visible
                ? <EyeOff size={20} />
                : <Eye size={20} />}
            </button>
          </div>
        </label>

        {controller.error && (
          <div
            role="alert"
            className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <CircleAlert size={19} className="shrink-0" />
            {controller.error}
          </div>
        )}

        <button
          type="submit"
          disabled={!valid || controller.isPending}
          className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl bg-[#176b5f] font-semibold text-white transition hover:bg-[#12594f] disabled:opacity-50"
        >
          {controller.isPending ? (
            <LoaderCircle
              size={21}
              className="animate-spin"
            />
          ) : (
            <>
              Kirish
              <ArrowRight size={19} />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
