import {
  apiClient,
  publicApiClient,
} from "@/shared/api/client";

import type { ApiSchema } from "@/shared/api/types";

export type AuthUser = ApiSchema<"Me">;
export type AuthResponse = ApiSchema<"LoginResponse">;
export type OtpResponse = ApiSchema<"OtpRequestResponse">;
export type RefreshResponse = ApiSchema<"TokenRefresh">;

export const authService = {
  async requestOtp(phone: string) {
    const payload: ApiSchema<"OtpRequestRequest"> = {
      phone,
    };

    const { data } = await publicApiClient.post<OtpResponse>(
      "auth/otp/request/",
      payload,
    );

    return data;
  },

  async verifyOtp(phone: string, code: string) {
    const payload: ApiSchema<"OtpVerifyRequest"> = {
      phone,
      code,
    };

    const { data } = await publicApiClient.post<AuthResponse>(
      "auth/otp/verify/",
      payload,
    );

    return data;
  },

  async login(username: string, password: string) {
    const payload: ApiSchema<"LoginRequest"> = {
      username,
      password,
    };

    const { data } = await publicApiClient.post<AuthResponse>(
      "auth/login/",
      payload,
    );

    return data;
  },

  async telegramLogin(initData: string) {
    const payload: ApiSchema<"TelegramLoginRequest"> = {
      init_data: initData,
    };

    const { data } = await publicApiClient.post<AuthResponse>(
      "auth/telegram/",
      payload,
    );

    return data;
  },

  async getMe() {
    const { data } = await apiClient.get<AuthUser>(
      "auth/me/",
    );

    return data;
  },

  async refresh(refresh: string) {
    const payload: ApiSchema<"TokenRefreshRequest"> = {
      refresh,
    };

    const { data } =
      await publicApiClient.post<RefreshResponse>(
        "auth/refresh/",
        payload,
      );

    return data;
  },

  async verifyToken(token: string) {
    const payload: ApiSchema<"TokenVerifyRequest"> = {
      token,
    };

    await publicApiClient.post(
      "auth/verify/",
      payload,
    );
  },

  async logout(refresh: string) {
    const payload: ApiSchema<"LogoutRequest"> = {
      refresh,
    };

    await apiClient.post(
      "auth/logout/",
      payload,
    );
  },

  async changePassword(
    payload: ApiSchema<"ChangePasswordRequest">,
  ) {
    await apiClient.post(
      "auth/change-password/",
      payload,
    );
  },
};

