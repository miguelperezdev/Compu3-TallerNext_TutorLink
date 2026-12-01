import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api";
import { login, logout, register } from "@/lib/auth-api";
import { homeForRoles } from "@/lib/roles";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { createSession, deleteSession, getToken } from "@/lib/session";
import { makeUser } from "@/test/fixtures";
import { loginAction, logoutAction, registerAction } from "./actions";

vi.mock("next/navigation", () => ({
    redirect: vi.fn((url: string) => {
        throw new Error(`REDIRECT:${url}`);
    })
}));
vi.mock("@/lib/auth-api", () => ({
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn()
}));
vi.mock("@/lib/session", () => ({
    createSession: vi.fn(),
    deleteSession: vi.fn(),
    getToken: vi.fn()
}));
vi.mock("@/lib/roles", () => ({ homeForRoles: vi.fn(() => "/inicio") }));
vi.mock("@/lib/safe-redirect", () => ({ safeRedirectPath: vi.fn((_v: unknown, fallback: string) => fallback) }));

function formData(values: Record<string, string>) {
    const data = new FormData();
    for (const [key, value] of Object.entries(values)) data.set(key, value);
    return data;
}

const auth = { ...makeUser(), token: "jwt" };

beforeEach(() => {
    vi.mocked(createSession).mockResolvedValue(undefined);
    vi.mocked(deleteSession).mockResolvedValue(undefined);
    vi.mocked(getToken).mockResolvedValue("jwt");
    vi.mocked(logout).mockResolvedValue(undefined);
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("loginAction con 2FA", () => {
    const credentials = { email: "ana@example.com", password: "Secreta123" };

    it("pide el código cuando el backend lo exige", async () => {
        vi.mocked(login).mockRejectedValue(new ApiError(401, "Two factor code required"));
        await expect(loginAction({}, formData(credentials))).resolves.toEqual({
            email: credentials.email,
            requiresCode: true
        });
    });

    it("avisa si el código es incorrecto", async () => {
        vi.mocked(login).mockRejectedValue(new ApiError(401, "Invalid two factor code"));
        const state = await loginAction({}, formData({ ...credentials, twoFactorCode: "000000" }));
        expect(state).toMatchObject({ requiresCode: true, error: expect.stringContaining("no es válido") });
    });

    it("valida el formato antes de llamar a la API", async () => {
        const state = await loginAction({}, formData({ ...credentials, twoFactorCode: "12" }));
        expect(state.requiresCode).toBe(true);
        expect(login).not.toHaveBeenCalled();
    });

    it("envía el código e inicia sesión", async () => {
        vi.mocked(login).mockResolvedValue(auth);
        await expect(loginAction({}, formData({ ...credentials, twoFactorCode: "123456" }))).rejects.toThrow("REDIRECT:");
        expect(login).toHaveBeenCalledWith(credentials.email, credentials.password, "123456");
    });
});

describe("loginAction", () => {
    it("valida email y contraseña antes de llamar a la API", async () => {
        const state = await loginAction({}, formData({ email: "mal", password: "corta" }));
        expect(state.error).toMatch(/inválidos/i);
        expect(login).not.toHaveBeenCalled();
    });

    it("crea la sesión y redirige al home del rol", async () => {
        vi.mocked(login).mockResolvedValue(auth);

        await expect(
            loginAction({}, formData({ email: "ana@example.com", password: "Secreta123", from: "/x" }))
        ).rejects.toThrow("REDIRECT:/inicio");

        expect(login).toHaveBeenCalledWith("ana@example.com", "Secreta123", undefined);
        expect(createSession).toHaveBeenCalledWith("jwt", {
            id: auth.id,
            email: auth.email,
            fullName: auth.fullName,
            roles: auth.roles
        });
        expect(safeRedirectPath).toHaveBeenCalledWith("/x", "/inicio");
    });

    it("distingue credenciales inválidas de fallos del servidor", async () => {
        vi.mocked(login).mockRejectedValueOnce(new ApiError(401, "bad"));
        await expect(loginAction({}, formData({ email: "ana@example.com", password: "Secreta123" }))).resolves.toMatchObject({
            error: expect.stringMatching(/incorrectos/i)
        });

        vi.mocked(login).mockRejectedValueOnce(new ApiError(500, "boom"));
        await expect(loginAction({}, formData({ email: "ana@example.com", password: "Secreta123" }))).resolves.toMatchObject({
            error: expect.stringMatching(/no pudimos conectar/i)
        });
    });
});

describe("registerAction", () => {
    it("valida todos los campos", async () => {
        const state = await registerAction(
            {},
            formData({ fullName: "A", email: "mal", password: "12345678", confirmPassword: "otra" })
        );
        expect(state.errors).toMatchObject({
            fullName: expect.any(String),
            email: expect.any(String),
            confirmPassword: expect.any(String)
        });
        expect(register).not.toHaveBeenCalled();
    });

    it("crea la cuenta y redirige", async () => {
        vi.mocked(register).mockResolvedValue(auth);

        await expect(
            registerAction(
                {},
                formData({
                    fullName: "Ana Pérez",
                    email: "ana@example.com",
                    password: "Secreta123",
                    confirmPassword: "Secreta123"
                })
            )
        ).rejects.toThrow("REDIRECT:/inicio");

        expect(register).toHaveBeenCalledWith("ana@example.com", "Secreta123", "Ana Pérez");
        expect(createSession).toHaveBeenCalled();
        expect(homeForRoles).toHaveBeenCalledWith(auth.roles);
    });

    it("maneja 409, otros errores de API y red", async () => {
        vi.mocked(register).mockRejectedValueOnce(new ApiError(409, "duplicado"));
        await expect(
            registerAction(
                {},
                formData({ fullName: "Ana", email: "ana@example.com", password: "Secreta123", confirmPassword: "Secreta123" })
            )
        ).resolves.toMatchObject({ errors: { email: expect.stringMatching(/ya existe/i) } });

        vi.mocked(register).mockRejectedValueOnce(new ApiError(400, "bad"));
        await expect(
            registerAction(
                {},
                formData({ fullName: "Ana", email: "ana@example.com", password: "Secreta123", confirmPassword: "Secreta123" })
            )
        ).resolves.toMatchObject({ error: expect.stringContaining("bad") });

        vi.mocked(register).mockRejectedValueOnce(new Error("network"));
        await expect(
            registerAction(
                {},
                formData({ fullName: "Ana", email: "ana@example.com", password: "Secreta123", confirmPassword: "Secreta123" })
            )
        ).resolves.toMatchObject({ error: expect.stringMatching(/no pudimos conectar/i) });
    });
});

describe("logoutAction", () => {
    it("revoca el token y borra la sesión", async () => {
        await expect(logoutAction()).rejects.toThrow("REDIRECT:/login");
        expect(logout).toHaveBeenCalledWith("jwt");
        expect(deleteSession).toHaveBeenCalled();
    });

    it("cierra la sesión local aunque falle el backend o no haya token", async () => {
        vi.mocked(logout).mockRejectedValue(new Error("network"));
        await expect(logoutAction()).rejects.toThrow("REDIRECT:/login");
        expect(deleteSession).toHaveBeenCalled();

        vi.mocked(getToken).mockResolvedValue(undefined);
        await expect(logoutAction()).rejects.toThrow("REDIRECT:/login");
        expect(logout).toHaveBeenCalledTimes(1);
    });
});
