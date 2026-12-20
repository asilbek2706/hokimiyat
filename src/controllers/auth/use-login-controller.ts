import { runAuthentication } from "@/services/auth/authentication-lock";
import { useEffect, useRef, useState } from "react";

import { authService } from "@/services/auth/auth.service";
import { useSessionStore } from "@/stores/auth/session.store";
import { getApiError } from "@/shared/api/error";

export function useLoginController() {
  const authenticate = useSessionStore(
    (state) => state.authenticate,
  );

  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [maskedPhone, setMaskedPhone] = useState("");

  const [step, setStep] = useState<"phone" | "otp">("phone");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [resendSeconds, setResendSeconds] = useState(0);
  const [expiresSeconds, setExpiresSeconds] = useState(0);

  const resendAt = useRef(0);
  const expiresAt = useRef(0);
  const busy = useRef(false);

  const fullPhone = `+998${phone}`;

  const phoneValid = /^\d{9}$/.test(phone);
  const codeValid = /^\d{4,8}$/.test(code);

  useEffect(() => {
    if (step !== "otp") return;

    const timer = window.setInterval(() => {
      const now = Date.now();

      setResendSeconds(
        Math.max(0, Math.ceil((resendAt.current - now) / 1000)),
      );

      setExpiresSeconds(
        Math.max(0, Math.ceil((expiresAt.current - now) / 1000)),
      );
    }, 1000);

    return () => window.clearInterval(timer);
  }, [step]);

  function changePhone(value: string) {
    let digits = value.replace(/\D/g, "");

    if (digits.length > 9 && digits.startsWith("998")) {
      digits = digits.slice(3);
    }

    setPhone(digits.slice(0, 9));
    setError("");
  }

  function changeCode(value: string) {
    setCode(value.replace(/\D/g, "").slice(0, 8));
    setError("");
  }

  async function requestOtp() {
    if (busy.current || Date.now() < resendAt.current) return;

    if (!phoneValid) {
      setError("Telefon raqamini to'liq kiriting.");
      return;
    }

    busy.current = true;
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await authService.requestOtp(fullPhone);

      const now = Date.now();

      resendAt.current =
        now + response.resend_in * 1000;

      expiresAt.current =
        now + response.expires_in * 1000;

      setResendSeconds(response.resend_in);
      setExpiresSeconds(response.expires_in);

      setMaskedPhone(response.phone);
      setMessage(response.detail);

      setCode("");
      setStep("otp");
    } catch (exception) {
      setError(getApiError(exception));
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  async function verifyOtp() {
    if (busy.current) return;

    if (!codeValid) {
      setError("Tasdiqlash kodini to'liq kiriting.");
      return;
    }

    if (Date.now() >= expiresAt.current) {
      setError("Kod muddati tugagan. Yangi kod so'rang.");
      return;
    }

    busy.current = true;
    setLoading(true);
    setError("");

    try {
      await runAuthentication(async () => {
        const response = await authService.verifyOtp(
          fullPhone,
          code,
        );

        await authenticate(response);
      });
    } catch (exception) {
      setError(getApiError(exception));
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  function back() {
    if (busy.current) return;

    setStep("phone");
    setCode("");
    setError("");
    setMessage("");
    setMaskedPhone("");

    resendAt.current = 0;
    expiresAt.current = 0;

    setResendSeconds(0);
    setExpiresSeconds(0);
  }

  return {
    phone,
    code,
    maskedPhone,
    step,
    loading,
    error,
    message,
    phoneValid,
    codeValid,
    resendSeconds,
    expiresSeconds,
    changePhone,
    changeCode,
    requestOtp,
    verifyOtp,
    back,
  };
}

