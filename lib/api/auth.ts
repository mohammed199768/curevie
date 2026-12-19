import { apiClient } from "./client";
import { LoginResponse, PatientUser } from "./types";

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
  phone: string;
  secondary_phone?: string;
  address?: string;
  area_id?: string;
  date_of_birth?: string;
  gender?: string;
}

export interface OrderAccountResponse extends LoginResponse {
  /** True when the order joined an account that already used this phone. */
  existing_account: boolean;
}

export interface OrderAccountCodeSent {
  expires_in: number;
  channel: string;
  /** The order's phone, masked (e.g. 079****567). The number itself is never sent back. */
  phone_hint: string;
}

export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post<LoginResponse>("/auth/login", { email, password, role: "PATIENT" }),

  register: (data: RegisterPayload) => apiClient.post<LoginResponse>("/auth/register", data),

  /** Reads the current patient. Pass a token to use it explicitly (session restore) without retry/redirect. */
  me: (accessToken?: string) =>
    apiClient.get<PatientUser>("/auth/me", accessToken
      ? { headers: { Authorization: `Bearer ${accessToken}` }, skipAuthRefresh: true }
      : undefined),

  /** One tap after a guest order: the order's details become a phone account. 403 CODE_REQUIRED asks for a code. */
  orderAccount: (trackingToken: string, code?: string) =>
    apiClient.post<OrderAccountResponse>(
      "/auth/order-account",
      { tracking_token: trackingToken, ...(code ? { code } : {}) },
      { timeout: 20_000 },
    ),

  /** Sends a code to the phone of a guest order. */
  orderAccountCode: async (trackingToken: string) =>
    (
      await apiClient.post<{ data: OrderAccountCodeSent }>(
        "/auth/order-account/code",
        { tracking_token: trackingToken },
        { timeout: 20_000 },
      )
    ).data.data,

  /** Sign-in with a code sent to the phone (request the code with verificationApi.requestPhoneCode). */
  phoneLogin: (phone: string, code: string) =>
    apiClient.post<LoginResponse>("/auth/phone-login", { phone, code }, { timeout: 20_000 }),

  logout: () => apiClient.post<{ message: string }>("/auth/logout", {}),

  changePassword: (data: ChangePasswordPayload) =>
    apiClient.put<{ message: string }>("/auth/change-password", data),
};
