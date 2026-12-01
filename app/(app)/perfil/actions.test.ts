import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api";
import { disableTwoFactor, enableTwoFactor, setupTwoFactor } from "@/lib/auth-api";
import { requireSession } from "@/lib/session";
import { makeUser } from "@/test/fixtures";
import { twoFactorAction } from "./actions";

vi.mock("next/navigation", () => ({
    redirect: vi.fn((url: string) => {
        throw new Error(`REDIRECT:${url}`);
    })
}));
vi.mock("@/lib/auth-api", () => ({ setupTwoFactor: vi.fn(), enableTwoFactor: vi.fn(), disableTwoFactor: vi.fn() }));
vi.mock("@/lib/session", () => ({ requireSession: vi.fn() }));

function formData(values: Record<string, string>) {
    const data = new FormData();
    for (const [key, value] of Object.entries(values)) data.set(key, value);
    return data;
}

const off = { enabled: false };

beforeEach(() => {
    vi.mocked(requireSession).mockResolvedValue({ token: "jwt", user: makeUser() });
});

afterEach(() => {
    vi.resetAllMocks();
});

describe("twoFactorAction", () => {
    it("setup devuelve el QR y la clave, y cancel lo descarta", async () => {
        vi.mocked(setupTwoFactor).mockResolvedValue({ secret: "ABC", qrCode: "data:image/png;base64,x", otpauthUrl: "otpauth://x" });

        const state = await twoFactorAction(off, formData({ intent: "setup" }));
        expect(state).toEqual({ enabled: false, setup: { secret: "ABC", qrCode: "data:image/png;base64,x" } });

        await expect(twoFactorAction(state, formData({ intent: "cancel" }))).resolves.toEqual(off);
    });

    it("activa y desactiva con un código de 6 dígitos", async () => {
        const enabled = await twoFactorAction(off, formData({ intent: "enable", code: "123 456" }));
        expect(enableTwoFactor).toHaveBeenCalledWith("jwt", "123456");
        expect(enabled).toMatchObject({ enabled: true, done: expect.stringContaining("activada") });

        const disabled = await twoFactorAction(enabled, formData({ intent: "disable", code: "654321" }));
        expect(disableTwoFactor).toHaveBeenCalledWith("jwt", "654321");
        expect(disabled.enabled).toBe(false);
    });

    it("valida el código y la acción antes de llamar a la API", async () => {
        await expect(twoFactorAction(off, formData({ intent: "enable", code: "12" }))).resolves.toMatchObject({
            error: expect.stringContaining("6 dígitos")
        });
        await expect(twoFactorAction(off, formData({ intent: "otra" }))).resolves.toMatchObject({
            error: expect.stringContaining("no es válida")
        });
        expect(enableTwoFactor).not.toHaveBeenCalled();
    });

    it.each([
        [new ApiError(400, "Invalid two factor code"), "no es válido"],
        [new ApiError(404, "Not Found"), "todavía no tiene"],
        [new ApiError(400, "Otro error"), "Otro error"],
        [new Error("red caída"), "No pudimos conectar"]
    ])("traduce los errores del backend", async (error, message) => {
        vi.mocked(enableTwoFactor).mockRejectedValue(error);
        const state = await twoFactorAction(off, formData({ intent: "enable", code: "123456" }));
        expect(state.error).toContain(message);
    });

    it("manda al login si la sesión venció", async () => {
        vi.mocked(setupTwoFactor).mockRejectedValue(new ApiError(401, "Unauthorized"));
        await expect(twoFactorAction(off, formData({ intent: "setup" }))).rejects.toThrow("REDIRECT:/session-expired");
    });
});
