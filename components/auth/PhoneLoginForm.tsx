"use client";

import { isAxiosError } from "axios";
import { Loader2, ShieldCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { appButton } from "@/components/app/ui";
import { authInputClass, authLabelClass } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { authApi } from "@/lib/api/auth";
import { getVerificationErrorMessage, verificationApi } from "@/lib/api/verification";
import { toPatient, useAuthStore } from "@/lib/stores/auth.store";
import { cn } from "@/lib/utils";

const JORDAN_MOBILE = /^(?:\+?962|00962|0)?7\d{8}$/;

function errorCode(error: unknown) {
  return isAxiosError(error) ? (error.response?.data as { code?: string } | undefined)?.code : undefined;
}

/** Sign-in with the phone number and a code sent on WhatsApp (or SMS). No password. */
export function PhoneLoginForm({ redirectTo }: { redirectTo?: string | null }) {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("auth");
  const tVerify = useTranslations("verification");
  const setAuth = useAuthStore((state) => state.setAuth);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const compactPhone = phone.replace(/[\s()-]/g, "");
  const phoneValid = JORDAN_MOBILE.test(compactPhone);

  const sendCode = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await verificationApi.requestPhoneCode(compactPhone, true);
      setCode("");
      setCodeSent(true);
    } catch (error) {
      toast.error(getVerificationErrorMessage(error, tVerify));
    } finally {
      setBusy(false);
    }
  };

  const signIn = async () => {
    setBusy(true);
    setProblem(null);
    try {
      const { data } = await authApi.phoneLogin(compactPhone, code);
      setAuth(toPatient(data.user), data.access_token);
      router.replace(redirectTo || `/${locale}/dashboard`);
    } catch (error) {
      const key = errorCode(error);
      if (key === "NO_ACCOUNT") setProblem(t("phoneNoAccount"));
      else if (key === "MULTIPLE_ACCOUNTS") setProblem(t("phoneMultipleAccounts"));
      else toast.error(getVerificationErrorMessage(error, tVerify));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!codeSent) {
          if (phoneValid) sendCode();
        } else if (code.length === 6) {
          signIn();
        }
      }}
    >
      <p className="text-[14.5px] leading-6 text-muted-foreground">{t("phoneHint")}</p>
      <label className="block space-y-1.5">
        <span className={authLabelClass}>{t("phone")}</span>
        <Input
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          placeholder="07X XXX XXXX"
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value);
            if (codeSent) setCodeSent(false);
          }}
          className={cn(authInputClass, "text-[18px] tracking-wide")}
        />
        {phone && !phoneValid ? <span className="text-[13px] text-rose-700">{tVerify("errors.INVALID_PHONE")}</span> : null}
      </label>

      {codeSent ? (
        <div className="space-y-3">
          <p className="flex items-center gap-2 text-[14.5px] font-medium text-foreground">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#104d49]" />
            {t("phoneCodeSent")}
          </p>
          <label className="block space-y-1.5">
            <span className={authLabelClass}>{t("phoneCodeLabel")}</span>
            <Input
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              dir="ltr"
              maxLength={6}
              placeholder="••••••"
              className={cn(authInputClass, "text-center text-[22px] tracking-[0.4em]")}
              autoFocus
            />
          </label>
        </div>
      ) : null}

      {problem ? <p className="text-[14px] font-medium leading-6 text-rose-700">{problem}</p> : null}

      <button
        type="submit"
        className={cn(appButton.primary, "min-h-14 w-full text-[16px]")}
        disabled={busy || !phoneValid || (codeSent && code.length !== 6)}
      >
        {busy ? <Loader2 className="animate-spin" /> : null}
        {codeSent ? t("loginButton") : t("phoneSendCode")}
      </button>
      {codeSent ? (
        <button
          type="button"
          className="min-h-11 w-full rounded-full text-[14px] font-semibold text-[#104d49] hover:underline disabled:opacity-60 dark:text-teal-200"
          onClick={sendCode}
          disabled={busy}
        >
          {t("phoneResend")}
        </button>
      ) : null}
    </form>
  );
}
