import { isAxiosError } from "axios";
import { apiClient, publicApiClient } from "./client";
import type { VerificationRules } from "./settings";
import { getApiError } from "@/lib/utils/apiError";

/**
 * Automatic check of an uploaded ID photo (back of the Jordanian ID card or the passport photo page).
 * VERIFIED and APPROVED (by the admin after a failure) are accepted; UNCHECKED (the reader was unavailable) is
 * accepted too and the team looks at it; FAILED is not accepted: retake the photo or contact the admin.
 */
export type IdCheckStatus = "VERIFIED" | "FAILED" | "UNCHECKED" | "APPROVED";
export type IdCheckReason =
  | "NOT_AN_ID"
  | "INVALID_DOCUMENT"
  | "EXPIRED"
  | "BIRTH_DATE_MISMATCH"
  | "SEX_MISMATCH"
  | "NAME_MISMATCH"
  | "UNDERAGE";

export interface IdCheck {
  id: string;
  status: IdCheckStatus;
  reasons: IdCheckReason[];
  /** "Contact the admin" was already sent for this check. */
  contact_requested: boolean;
  /** What was read from the document; null when nothing could be read. Dates are YYYY-MM-DD. */
  document: {
    document_type: "ID_CARD" | "PASSPORT";
    given_names: string | null;
    surname: string | null;
    expiry_date: string | null;
  } | null;
}

/** GET /verification/status: what ordering requires and what this patient already did (once per account). */
export interface VerificationStatus extends VerificationRules {
  phone: string | null;
  phone_verified: boolean;
  id_document_uploaded: boolean;
  id_document_uploaded_at: string | null;
  /** Uploaded and not refused by the check (uploads made before checks existed count as accepted). */
  id_document_accepted: boolean;
  id_check: IdCheck | null;
}

/** Answer of POST /verification/id-check/contact (201 sent, or 200 when it was already sent for this check). */
export interface IdCheckHelpResult {
  sent: boolean;
  already_sent: boolean;
}

/** Patients send an optional note; guests also send the uploaded ID token and the name and phone they typed. */
export type IdCheckHelpBody =
  | { note?: string }
  | { id_document_token: string; name: string; phone: string; note?: string };

export type VerificationPart = "id_document" | "phone";

/** Seconds before "resend code" is offered again. */
export const RESEND_CODE_SECONDS = 60;
export const VERIFICATION_STATUS_QUERY_KEY = ["verification", "status"] as const;

/** Jordanian mobile numbers only: 07XXXXXXXX (also accepted with +962 / 00962). */
export function isJordanianMobile(phone: string | null | undefined) {
  const digits = String(phone || "").replace(/[^\d]/g, "");
  return /^(?:00962|962|0)?7\d{8}$/.test(digits);
}

const ACCEPTED_ID_CHECK_STATUSES: ReadonlySet<IdCheckStatus> = new Set(["VERIFIED", "APPROVED", "UNCHECKED"]);

/** True when ordering may go on with this check (no check = an upload from before checks existed). */
export function isIdCheckAccepted(check: IdCheck | null | undefined) {
  return !check || ACCEPTED_ID_CHECK_STATUSES.has(check.status);
}

/** The same check marked FAILED (the server refused it at order time); keeps the reasons already known. */
export function markIdCheckFailed(check: IdCheck | null | undefined): IdCheck {
  return {
    ...(check ?? { id: "", reasons: [], contact_requested: false, document: null }),
    status: "FAILED",
  };
}

function idDocumentForm(file: File, fullName?: string) {
  const formData = new FormData();
  // Text fields first, so the server has them when it reads the file.
  if (fullName?.trim()) formData.append("full_name", fullName.trim());
  formData.append("file", file);
  return formData;
}

export const verificationApi = {
  getStatus: async () => (await apiClient.get<{ data: VerificationStatus }>("/verification/status")).data.data,

  /** Logged-in patient: the ID photo is checked and saved on the account (asked once). */
  uploadIdDocument: async (file: File) =>
    (
      await apiClient.post<{ data: { uploaded_at: string; id_check: IdCheck | null } }>(
        "/verification/id-document",
        idDocumentForm(file),
        { headers: { "Content-Type": "multipart/form-data" }, timeout: 60_000 },
      )
    ).data.data,

  /**
   * Guest: the photo is checked (the typed name is compared with the document) and the upload returns a token
   * that is sent with the order (valid for one order, 24 h).
   */
  uploadGuestIdDocument: async (file: File, fullName: string) =>
    (
      await publicApiClient.post<{ data: { id_document_token: string; expires_at: string; id_check: IdCheck | null } }>(
        "/verification/id-document",
        idDocumentForm(file, fullName),
        { headers: { "Content-Type": "multipart/form-data" }, timeout: 60_000 },
      )
    ).data.data,

  /** "Contact the admin" after a FAILED check. `guest` picks the anonymous client. */
  requestIdCheckHelp: async (body: IdCheckHelpBody, guest = false) =>
    (
      await (guest ? publicApiClient : apiClient).post<{ data: IdCheckHelpResult }>(
        "/verification/id-check/contact",
        body,
        { timeout: 20_000 },
      )
    ).data.data,

  /** Sends a 6-digit code to the phone. `guest` picks the anonymous client. */
  requestPhoneCode: async (phone: string, guest = false) =>
    (
      await (guest ? publicApiClient : apiClient).post<{ data: { expires_in: number; channel: string } }>(
        "/verification/phone/request",
        { phone },
        { timeout: 20_000 },
      )
    ).data.data,

  confirmPhoneCode: async (phone: string, code: string, guest = false) =>
    (
      await (guest ? publicApiClient : apiClient).post<{
        data: { verification_token: string; expires_in: number; account_verified: boolean };
      }>("/verification/phone/confirm", { phone, code }, { timeout: 20_000 })
    ).data.data,
};

/** What is still missing for this patient, in the order it is asked. */
export function getMissingVerification(status: VerificationStatus | null | undefined): VerificationPart[] {
  if (!status) return [];
  const missing: VerificationPart[] = [];
  if (status.require_id && !status.id_document_accepted) missing.push("id_document");
  if (status.require_phone && !status.phone_verified) missing.push("phone");
  return missing;
}

/**
 * Parts named by a 403 VERIFICATION_REQUIRED (details.missing) or a 400 ID_DOCUMENT_EXPIRED answer;
 * null when the error is about something else.
 */
export function getVerificationRequired(error: unknown): VerificationPart[] | null {
  if (!isAxiosError(error)) return null;
  const data = error.response?.data as { code?: string; details?: { missing?: unknown } } | undefined;
  if (data?.code !== "VERIFICATION_REQUIRED" && data?.code !== "ID_DOCUMENT_EXPIRED") return null;
  const missing = Array.isArray(data.details?.missing)
    ? data.details.missing.filter((part): part is VerificationPart => part === "id_document" || part === "phone")
    : [];
  if (missing.length) return missing;
  return data.code === "ID_DOCUMENT_EXPIRED" ? ["id_document"] : ["id_document", "phone"];
}

const KNOWN_VERIFICATION_ERROR_CODES = new Set([
  "VERIFICATION_REQUIRED",
  "INVALID_PHONE",
  "INVALID_CODE",
  "CODE_EXPIRED",
  "TOO_MANY_CODES",
  "TOO_MANY_ATTEMPTS",
  "CODE_NOT_SENT",
  "ID_DOCUMENT_EXPIRED",
  "INVALID_FILE_TYPE",
  "INVALID_FILE_CONTENTS",
  "NO_FILE",
  "ID_PHOTO_REQUIRED",
  "ID_CHECK_NOT_FAILED",
  "ID_CHECK_NOT_FOUND",
]);

/** 403 VERIFICATION_REQUIRED because the uploaded ID did not pass the check (details.id_check = 'FAILED'). */
export function isIdCheckFailedError(error: unknown) {
  if (!isAxiosError(error)) return false;
  const data = error.response?.data as { code?: string; details?: { id_check?: unknown } } | undefined;
  return data?.code === "VERIFICATION_REQUIRED" && data.details?.id_check === "FAILED";
}

type Translate = (key: string, values?: Record<string, string | number>) => string;

/** Friendly message for a verification error. `t` must be bound to the "verification" namespace. */
export function getVerificationErrorMessage(error: unknown, t: Translate) {
  if (isIdCheckFailedError(error)) return t("errors.ID_CHECK_FAILED");
  const { code } = getApiError(error);
  if (KNOWN_VERIFICATION_ERROR_CODES.has(code)) return t(`errors.${code}`);
  if (isAxiosError(error) && error.response?.status === 413) return t("errors.FILE_TOO_LARGE");
  if (isAxiosError(error) && error.response?.status === 429) return t("errors.RATE_LIMITED");
  return t("errors.GENERIC");
}
