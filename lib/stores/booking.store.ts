import { create } from "zustand";

interface BookingState {
  /** The "book a home visit" popup (BookVisitWizard), mounted once for the whole site (GlobalBookVisit). */
  bookVisitOpen: boolean;
  /** Something may open the popup soon (the home page, a voice call): load it now, so it opens at once. */
  bookVisitWanted: boolean;
  setBookVisitOpen: (open: boolean) => void;
  wantBookVisit: () => void;
}

/** Lets any page, and the voice assistant, open the booking popup. */
export const useBookingStore = create<BookingState>((set) => ({
  bookVisitOpen: false,
  bookVisitWanted: false,
  setBookVisitOpen: (open) => set({ bookVisitOpen: open }),
  wantBookVisit: () => set({ bookVisitWanted: true }),
}));
