"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPublicServiceSummary } from "@/lib/public-service-categories";

/**
 * Item counts of the public service pages and which of them are still "coming soon" (one shared request for
 * the home board, the services hub, the category pages and the booking form).
 */
export function usePublicCategorySummary() {
  return useQuery({
    queryKey: ["public-home", "service-summary"],
    queryFn: fetchPublicServiceSummary,
    staleTime: 10 * 60 * 1000,
  });
}
