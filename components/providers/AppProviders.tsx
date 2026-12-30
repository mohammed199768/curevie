"use client";

import dynamic from "next/dynamic";
import { ThemeProvider } from "next-themes";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { ReactNode, useEffect, useState } from "react";
import { Toaster } from "sonner";
import { GlobalBookVisit } from "@/components/booking/GlobalBookVisit";
import { restoreSession } from "@/lib/session";

// Neither is part of the page itself, so they load after it instead of delaying it.
const InstallAppBanner = dynamic(() => import("@/components/pwa/InstallAppBanner").then((module) => module.InstallAppBanner), { ssr: false });
const VoiceAssistant = dynamic(() => import("@/components/voice/VoiceAssistant").then((module) => module.VoiceAssistant), { ssr: false });

interface AppProvidersProps {
  children: ReactNode;
}

/** Restores the patient session from the refresh cookie once per page load. */
function SessionBootstrap() {
  useEffect(() => {
    void restoreSession();
  }, []);

  return null;
}

export function AppProviders({ children }: AppProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
            staleTime: 60_000,
          },
          mutations: {
            retry: 0,
          },
        },
      }),
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        <SessionBootstrap />
        {children}
        <InstallAppBanner />
        <GlobalBookVisit />
        {/* Shown only while GET /assistant/status reports the voice assistant available. */}
        <VoiceAssistant />
        <Toaster richColors closeButton position="top-right" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
