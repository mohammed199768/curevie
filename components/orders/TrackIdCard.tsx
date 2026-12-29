"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, IdCard, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import type { DocumentPickError } from "@/components/shared/DocumentUploadField";
import { IdDocumentCheck } from "@/components/verification/IdDocumentCheck";
import { casesApi, type TrackingIdentity } from "@/lib/api/cases";
import { getVerificationErrorMessage } from "@/lib/api/verification";
import { getApiError } from "@/lib/utils/apiError";
import { cn } from "@/lib/utils";

/**
 * The ID photo on the tracking page. The order is placed first; the tracking link then asks for the ID here
 * (the back of the ID card or the passport photo page), shows what the automatic check said, lets the guest take
 * another photo when it was refused, and offers "contact the admin". Once the photo is accepted the card only
 * confirms it.
 */
export function TrackIdCard({
  token,
  identity,
  onChange,
  className,
}: {
  token: string;
  identity: TrackingIdentity;
  onChange: (identity: TrackingIdentity) => void;
  className?: string;
}) {
  const t = useTranslations("verification");
  const tTrack = useTranslations("trackPage");
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const uploadMutation = useMutation({
    mutationFn: (file: File) => casesApi.uploadTrackedIdDocument(token, file),
    onSuccess: (next) => {
      setError(null);
      onChange(next);
    },
    onError: (failure) => {
      // Someone (another tab, the admin) already settled it: show the fresh state on the next refresh.
      if (getApiError(failure).code === "ID_ALREADY_ACCEPTED") {
        onChange({ ...identity, id_uploaded: true, id_accepted: true });
        return;
      }
      setError(getVerificationErrorMessage(failure, t));
    },
  });

  const done = identity.id_accepted;

  return (
    <section
      id="order-id"
      data-light-surface
      className={cn("rounded-2xl border border-[#dbe7e2] bg-white p-4 text-[#12312d] shadow-sm", className)}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
            done ? "bg-[#e5f5ea] text-[#1c6e3d]" : "bg-[#e6f0ee] text-[#104d49]",
          )}
        >
          {done ? <CheckCircle2 className="h-5 w-5" /> : <IdCard className="h-5 w-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-bold leading-6">{done ? t("id.done") : tTrack("idTitle")}</h2>
          <p className="mt-1 text-[14px] leading-6 text-[#617672]">
            {done ? t("id.doneDescriptionGuest") : tTrack("idDescription")}
          </p>
        </div>
      </div>

      {!done ? (
        <div className="mt-4">
          <IdDocumentCheck
            idPrefix="track-id"
            audience="guest"
            uploaded={identity.id_uploaded}
            check={identity.id_check}
            fileName={fileName}
            busy={uploadMutation.isPending}
            error={error}
            onPick={(file) => {
              setFileName(file.name);
              setError(null);
              uploadMutation.mutate(file);
            }}
            onInvalid={(reason: DocumentPickError) =>
              setError(reason === "size" ? t("errors.FILE_TOO_LARGE") : t("errors.ID_PHOTO_REQUIRED"))
            }
            requestHelp={(note) => casesApi.requestTrackedIdHelp(token, note)}
            onHelpSent={() =>
              onChange({
                ...identity,
                id_check: identity.id_check ? { ...identity.id_check, contact_requested: true } : null,
              })
            }
            note={
              <p className="flex items-start gap-2 rounded-xl bg-[#f1f5f4] px-3 py-2.5 text-[13.5px] leading-5 text-[#46625b]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#5a7a50]" />
                <span>{t("id.privacy")}</span>
              </p>
            }
          />
        </div>
      ) : null}
    </section>
  );
}
