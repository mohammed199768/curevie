"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Brain,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  FlaskConical,
  Heart,
  Home,
  Loader2,
  Package2,
  Phone,
  Stethoscope,
  User2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { OrderAccountCard } from "@/components/account/OrderAccountCard";
import { CliqPaymentCard } from "@/components/orders/CliqPaymentCard";
import { AreaSelect } from "@/components/orders/AreaSelect";
import { RecipientPicker } from "@/components/orders/RecipientPicker";
import { TrackingLinkCard } from "@/components/orders/TrackingLinkCard";
import {
  EMPTY_GUEST_VERIFICATION,
  GuestVerificationStep,
  isGuestVerificationComplete,
  type GuestVerificationValue,
} from "@/components/verification/VerificationStep";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { onRequestCreated } from "@/lib/analytics";
import { casesApi, type GuestCaseCreated, type RecipientAgeGroup, type RecipientGender } from "@/lib/api/cases";
import { useLabHomeVisitFee, usePublicSettings, type VerificationRules } from "@/lib/api/settings";
import {
  getVerificationErrorMessage,
  getVerificationRequired,
  isIdCheckFailedError,
  markIdCheckFailed,
} from "@/lib/api/verification";
import { formatCurrency } from "@/lib/formatting";
import { fetchLabPackages, labVisitFeeApplies } from "@/lib/lab-packages";
import { getOrderErrorMessage } from "@/lib/order-errors";
import { getMinScheduleInputValue, isFutureScheduleInput, scheduleInputToIso } from "@/lib/order-items";
import {
  buildNewRequestHref,
  fetchPublicServiceCategoryCatalog,
  getPublicCatalogEntryAnalyticsKind,
  isOrderableCatalogEntry,
  PUBLIC_SERVICE_CATEGORIES,
  toCatalogItemRef,
  type PublicCatalogEntry,
  type PublicServiceCategorySlug,
} from "@/lib/public-service-categories";
import { useAuthStore } from "@/lib/stores/auth.store";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS = {
  medicalVisits: Stethoscope,
  nursingCare: Heart,
  physicalTherapy: Activity,
  occupationalTherapy: Brain,
  imaging: Crosshair,
  labDiagnostics: FlaskConical,
  carePrograms: Package2,
} as const;

/** Same rule as the guest order form. */
const PHONE_PATTERN = /^[0-9+\-\s()]{7,20}$/;

type Step = "type" | "visit" | "contact" | "phone" | "details" | "id" | "done";

type Details = {
  gender: RecipientGender | null;
  ageGroup: RecipientAgeGroup | null;
  areaId: string;
  address: string;
  scheduledFor: string;
  notes: string;
};

const EMPTY_DETAILS: Details = { gender: null, ageGroup: null, areaId: "", address: "", scheduledFor: "", notes: "" };

/**
 * "Book a home visit": one question per screen. Care type, then the visit, then (guests) name and phone,
 * the phone code, who and where, and the ID photo; the order is sent after the ID and the last screen
 * shows the CliQ payment details and the tracking link. Signed-in patients go to their order page with
 * the visit already picked once they choose it. Phone and ID screens appear only when the admin
 * settings ask for them.
 */
export function BookVisitWizard({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const locale = useLocale();
  const isArabic = locale === "ar";
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const t = useTranslations("bookVisit");
  const tHome = useTranslations("homeExperience");
  const tBooking = useTranslations("booking");
  const tForm = useTranslations("orderForm");
  const tOrders = useTranslations("orders");
  const tRecipient = useTranslations("app.recipient");
  const tVerify = useTranslations("verification");
  const tLab = useTranslations("labCatalog");
  const settingsQuery = usePublicSettings();
  const labFee = useLabHomeVisitFee();

  const [step, setStep] = useState<Step>("type");
  const [slug, setSlug] = useState<PublicServiceCategorySlug | null>(null);
  const [entry, setEntry] = useState<PublicCatalogEntry | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [details, setDetails] = useState<Details>(EMPTY_DETAILS);
  const [showErrors, setShowErrors] = useState(false);
  const [verification, setVerification] = useState<GuestVerificationValue>(EMPTY_GUEST_VERIFICATION);
  // Set when the server asks for a check the settings did not announce (settings not loaded yet).
  const [requiredByServer, setRequiredByServer] = useState<VerificationRules | null>(null);
  const [createdOrder, setCreatedOrder] = useState<GuestCaseCreated | null>(null);
  // The order moved onto a new account: its tracking link no longer works.
  const [accountMade, setAccountMade] = useState(false);

  const category = PUBLIC_SERVICE_CATEGORIES.find((item) => item.slug === slug) || null;
  const isLab = category?.serviceKind === "LAB";
  const needPhone = Boolean(settingsQuery.data?.verification?.require_phone || requiredByServer?.require_phone);
  const needId = Boolean(settingsQuery.data?.verification?.require_id || requiredByServer?.require_id);
  const trimmedPhone = phone.trim();

  // Screens a guest walks through, in order; the progress bar counts these.
  const steps = useMemo<Step[]>(
    () => [
      "type",
      "visit",
      ...(isAuthenticated
        ? []
        : (["contact", ...(needPhone ? ["phone"] : []), "details", ...(needId ? ["id"] : [])] as Step[])),
    ],
    [isAuthenticated, needId, needPhone],
  );
  const stepIndex = Math.max(0, steps.indexOf(step));

  const catalogQuery = useQuery({
    queryKey: ["public-category-explorer", slug, locale],
    queryFn: () => fetchPublicServiceCategoryCatalog(slug as PublicServiceCategorySlug, locale),
    enabled: open && Boolean(slug) && !isLab,
    staleTime: 5 * 60 * 1000,
  });
  const labPackagesQuery = useQuery({
    queryKey: ["lab-packages", category?.packagesCategoryId, locale],
    queryFn: () => fetchLabPackages(locale, category?.packagesCategoryId as string),
    enabled: open && isLab && Boolean(category?.packagesCategoryId),
    staleTime: 10 * 60 * 1000,
  });
  const entries: PublicCatalogEntry[] = isLab
    ? labPackagesQuery.data || []
    : (catalogQuery.data?.entries || []).filter(isOrderableCatalogEntry);
  const entriesLoading = isLab ? labPackagesQuery.isLoading : catalogQuery.isLoading;

  const visitFee = entry && labVisitFeeApplies([entry]) ? labFee : 0;
  const total = entry?.price === null || !entry ? null : Number(entry.price) + visitFee;

  const nameValid = name.trim().length >= 2;
  const phoneValid = PHONE_PATTERN.test(trimmedPhone);
  const detailsValid =
    Boolean(details.gender && details.ageGroup && details.areaId) &&
    details.address.trim().length >= 3 &&
    isFutureScheduleInput(details.scheduledFor);
  const phoneRules: VerificationRules = { require_phone: true, require_id: false };
  const idRules: VerificationRules = { require_phone: false, require_id: true };
  const phoneDone = isGuestVerificationComplete(phoneRules, verification, trimmedPhone);
  const idDone = isGuestVerificationComplete(idRules, verification, trimmedPhone);

  const reset = () => {
    setStep("type");
    setSlug(null);
    setEntry(null);
    setShowErrors(false);
    setCreatedOrder(null);
    setAccountMade(false);
  };

  const handleOpenChange = (next: boolean) => {
    // The tracking token is shown once; start fresh next time. Typed contact details stay for a retry.
    if (!next) reset();
    onOpenChange(next);
  };

  const goTo = (next: Step) => {
    setShowErrors(false);
    setStep(next);
  };
  const goNext = () => {
    const next = steps[stepIndex + 1];
    if (next) goTo(next);
  };
  const goBack = () => {
    const previous = steps[stepIndex - 1];
    if (previous) goTo(previous);
  };

  const createMutation = useMutation({
    mutationFn: () => {
      if (!entry || !details.gender || !details.ageGroup) throw new Error("ENTRY_NOT_FOUND");
      const scheduledFor = scheduleInputToIso(details.scheduledFor);
      return casesApi.createPublic({
        guest_name: name.trim(),
        guest_phone: trimmedPhone,
        area_id: details.areaId,
        address: details.address.trim(),
        ...(scheduledFor ? { scheduled_for: scheduledFor } : {}),
        ...(details.notes.trim() ? { notes: details.notes.trim() } : {}),
        items: [toCatalogItemRef(entry)],
        recipient_gender: details.gender,
        recipient_age_group: details.ageGroup,
        ...(verification.idDocumentToken ? { id_document_token: verification.idDocumentToken } : {}),
        ...(verification.phoneToken && verification.phoneTokenFor === trimmedPhone
          ? { phone_verification_token: verification.phoneToken }
          : {}),
      });
    },
    onSuccess: (result) => {
      setCreatedOrder(result);
      // A phone code and an ID upload each serve one order.
      setVerification(EMPTY_GUEST_VERIFICATION);
      setDetails(EMPTY_DETAILS);
      setStep("done");
      if (entry && slug) {
        onRequestCreated({ service_slug: slug, service_kind: getPublicCatalogEntryAnalyticsKind(entry), locale });
      }
    },
    onError: (error) => {
      // The server still misses the phone code or the ID (or the upload expired): back to that screen.
      const missing = getVerificationRequired(error);
      if (missing) {
        const idCheckFailed = isIdCheckFailedError(error);
        setRequiredByServer((current) => ({
          require_id: Boolean(current?.require_id) || missing.includes("id_document"),
          require_phone: Boolean(current?.require_phone) || missing.includes("phone"),
        }));
        setVerification((current) => ({
          ...current,
          ...(idCheckFailed
            ? { idCheck: markIdCheckFailed(current.idCheck) }
            : missing.includes("id_document")
              ? { idDocumentToken: null, idDocumentName: null, idCheck: null }
              : {}),
          ...(missing.includes("phone") ? { phoneToken: null, phoneTokenFor: null } : {}),
        }));
        goTo(missing.includes("phone") ? "phone" : "id");
        toast.error(getVerificationErrorMessage(error, tVerify));
        return;
      }
      toast.error(getOrderErrorMessage(error, tOrders));
    },
  });

  const pickEntry = (picked: PublicCatalogEntry) => {
    setEntry(picked);
    if (isAuthenticated) {
      // Patients finish on their own order page, where their saved details and checks already live.
      handleOpenChange(false);
      router.push(buildNewRequestHref(locale, [toCatalogItemRef(picked)]));
      return;
    }
    goTo("contact");
  };

  const submitOrNext = () => {
    if (step === "contact") {
      if (!nameValid || !phoneValid) return setShowErrors(true);
      return goNext();
    }
    if (step === "phone") return goNext();
    if (step === "details") {
      if (!detailsValid) return setShowErrors(true);
      if (needId) return goNext();
      return createMutation.mutate();
    }
    if (step === "id") return createMutation.mutate();
  };

  const stepTitle = {
    type: t("typeTitle"),
    visit: category ? tHome(`categories.${category.translationKey}.title`) : t("visitTitle"),
    contact: t("contactTitle"),
    phone: t("phoneTitle"),
    details: t("detailsTitle"),
    id: t("idTitle"),
    done: tForm("guest.successTitle"),
  }[step];
  const stepHint = {
    type: t("typeHint"),
    visit: isLab ? t("labHint") : t("visitHint"),
    contact: t("contactHint"),
    phone: t("phoneHint"),
    details: t("detailsHint"),
    id: t("idHint"),
    done: t("doneHint"),
  }[step];

  const BackIcon = isArabic ? ArrowRight : ArrowLeft;
  const RowArrow = isArabic ? ChevronLeft : ChevronRight;
  const primaryDisabled =
    createMutation.isPending || (step === "phone" && !phoneDone) || (step === "id" && !idDone);
  const sendsOrder = step === "id" || (step === "details" && !needId);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        data-public-site
        className="bottom-2 top-auto flex max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] max-w-[calc(100vw-1rem)] translate-y-0 flex-col gap-0 overflow-hidden rounded-[1.75rem] border-white/80 bg-[#f7faf8] p-0 shadow-[0_40px_120px_-44px_rgba(15,79,72,0.36)] sm:bottom-auto sm:top-[50%] sm:w-[min(36rem,calc(100vw-2rem))] sm:max-w-[36rem] sm:translate-y-[-50%]"
      >
        {/* Header: back, progress, title */}
        <div className="shrink-0 border-b border-[#e2ece7] bg-white px-5 pb-4 pt-5">
          <div className="flex min-h-9 items-center gap-3 pe-8">
            {step !== "type" && step !== "done" ? (
              <button
                type="button"
                onClick={goBack}
                disabled={createMutation.isPending}
                aria-label={t("back")}
                className="app-press flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f1f6f3] text-[#104d49] disabled:opacity-50"
              >
                <BackIcon className="h-4 w-4" />
              </button>
            ) : null}
            {step !== "done" ? (
              <div className="min-w-0 flex-1">
                <div className="flex gap-1.5" aria-hidden="true">
                  {steps.map((item, index) => (
                    <span
                      key={item}
                      className={cn(
                        "h-1.5 flex-1 rounded-full transition-colors duration-300",
                        index <= stepIndex ? "bg-[#104d49]" : "bg-[#e3ece7]",
                      )}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-[12px] font-medium text-[#7a8f89]">
                  {t("stepOf", { current: stepIndex + 1, total: steps.length })}
                </p>
              </div>
            ) : null}
          </div>
          <DialogTitle className="mt-3 text-[26px] font-semibold leading-tight text-[#12312d]">{stepTitle}</DialogTitle>
          <DialogDescription className="mt-1 text-[14px] leading-6 text-[#617672]">{stepHint}</DialogDescription>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {step === "type" ? (
            <div className="grid grid-cols-2 gap-2.5">
              {PUBLIC_SERVICE_CATEGORIES.map((item) => {
                const Icon = CATEGORY_ICONS[item.translationKey];
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => {
                      setSlug(item.slug);
                      setEntry(null);
                      goTo("visit");
                    }}
                    className="app-press flex min-h-[6.5rem] flex-col items-start justify-between gap-3 rounded-[1.25rem] border border-[#e3ece7] bg-white p-4 text-start shadow-[0_18px_40px_-34px_rgba(15,79,72,0.45)] transition-colors hover:border-[#104d49]/40"
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-[0.9rem] text-white"
                      style={{ background: `linear-gradient(145deg, ${item.theme.accent} 0%, ${item.theme.base} 100%)` }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-[15px] font-semibold leading-5 text-[#12312d]">
                      {tHome(`categories.${item.translationKey}.title`)}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {step === "visit" ? (
            <div className="space-y-2.5">
              {entriesLoading ? (
                Array.from({ length: 4 }).map((_, index) => <div key={index} className="app-shimmer h-[4.5rem] rounded-[1.1rem]" />)
              ) : entries.length ? (
                entries.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => pickEntry(item)}
                    className="app-press flex w-full items-center gap-3 rounded-[1.1rem] border border-[#e3ece7] bg-white px-4 py-3.5 text-start transition-colors hover:border-[#104d49]/40"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold leading-6 text-[#12312d]">{item.name}</span>
                      {item.type === "package" && item.servicesCount ? (
                        <span className="mt-0.5 block text-[12.5px] text-[#617672]">
                          {tLab("packageTests", { count: item.servicesCount })}
                          {item.isLab ? ` · ${tLab("visitIncluded")}` : ""}
                        </span>
                      ) : item.description ? (
                        <span className="mt-0.5 line-clamp-1 block text-[12.5px] text-[#617672]">{item.description}</span>
                      ) : null}
                    </span>
                    <span className="shrink-0 text-[15px] font-bold tabular-nums text-[#104d49]">
                      {item.price === null ? tForm("priceOnRequest") : formatCurrency(item.price, locale)}
                    </span>
                    <RowArrow className="h-4 w-4 shrink-0 text-[#9cb0aa]" />
                  </button>
                ))
              ) : (
                <p className="rounded-[1.1rem] border border-[#e3ece7] bg-white p-4 text-center text-[14px] text-[#617672]">
                  {t("visitEmpty")}
                </p>
              )}
              {isLab ? (
                <Link
                  href={`/${locale}/services/${slug}`}
                  onClick={() => handleOpenChange(false)}
                  className="flex min-h-12 items-center justify-center rounded-full border border-[#104d49]/15 bg-white text-[14px] font-semibold text-[#104d49]"
                >
                  {t("labSingleTests")}
                </Link>
              ) : null}
            </div>
          ) : null}

          {step === "contact" ? (
            <div className="space-y-3">
              <SelectedVisit entry={entry} total={total} visitFee={visitFee} onChange={() => goTo("visit")} />
              <label className="block">
                <span className="sr-only">{tBooking("fullName")}</span>
                <span className="relative block">
                  <User2 className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9c9fa2]" />
                  <Input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                    placeholder={tBooking("fullNamePlaceholder")}
                    className="h-12 rounded-full ps-11 text-[15px]"
                  />
                </span>
                {showErrors && !nameValid ? <FieldError>{tBooking("fullNameMin")}</FieldError> : null}
              </label>
              <label className="block">
                <span className="sr-only">{tBooking("phone")}</span>
                <span className="relative block">
                  <Phone className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9c9fa2]" />
                  <Input
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    placeholder={tBooking("phonePlaceholder")}
                    className="h-12 rounded-full ps-11 text-[15px] rtl:text-right"
                  />
                </span>
                {showErrors && !phoneValid ? <FieldError>{tBooking("invalidPhone")}</FieldError> : null}
              </label>
            </div>
          ) : null}

          {step === "phone" ? (
            <GuestVerificationStep
              rules={phoneRules}
              guestName={name.trim()}
              phone={trimmedPhone}
              value={verification}
              onChange={setVerification}
            />
          ) : null}

          {step === "details" ? (
            <div className="space-y-3">
              <div className="rounded-[1.25rem] border border-[#dbe7e2] bg-white p-3 sm:p-4">
                <RecipientPicker
                  idPrefix="book-visit"
                  gender={details.gender}
                  ageGroup={details.ageGroup}
                  onGenderChange={(value) => setDetails((current) => ({ ...current, gender: value }))}
                  onAgeGroupChange={(value) => setDetails((current) => ({ ...current, ageGroup: value }))}
                  genderError={showErrors && !details.gender ? tRecipient("genderRequired") : undefined}
                  ageGroupError={showErrors && !details.ageGroup ? tRecipient("ageRequired") : undefined}
                />
              </div>
              <div>
                <AreaSelect
                  value={details.areaId}
                  onChange={(value) => setDetails((current) => ({ ...current, areaId: value }))}
                  withIcon
                  className="h-12 rounded-full ps-4 text-[15px]"
                />
                {showErrors && !details.areaId ? <FieldError>{tForm("areaRequired")}</FieldError> : null}
              </div>
              <div>
                <span className="relative block">
                  <Home className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9c9fa2]" />
                  <Input
                    value={details.address}
                    onChange={(event) => setDetails((current) => ({ ...current, address: event.target.value }))}
                    autoComplete="street-address"
                    placeholder={tForm("addressPlaceholder")}
                    className="h-12 rounded-full ps-11 text-[15px]"
                  />
                </span>
                {showErrors && details.address.trim().length < 3 ? <FieldError>{tForm("addressRequired")}</FieldError> : null}
              </div>
              <label className="block">
                <span className="mb-1.5 flex items-center gap-2 text-[13.5px] font-medium text-[#304a43]">
                  <CalendarClock className="h-4 w-4 text-[#9c9fa2]" />
                  {tForm("scheduledFor")}
                </span>
                <Input
                  type="datetime-local"
                  value={details.scheduledFor}
                  min={getMinScheduleInputValue()}
                  onChange={(event) => setDetails((current) => ({ ...current, scheduledFor: event.target.value }))}
                  className="h-12 rounded-full px-4 text-[15px]"
                />
                {showErrors && !isFutureScheduleInput(details.scheduledFor) ? (
                  <FieldError>{tForm("scheduledInPast")}</FieldError>
                ) : null}
              </label>
              <Textarea
                value={details.notes}
                onChange={(event) => setDetails((current) => ({ ...current, notes: event.target.value }))}
                rows={2}
                placeholder={tForm("notesPlaceholder")}
                className="rounded-2xl text-[15px]"
              />
            </div>
          ) : null}

          {step === "id" ? (
            <div className="space-y-3">
              <GuestVerificationStep
                rules={idRules}
                guestName={name.trim()}
                phone={trimmedPhone}
                value={verification}
                onChange={setVerification}
              />
              <SelectedVisit entry={entry} total={total} visitFee={visitFee} />
            </div>
          ) : null}

          {step === "done" && createdOrder ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-[1.25rem] bg-[#eef5e6] px-4 py-3 text-[14px] font-medium text-[#3d5a2c]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#5a7a50] text-white">
                  <Check className="h-4 w-4" strokeWidth={2.6} />
                </span>
                {accountMade ? tForm("guest.successOnAccount") : tForm("guest.successDescription")}
              </div>
              <CliqPaymentCard
                caseStatus={createdOrder.case.status}
                invoice={createdOrder.case.invoice}
                reference={createdOrder.case.reference}
              />
              <OrderAccountCard token={createdOrder.tracking_token} onCreated={() => setAccountMade(true)} />
              {accountMade ? null : (
                <TrackingLinkCard token={createdOrder.tracking_token} reference={createdOrder.case.reference} />
              )}
            </div>
          ) : null}
        </div>

        {step === "contact" || step === "phone" || step === "details" || step === "id" || step === "done" ? (
          <div className="shrink-0 border-t border-[#e2ece7] bg-white px-5 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3">
            {step === "done" ? (
              <Button
                type="button"
                className="min-h-12 w-full rounded-full bg-[#104d49] text-[15px] font-semibold text-white hover:bg-[#0b3f3b]"
                onClick={() => handleOpenChange(false)}
              >
                {tBooking("close")}
              </Button>
            ) : (
              <Button
                type="button"
                className="min-h-12 w-full rounded-full bg-[#104d49] text-[15px] font-semibold text-white hover:bg-[#0b3f3b]"
                onClick={submitOrNext}
                disabled={primaryDisabled}
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {tBooking("submitting")}
                  </>
                ) : sendsOrder ? (
                  t("send")
                ) : (
                  t("next")
                )}
              </Button>
            )}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function FieldError({ children }: { children: string }) {
  return <span className="mt-1 block px-4 text-[12.5px] font-medium text-[#b42318]">{children}</span>;
}

/** The chosen visit with its price (and the sample-visit fee for single lab tests). */
function SelectedVisit({
  entry,
  total,
  visitFee,
  onChange,
}: {
  entry: PublicCatalogEntry | null;
  total: number | null;
  visitFee: number;
  onChange?: () => void;
}) {
  const locale = useLocale();
  const t = useTranslations("bookVisit");
  const tForm = useTranslations("orderForm");
  if (!entry) return null;

  return (
    <div className="rounded-[1.1rem] border border-[#dbe7e2] bg-white px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-[#7a8f89]">{t("selected")}</p>
          <p className="text-[15px] font-semibold leading-6 text-[#12312d]">{entry.name}</p>
        </div>
        {onChange ? (
          <button type="button" onClick={onChange} className="shrink-0 text-[13px] font-semibold text-[#104d49] underline-offset-2 hover:underline">
            {t("change")}
          </button>
        ) : null}
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-[#edf2ef] pt-2 text-[13.5px]">
        <span className="text-[#617672]">
          {visitFee > 0 ? t("totalWithFee", { fee: formatCurrency(visitFee, locale) }) : t("total")}
        </span>
        <span className="font-bold tabular-nums text-[#104d49]">
          {total === null ? tForm("priceOnRequest") : formatCurrency(total, locale)}
        </span>
      </div>
    </div>
  );
}
