"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, CheckCircle2, CircleAlert, Clock3, Focus, Frame, Headset, Loader2, ScanLine, Sun, SunDim, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { DocumentUploadField, type DocumentPickError } from "@/components/shared/DocumentUploadField";
import {
  getVerificationErrorMessage,
  isIdCheckAccepted,
  type IdCheck,
  type IdCheckHelpResult,
  type IdCheckReason,
} from "@/lib/api/verification";
import { cn, formatDateOnly } from "@/lib/utils";

/** Patients are compared with their account; guests with the name they typed (and must be 18+). */
export type IdCheckAudience = "patient" | "guest";

const KNOWN_REASONS: ReadonlySet<IdCheckReason> = new Set<IdCheckReason>([
  "NOT_AN_ID",
  "INVALID_DOCUMENT",
  "EXPIRED",
  "BIRTH_DATE_MISMATCH",
  "SEX_MISMATCH",
  "NAME_MISMATCH",
  "UNDERAGE",
]);
/** Reasons a patient fixes in the profile (the document is compared with the account details). */
const PROFILE_REASONS: ReadonlySet<IdCheckReason> = new Set<IdCheckReason>([
  "BIRTH_DATE_MISMATCH",
  "SEX_MISMATCH",
  "NAME_MISMATCH",
]);
const NOTE_MAX_LENGTH = 500;

const MRZ_TEXT = {
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  fontWeight: 700,
  fill: "#104d49",
  lengthAdjust: "spacingAndGlyphs",
} as const;

/** Back of the Jordanian ID card: the three machine-readable lines at the bottom are highlighted. */
function IdCardBackArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 100" className={className} style={{ direction: "ltr" }} aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="158" height="98" rx="10" fill="#ffffff" stroke="#cfded7" strokeWidth="2" />
      <rect x="12" y="12" width="64" height="6" rx="3" fill="#dbe7e2" />
      <rect x="12" y="24" width="92" height="6" rx="3" fill="#dbe7e2" />
      <rect x="12" y="36" width="48" height="6" rx="3" fill="#dbe7e2" />
      <rect x="120" y="10" width="28" height="34" rx="4" fill="#e6f0ee" />
      <rect x="6" y="52" width="148" height="42" rx="6" fill="#86ab62" fillOpacity="0.18" stroke="#86ab62" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="12" y="64" fontSize="7.6" textLength="136" {...MRZ_TEXT}>{"IDJOR0000000000<<<<<<<<<<<<<<<"}</text>
      <text x="12" y="76" fontSize="7.6" textLength="136" {...MRZ_TEXT}>{"9001011M3001017JOR<<<<<<<<<<<4"}</text>
      <text x="12" y="88" fontSize="7.6" textLength="136" {...MRZ_TEXT}>{"NAME<<GIVEN<NAMES<<<<<<<<<<<<<"}</text>
    </svg>
  );
}

/** Front of the ID card (the side with the holder's photo): shown only to say "not this side". */
function IdCardFrontArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 100" className={className} style={{ direction: "ltr" }} aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="158" height="98" rx="10" fill="#ffffff" stroke="#e3d6d6" strokeWidth="2" />
      <rect x="108" y="16" width="38" height="50" rx="5" fill="#f0e6e6" />
      <circle cx="127" cy="33" r="8" fill="#d9c2c2" />
      <path d="M113 62c2-10 8-15 14-15s12 5 14 15z" fill="#d9c2c2" />
      <rect x="14" y="18" width="78" height="6" rx="3" fill="#eadede" />
      <rect x="14" y="32" width="60" height="6" rx="3" fill="#eadede" />
      <rect x="14" y="46" width="70" height="6" rx="3" fill="#eadede" />
      <rect x="14" y="60" width="46" height="6" rx="3" fill="#eadede" />
      <rect x="14" y="80" width="132" height="6" rx="3" fill="#f3eaea" />
    </svg>
  );
}

/** Passport photo page: the two machine-readable lines at the bottom are highlighted. */
function PassportPageArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 100" className={className} style={{ direction: "ltr" }} aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="158" height="98" rx="8" fill="#ffffff" stroke="#cfded7" strokeWidth="2" />
      <rect x="12" y="10" width="32" height="42" rx="4" fill="#e6f0ee" />
      <circle cx="28" cy="25" r="7" fill="#b9d0c8" />
      <path d="M16 50c2-9 7-13 12-13s10 4 12 13z" fill="#b9d0c8" />
      <rect x="54" y="12" width="70" height="6" rx="3" fill="#dbe7e2" />
      <rect x="54" y="24" width="94" height="6" rx="3" fill="#dbe7e2" />
      <rect x="54" y="36" width="56" height="6" rx="3" fill="#dbe7e2" />
      <rect x="6" y="62" width="148" height="32" rx="6" fill="#86ab62" fillOpacity="0.18" stroke="#86ab62" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="11" y="75" fontSize="5.6" textLength="138" {...MRZ_TEXT}>{"P<JORNAME<<GIVEN<NAMES<<<<<<<<<<<<<<<<<<<<<<"}</text>
      <text x="11" y="87" fontSize="5.6" textLength="138" {...MRZ_TEXT}>{"N0000000<0JOR9001011M3001017<<<<<<<<<<<<<<0"}</text>
    </svg>
  );
}

const PHOTO_TIPS = [
  { key: "frame", icon: Frame },
  { key: "light", icon: Sun },
  { key: "glare", icon: SunDim },
  { key: "sharp", icon: Focus },
] as const;

/**
 * What to photograph and how. One photo is wanted and people kept sending the wrong side, so the guide says it
 * three ways: a heading, the back of the card marked "this side", and the front marked "not this side". The
 * passport page is the alternative; then four short tips.
 */
function IdPhotoGuide() {
  const t = useTranslations("verification.idGuide");
  return (
    <div className="space-y-3 rounded-2xl bg-[#f1f5f4] p-3">
      <p className="px-1 text-[15px] font-bold leading-6 text-[#12312d]">{t("heading")}</p>
      <div className="grid grid-cols-2 gap-2">
        <figure className="relative rounded-xl bg-white p-2 text-center ring-2 ring-[#86ab62]">
          <span className="absolute -top-2 start-2 inline-flex items-center gap-1 rounded-full bg-[#3f7d3a] px-2 py-0.5 text-[12px] font-bold text-white">
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
            {t("thisSide")}
          </span>
          <IdCardBackArt className="mx-auto mt-1.5 h-auto w-full max-w-[160px]" />
          <figcaption className="mt-1.5 text-[13px] font-semibold leading-5 text-[#12312d]">{t("cardBack")}</figcaption>
        </figure>
        <figure className="relative rounded-xl bg-white p-2 text-center opacity-80">
          <span className="absolute -top-2 start-2 inline-flex items-center gap-1 rounded-full bg-[#b42318] px-2 py-0.5 text-[12px] font-bold text-white">
            <X className="h-3.5 w-3.5" strokeWidth={3} />
            {t("notThisSide")}
          </span>
          <IdCardFrontArt className="mx-auto mt-1.5 h-auto w-full max-w-[160px]" />
          <figcaption className="mt-1.5 text-[13px] font-semibold leading-5 text-[#7a4a45]">{t("cardFront")}</figcaption>
        </figure>
      </div>
      <p className="flex items-start gap-2 px-1 text-[13.5px] leading-5 text-[#46625b]">
        <ScanLine className="mt-0.5 h-4 w-4 shrink-0 text-[#5a7a50]" />
        {/* The marks are wrapped in a left-to-right isolate so they read correctly in Arabic text. */}
        <span>{t("lines", { marks: "⁦<<<⁩" })}</span>
      </p>
      <div className="flex items-center gap-3 rounded-xl bg-white p-2">
        <PassportPageArt className="h-auto w-20 shrink-0" />
        <p className="text-[13.5px] font-medium leading-5 text-[#12312d]">{t("passport")}</p>
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 px-1">
        {PHOTO_TIPS.map(({ key, icon: Icon }) => (
          <li key={key} className="flex items-center gap-1.5 text-[13px] leading-5 text-[#46625b]">
            <Icon className="h-4 w-4 shrink-0 text-[#5a7a50]" />
            <span>{t(`tips.${key}`)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The result of the automatic check (or "received" for an upload made before checks existed). */
function IdCheckOutcome({ check, uploaded, audience }: { check: IdCheck | null; uploaded: boolean; audience: IdCheckAudience }) {
  const locale = useLocale();
  const t = useTranslations("verification");

  if (!check) {
    if (!uploaded) return null;
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-[#e5f5ea] px-4 py-3 text-[15px] font-bold text-[#1c6e3d]" role="status">
        <CheckCircle2 className="h-5 w-5 shrink-0" />
        {t("id.done")}
      </p>
    );
  }

  if (check.status === "VERIFIED" || check.status === "APPROVED") {
    const name = [check.document?.given_names, check.document?.surname].filter(Boolean).join(" ");
    const expiry = check.document?.expiry_date;
    // Which document the photo was, so the person knows the right side arrived.
    const kind = check.document?.document_type;
    return (
      <div className="rounded-2xl bg-[#e5f5ea] px-4 py-3 text-[#1c6e3d]" role="status">
        <p className="flex items-center gap-2 text-[15px] font-bold">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          {t("check.verifiedTitle")}
        </p>
        {kind === "ID_CARD" || kind === "PASSPORT" ? <p className="mt-1 text-[14px] leading-5">{t(`check.received.${kind}`)}</p> : null}
        {name || expiry ? (
          <dl className="mt-2 space-y-1 text-[14px] leading-5">
            {name ? (
              <div className="flex flex-wrap items-baseline gap-x-2">
                <dt className="opacity-80">{t("check.nameLabel")}</dt>
                <dd dir="ltr" className="font-semibold">{name}</dd>
              </div>
            ) : null}
            {expiry ? (
              <div className="flex flex-wrap items-baseline gap-x-2">
                <dt className="opacity-80">{t("check.expiryLabel")}</dt>
                {/* Noon, so the calendar day never shifts with the time zone. */}
                <dd dir="ltr" className="font-semibold tabular-nums">{formatDateOnly(`${expiry}T12:00:00`, undefined, locale)}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}
      </div>
    );
  }

  if (check.status === "UNCHECKED") {
    return (
      <div className="rounded-2xl bg-[#e6f0ee] px-4 py-3 text-[#104d49]" role="status">
        <p className="flex items-center gap-2 text-[15px] font-bold">
          <Clock3 className="h-5 w-5 shrink-0" />
          {t("check.uncheckedTitle")}
        </p>
        <p className="mt-1 text-[14px] leading-6">{t("check.uncheckedText")}</p>
      </div>
    );
  }

  const reasons = check.reasons.filter((reason) => KNOWN_REASONS.has(reason));
  const showProfileLink = audience === "patient" && reasons.some((reason) => PROFILE_REASONS.has(reason));
  return (
    <div className="rounded-2xl bg-rose-50 px-4 py-3 text-rose-800" role="alert">
      <p className="flex items-center gap-2 text-[15px] font-bold">
        <CircleAlert className="h-5 w-5 shrink-0" />
        {t("check.failedTitle")}
      </p>
      <ul className="mt-2 list-disc space-y-1 ps-5 text-[14px] leading-6">
        {reasons.length ? (
          reasons.map((reason) => (
            <li key={reason}>
              {t(`check.reasons.${reason === "NAME_MISMATCH" && audience === "guest" ? "NAME_MISMATCH_GUEST" : reason}`)}
            </li>
          ))
        ) : (
          <li>{t("check.failedGeneric")}</li>
        )}
      </ul>
      {showProfileLink ? (
        <p className="mt-2 text-[13.5px] leading-5">
          {t("check.profileHint")}{" "}
          <Link href={`/${locale}/profile?section=personal`} className="font-semibold text-[#104d49] underline underline-offset-2">
            {t("check.profileLink")}
          </Link>
        </p>
      ) : null}
      <p className="mt-2 text-[13.5px] font-medium leading-5">{t("check.failedNext")}</p>
    </div>
  );
}

/**
 * "Contact the admin" after a failed check: an optional short note, sent once per check. The team then calls
 * the patient. `blockedMessage` explains what is missing first (e.g. a guest who has not typed a name/phone).
 */
function ContactAdminCard({
  requested,
  blockedMessage,
  onSend,
  onSent,
}: {
  requested: boolean;
  blockedMessage?: string | null;
  onSend: (note: string) => Promise<IdCheckHelpResult>;
  onSent: () => void;
}) {
  const t = useTranslations("verification");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () => onSend(note.trim()),
    onSuccess: () => {
      setError(null);
      onSent();
    },
    onError: (sendError) => setError(getVerificationErrorMessage(sendError, t)),
  });

  return (
    <section className="space-y-3 rounded-2xl border border-[#dbe7e2] bg-white p-3">
      <div className="flex items-start gap-2">
        <Headset className="mt-0.5 h-5 w-5 shrink-0 text-[#104d49]" />
        <div className="min-w-0">
          <p className="text-[15px] font-bold leading-6 text-[#12312d]">{t("contact.title")}</p>
          <p className="text-[13.5px] leading-5 text-[#617672]">{t("contact.text")}</p>
        </div>
      </div>

      {requested ? (
        <p className="flex items-start gap-2 rounded-xl bg-[#e5f5ea] px-3 py-2.5 text-[14px] font-medium leading-5 text-[#1c6e3d]" role="status">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{t("contact.sent")}</span>
        </p>
      ) : (
        <label className="block">
          <span className="mb-1 block px-1 text-[13px] font-medium text-[#46625b]">{t("contact.noteLabel")}</span>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value.slice(0, NOTE_MAX_LENGTH))}
            maxLength={NOTE_MAX_LENGTH}
            rows={2}
            dir="auto"
            placeholder={t("contact.notePlaceholder")}
            disabled={mutation.isPending}
            className="w-full resize-none rounded-xl border border-[#cfded7] bg-white px-3 py-2 text-[14px] leading-6 text-[#12312d] outline-none ring-[#86ab62] placeholder:text-[#8a9b96] focus:ring-2 disabled:opacity-60"
          />
        </label>
      )}

      {!requested && blockedMessage ? (
        <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-[13.5px] font-medium leading-5 text-amber-900">
          {blockedMessage}
        </p>
      ) : null}

      <button
        type="button"
        onClick={() => mutation.mutate()}
        disabled={requested || Boolean(blockedMessage) || mutation.isPending}
        className="app-press flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-[#104d49] bg-white px-5 text-[15px] font-semibold text-[#104d49] disabled:opacity-50"
      >
        {mutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Headset className="h-5 w-5" />}
        {mutation.isPending ? t("contact.sending") : t("contact.button")}
      </button>

      {error ? (
        <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-[13.5px] font-medium leading-5 text-rose-700">
          {error}
        </p>
      ) : null}
    </section>
  );
}

/**
 * The ID part of the identity step, shared by patients and guests: one photo, the BACK of the ID card (the check
 * reads the machine-readable lines, which are on the back) or the passport photo page. How to photograph it, the picker
 * (photos only), "Checking your ID…" while it uploads, the result of the automatic check and, when it failed,
 * "Take another photo" and "Contact the admin". The parent owns the upload and the stored result.
 */
export function IdDocumentCheck({
  idPrefix,
  audience,
  uploaded,
  check,
  fileName,
  busy,
  error,
  onPick,
  onInvalid,
  requestHelp,
  helpBlockedMessage,
  onHelpSent,
  note,
  className,
}: {
  idPrefix: string;
  audience: IdCheckAudience;
  /** An ID was uploaded (patient: on the account; guest: for this order). */
  uploaded: boolean;
  check: IdCheck | null;
  fileName?: string | null;
  busy: boolean;
  error?: string | null;
  onPick: (file: File) => void;
  onInvalid: (reason: DocumentPickError) => void;
  requestHelp: (note: string) => Promise<IdCheckHelpResult>;
  helpBlockedMessage?: string | null;
  onHelpSent: () => void;
  note?: ReactNode;
  className?: string;
}) {
  const t = useTranslations("verification");
  const failed = check?.status === "FAILED";
  const accepted = uploaded && isIdCheckAccepted(check);

  return (
    <div className={cn("space-y-3", className)}>
      {!busy ? <IdCheckOutcome check={check} uploaded={uploaded} audience={audience} /> : null}
      {!accepted ? <IdPhotoGuide /> : null}
      <DocumentUploadField
        idPrefix={idPrefix}
        fileName={fileName}
        busy={busy}
        busyLabel={t("id.checking")}
        takePhotoLabel={failed ? t("check.retake") : t("idGuide.takeBack")}
        chooseFileLabel={uploaded ? t("check.chooseAnother") : t("idGuide.chooseBack")}
        photoOnly
        error={error}
        onPick={onPick}
        onInvalid={onInvalid}
        note={note}
      />
      {failed && check && !busy ? (
        <ContactAdminCard
          key={check.id}
          requested={check.contact_requested}
          blockedMessage={helpBlockedMessage}
          onSend={requestHelp}
          onSent={onHelpSent}
        />
      ) : null}
    </div>
  );
}
