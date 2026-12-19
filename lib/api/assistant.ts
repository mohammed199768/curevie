import { useQuery } from "@tanstack/react-query";
import { apiClient, publicApiClient } from "./client";

/** GET /assistant/status: whether the voice assistant can take a call now (switched on, keys ready, budget left). */
export interface VoiceAssistantStatus {
  available: boolean;
  max_minutes: number;
}

/** POST /assistant/sessions: a room on the voice server and a short-lived ticket to join it (5 minutes to join). */
export interface VoiceSessionTicket {
  session_id: string;
  url: string;
  token: string;
  max_minutes: number;
}

export const VOICE_STATUS_QUERY_KEY = ["assistant", "status"] as const;

export const assistantApi = {
  getStatus: async () =>
    (await publicApiClient.get<{ data: VoiceAssistantStatus }>("/assistant/status", { timeout: 8_000 })).data.data,

  /** Sends the access token when signed in (the order goes on the account), and works for guests too. */
  startSession: async (body: {
    consent: true;
    page: string;
    language: "ar" | "en";
    /** The page tools version this page understands (lib/voice/page-tools.ts): the assistant can work the screen. */
    page_tools?: number;
  }) =>
    (await apiClient.post<{ data: VoiceSessionTicket }>("/assistant/sessions", body, { timeout: 15_000 })).data.data,
};

export function useVoiceAssistantStatus() {
  return useQuery({
    queryKey: VOICE_STATUS_QUERY_KEY,
    queryFn: assistantApi.getStatus,
    staleTime: 5 * 60_000,
    retry: 0,
  });
}
