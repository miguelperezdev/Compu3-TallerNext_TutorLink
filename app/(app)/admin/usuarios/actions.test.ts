import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api";
import { requireRole } from "@/lib/session";
import { activateUser, deactivateUser, updateUserRoles } from "@/lib/user-api";
import { UserRole } from "@/interfaces/user.interface";
import { makeUser } from "@/test/fixtures";
import { activateUserAction, deactivateUserAction, updateUserRolesAction } from "./actions";

vi.mock("next/navigation", () => ({
    redirect: vi.fn((url: string) => {
        throw new Error(`REDIRECT:${url}`);
    })
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/session", () => ({ requireRole: vi.fn() }));
vi.mock("@/lib/user-api", () => ({
    updateUserRoles: vi.fn(),
    activateUser: vi.fn(),
    deactivateUser: vi.fn()
}));

function formData(values: Record<string, string | string[]>) {
    const data = new FormData();
    for (const [key, value] of Object.entries(values)) {
        if (Array.isArray(value)) value.forEach((v) => data.append(key, v));
        else data.set(key, value);
    }
    return data;
}

beforeEach(() => {
    vi.mocked(requireRole).mockResolvedValue({ token: "jwt", user: makeUser({ roles: [UserRole.ADMIN] }) });
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("updateUserRolesAction", () => {
    it("actualiza roles válidos y revalida", async () => {
        vi.mocked(updateUserRoles).mockResolvedValue(makeUser());

        const state = await updateUserRolesAction({}, formData({ id: "u1", roles: ["tutor", "admin", "inventado"] }));

        expect(updateUserRoles).toHaveBeenCalledWith("jwt", "u1", [UserRole.TUTOR, UserRole.ADMIN]);
        expect(revalidatePath).toHaveBeenCalledWith("/admin/usuarios");
        expect(state).toEqual({ done: "Roles actualizados." });
    });

    it("rechaza id vacío o sin roles", async () => {
        await expect(updateUserRolesAction({}, formData({ roles: ["student"] }))).resolves.toEqual({
            error: "Usuario inválido."
        });
        await expect(updateUserRolesAction({}, formData({ id: "u1", roles: ["inventado"] }))).resolves.toEqual({
            error: "Selecciona al menos un rol."
        });
        expect(updateUserRoles).not.toHaveBeenCalled();
    });

    it("maneja errores de API", async () => {
        vi.mocked(updateUserRoles).mockRejectedValueOnce(new ApiError(400, "payload inválido"));
        await expect(updateUserRolesAction({}, formData({ id: "u1", roles: ["student"] }))).resolves.toEqual({
            error: "payload inválido"
        });

        vi.mocked(updateUserRoles).mockRejectedValueOnce(new ApiError(403, "forbidden"));
        await expect(updateUserRolesAction({}, formData({ id: "u1", roles: ["student"] }))).resolves.toMatchObject({
            error: expect.stringMatching(/permiso/i)
        });

        vi.mocked(updateUserRoles).mockRejectedValueOnce(new ApiError(404, "missing"));
        await expect(updateUserRolesAction({}, formData({ id: "u1", roles: ["student"] }))).resolves.toMatchObject({
            error: expect.stringMatching(/ya no existe/i)
        });

        vi.mocked(updateUserRoles).mockRejectedValueOnce(new Error("network"));
        await expect(updateUserRolesAction({}, formData({ id: "u1", roles: ["student"] }))).resolves.toMatchObject({
            error: expect.stringMatching(/no pudimos conectar/i)
        });
    });

    it("401 redirige a sesión vencida", async () => {
        vi.mocked(updateUserRoles).mockRejectedValue(new ApiError(401, "expired"));
        await expect(updateUserRolesAction({}, formData({ id: "u1", roles: ["student"] }))).rejects.toThrow(
            "REDIRECT:/session-expired?from=%2Fadmin%2Fusuarios"
        );
    });
});

describe("deactivateUserAction", () => {
    it("desactiva y revalida", async () => {
        vi.mocked(deactivateUser).mockResolvedValue({ message: "ok" });

        const state = await deactivateUserAction({}, formData({ id: "u1" }));

        expect(deactivateUser).toHaveBeenCalledWith("jwt", "u1");
        expect(revalidatePath).toHaveBeenCalledWith("/admin/usuarios");
        expect(state).toEqual({ done: "Usuario desactivado." });
    });

    it("rechaza id vacío", async () => {
        await expect(deactivateUserAction({}, formData({ id: "" }))).resolves.toEqual({ error: "Usuario inválido." });
    });

    it("maneja errores de API y redirección 401", async () => {
        vi.mocked(deactivateUser).mockRejectedValueOnce(new ApiError(400, "bad"));
        await expect(deactivateUserAction({}, formData({ id: "u1" }))).resolves.toEqual({ error: "bad" });

        vi.mocked(deactivateUser).mockRejectedValueOnce(new ApiError(403, "forbidden"));
        await expect(deactivateUserAction({}, formData({ id: "u1" }))).resolves.toMatchObject({
            error: expect.stringMatching(/permiso/i)
        });

        vi.mocked(deactivateUser).mockRejectedValueOnce(new ApiError(404, "missing"));
        await expect(deactivateUserAction({}, formData({ id: "u1" }))).resolves.toMatchObject({
            error: expect.stringMatching(/ya no existe/i)
        });

        vi.mocked(deactivateUser).mockRejectedValueOnce(new Error("network"));
        await expect(deactivateUserAction({}, formData({ id: "u1" }))).resolves.toMatchObject({
            error: expect.stringMatching(/no pudimos conectar/i)
        });

        vi.mocked(deactivateUser).mockRejectedValueOnce(new ApiError(401, "expired"));
        await expect(deactivateUserAction({}, formData({ id: "u1" }))).rejects.toThrow(
            "REDIRECT:/session-expired?from=%2Fadmin%2Fusuarios"
        );
    });
});

describe("activateUserAction", () => {
    it("activa y revalida", async () => {
        vi.mocked(activateUser).mockResolvedValue(makeUser({ isActive: true }));

        const state = await activateUserAction({}, formData({ id: "u1" }));

        expect(activateUser).toHaveBeenCalledWith("jwt", "u1");
        expect(revalidatePath).toHaveBeenCalledWith("/admin/usuarios");
        expect(state).toEqual({ done: "Usuario activado." });
    });

    it("rechaza id vacío y maneja errores", async () => {
        await expect(activateUserAction({}, formData({ id: "" }))).resolves.toEqual({ error: "Usuario inválido." });

        vi.mocked(activateUser).mockRejectedValueOnce(new ApiError(403, "forbidden"));
        await expect(activateUserAction({}, formData({ id: "u1" }))).resolves.toMatchObject({
            error: expect.stringMatching(/permiso/i)
        });

        vi.mocked(activateUser).mockRejectedValueOnce(new ApiError(404, "missing"));
        await expect(activateUserAction({}, formData({ id: "u1" }))).resolves.toMatchObject({
            error: expect.stringMatching(/ya no existe/i)
        });

        vi.mocked(activateUser).mockRejectedValueOnce(new Error("network"));
        await expect(activateUserAction({}, formData({ id: "u1" }))).resolves.toMatchObject({
            error: expect.stringMatching(/no pudimos conectar/i)
        });
    });

    it("401 redirige a sesión vencida", async () => {
        vi.mocked(activateUser).mockRejectedValue(new ApiError(401, "expired"));
        await expect(activateUserAction({}, formData({ id: "u1" }))).rejects.toThrow(
            "REDIRECT:/session-expired?from=%2Fadmin%2Fusuarios"
        );
    });
});
