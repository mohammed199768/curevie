"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { BOOKINGS_ENABLED } from "@/lib/launch";
import { useBookingStore } from "@/lib/stores/booking.store";

const BookVisitWizard = dynamic(() => import("./BookVisitWizard").then((module) => module.BookVisitWizard), { ssr: false });

/**
 * The booking popup for the whole site, so the home page and the voice assistant open the same one from any page.
 * Its code loads the first time something wants it (booking.store wantBookVisit or setBookVisitOpen).
 */
export function GlobalBookVisit() {
  const open = useBookingStore((state) => state.bookVisitOpen);
  const wanted = useBookingStore((state) => state.bookVisitWanted);
  const setOpen = useBookingStore((state) => state.setBookVisitOpen);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (open || wanted) setMounted(true);
  }, [open, wanted]);

  if (!BOOKINGS_ENABLED || !mounted) return null;
  return <BookVisitWizard open={open} onOpenChange={setOpen} />;
}
