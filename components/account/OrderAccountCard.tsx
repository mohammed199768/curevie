"use client";

import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Check, Loader2, ShieldCheck, UserPlus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { appButton } from "@/components/app/ui";
import { Input } from "@/components/ui/input";
import { authApi } from "@/lib/api/auth";
import { getVerificationErrorMessage } from "@/lib/api/verification";
import { toPatient, useAuthStore } from "@/lib/stores/auth.store";
import { cn } from "@/lib/utils";

type Stage = "offer" | "code" | "done";

function errorCode(error: unknown) {
  return isAxiosError(error) ? (error.response?.data as { code?: string } | undefined)?.code : undefined;
}

function errorDetails(error: unknown) {
  return isAxiosError(error) ? (error.response?.data as { details?: { phone_hint?: string } } | undefined)?.details : undefined;
}

/**
 * Shown after a guest order: one tap turns the order's name, phone, area and address into an account
 * (no email, no password). A code is asked for only when the phone was not verified while ordering, or the
 * number already has an account. The order's tracking link stops working once the order is on the account,
 * so `onCreated` lets the parent hide it.
 */
export function OrderAccountCard({ token, onCreated }: { token: string; onCreated?: () => void }) {
  const locale = useLocale();
  const t = useTranslations("orderAccount");
  const tVerify = useTranslations("verification");
  const queryClient = useQueryClient();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [stage, setStage] = useState<Stage>("offer");
  const [busy, setBusy] = useState(false);
  const [phoneHint, setPhoneHint] = useState("");
  const [code, setCode] = useState("");
  const [existing, setExisting] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const showError = (error: unknown) => {
    const key = errorCode(error);
    if (key === "NOT_FOUND" || key === "ALREADY_CLAIMED") setProblem(t("alreadyClaimed"));
    else if (key === "MULTIPLE_ACCOUNTS") setProblem(t("multipleAccounts"));
    else toast.error(getVerificationErrorMessage(error, tVerify));
  };

  const sendCode = async () => {
    const sent = await authApi.orderAccountCode(token);
    setPhoneHint(sent.phone_hint);
    setCode("");
    setStage("code");
  };

  const create = async (withCode?: string) => {
    setBusy(true);
    setProblem(null);
    try {
      const { data } = await authApi.orderAccount(token, withCode);
      setAuth(toPatient(data.user), data.access_token);
      setExisting(data.existing_account);
      setStage("done");
      onCreated?.();
      await queryClient.invalidateQueries({ queryKey: ["cases"] });
    } catch (error) {
      if (errorCode(error) === "CODE_REQUIRED" && !withCode) {
        setPhoneHint(errorDetails(error)?.phone_hint || "");
        try {
          await sendCode();
        } catch (sendError) {
          showError(sendError);
        }
      } else {
        showError(error);
      }
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setBusy(true);
    try {
      await sendCode();
      toast.success(t("codeResent"));
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  if (stage === "done") {
    return (
      <div className="rounded-[1.25rem] border border-[#cfe3d6] bg-[#eef5e6] p-4" role="status" aria-live="polite">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#5a7a50] text-white">
            <Check className="h-5 w-5" strokeWidth={2.6} />
          </span>
          <p className="text-[16px] font-bold text-[#2f4a22]">{existing ? t("doneExisting") : t("doneTitle")}</p>
        </div>
        <p className="mt-2 text-[14.5px] leading-6 text-[#3d5a2c]">{t("doneDescription")}</p>
        <Link href={`/${locale}/requests`} className={cn(appButton.primary, "mt-3 min-h-12 w-full text-[15px]")}>
          {t("openOrders")}
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-[1.25rem] border border-[#d6e6e0] bg-gradient-to-br from-[#eef6f3] to-white p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#104d49] text-white">
          <UserPlus className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-[16px] font-bold leading-6 text-foreground">{t("title")}</p>
          <p className="mt-1 text-[14px] leading-6 text-muted-foreground">{t("description")}</p>
        </div>
      </div>

      {stage === "offer" ? (
        <>
          <ul className="mt-3 space-y-1.5 text-[14px] text-foreground">
            {(["benefit1", "benefit2", "benefit3"] as const).map((key) => (
              <li key={key} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#5a7a50]" strokeWidth={2.6} />
                {t(key)}
              </li>
            ))}
          </ul>
          {problem ? <p className="mt-3 text-[14px] font-medium text-rose-700">{problem}</p> : null}
          <button
            type="button"
            className={cn(appButton.primary, "mt-4 min-h-14 w-full text-[16px]")}
            onClick={() => create()}
            disabled={busy || Boolean(problem)}
          >
            {busy ? <Loader2 className="animate-spin" /> : <UserPlus />}
            {busy ? t("creating") : t("create")}
          </button>
        </>
      ) : (
        <form
          className="mt-3 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (code.length === 6) create(code);
          }}
        >
          <p className="flex items-center gap-2 text-[14.5px] font-medium text-foreground">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#104d49]" />
            <span>
              {t("codeSent")} <bdi dir="ltr" className="font-bold">{phoneHint}</bdi>
            </span>
          </p>
          <label className="block space-y-1.5">
            <span className="text-[14px] font-semibold text-foreground">{t("codeLabel")}</span>
            <Input
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              dir="ltr"
              maxLength={6}
              placeholder="••••••"
              className="h-14 rounded-2xl text-center text-[22px] tracking-[0.4em]"
              autoFocus
            />
          </label>
          {problem ? <p className="text-[14px] font-medium text-rose-700">{problem}</p> : null}
          <button
            type="submit"
            className={cn(appButton.primary, "min-h-14 w-full text-[16px]")}
            disabled={busy || code.length !== 6 || Boolean(problem)}
          >
            {busy ? <Loader2 className="animate-spin" /> : null}
            {busy ? t("creating") : t("confirm")}
          </button>
          <button
            type="button"
            className="min-h-11 w-full rounded-full text-[14px] font-semibold text-[#104d49] hover:underline disabled:opacity-60"
            onClick={resend}
            disabled={busy}
          >
            {t("resend")}
          </button>
        </form>
      )}
    </div>
  );
}
