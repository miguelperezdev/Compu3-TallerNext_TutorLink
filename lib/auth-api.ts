import "server-only";
import { api, withAuth } from "./api";
import type { AuthResponse, TwoFactorSetup, User } from "@/interfaces/user.interface";

export async function login(email: string, password: string, twoFactorCode?: string) {
    const body = twoFactorCode ? { email, password, twoFactorCode } : { email, password };
    const { data } = await api.post<AuthResponse>("/user/auth", body);
    return data;
}

export async function register(email: string, password: string, fullName: string) {
    const { data } = await api.post<AuthResponse>("/user/signup", { email, password, fullName });
    return data;
}

/** Invalida el JWT en el backend (tokenVersion++). */
export async function logout(token: string) {
    await api.post("/user/logout", undefined, withAuth(token));
}

export async function getMe(token: string) {
    const { data } = await api.get<User>("/user/me", withAuth(token));
    return data;
}

// --- Segundo factor (TOTP) ---

export async function setupTwoFactor(token: string) {
    const { data } = await api.post<TwoFactorSetup>("/user/2fa/setup", undefined, withAuth(token));
    return data;
}

export async function enableTwoFactor(token: string, code: string) {
    await api.post("/user/2fa/enable", { code }, withAuth(token));
}

export async function disableTwoFactor(token: string, code: string) {
    await api.post("/user/2fa/disable", { code }, withAuth(token));
}
