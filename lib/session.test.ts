import { beforeEach, describe, expect, it, vi } from "vitest";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { UserRole } from "@/interfaces/user.interface";
import {
    createSession,
    deleteSession,
    getCurrentUser,
    getToken,
    requireRole,
    requireSession,
    TOKEN_COOKIE,
    USER_COOKIE
} from "./session";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("next/navigation", () => ({
    redirect: vi.fn((url: string) => {
        throw new Error(`REDIRECT:${url}`);
    })
}));

const cookieStore = {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn()
};

const user = {
    id: "u1",
    email: "ana@example.com",
    fullName: "Ana Pérez",
    roles: [UserRole.STUDENT]
};

beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(cookies).mockResolvedValue(cookieStore as never);
});

describe("createSession / deleteSession", () => {
    it("guarda token y usuario en cookies", async () => {
        await createSession("jwt", user);

        expect(cookieStore.set).toHaveBeenCalledWith(TOKEN_COOKIE, "jwt", expect.objectContaining({ httpOnly: true }));
        expect(cookieStore.set).toHaveBeenCalledWith(
            USER_COOKIE,
            JSON.stringify(user),
            expect.objectContaining({ path: "/" })
        );
    });

    it("elimina ambas cookies", async () => {
        await deleteSession();
        expect(cookieStore.delete).toHaveBeenCalledWith(TOKEN_COOKIE);
        expect(cookieStore.delete).toHaveBeenCalledWith(USER_COOKIE);
    });

    it("lee el token", async () => {
        cookieStore.get.mockReturnValue({ value: "jwt" });
        await expect(getToken()).resolves.toBe("jwt");
        cookieStore.get.mockReturnValue(undefined);
        await expect(getToken()).resolves.toBeUndefined();
    });
});

describe("getCurrentUser", () => {
    it("devuelve null si no hay cookie", async () => {
        cookieStore.get.mockReturnValue(undefined);
        await expect(getCurrentUser()).resolves.toBeNull();
    });

    it("devuelve null si el JSON es inválido o incompleto", async () => {
        cookieStore.get.mockReturnValue({ value: "{" });
        await expect(getCurrentUser()).resolves.toBeNull();

        cookieStore.get.mockReturnValue({ value: JSON.stringify({ id: 1 }) });
        await expect(getCurrentUser()).resolves.toBeNull();
    });

    it("filtra roles desconocidos", async () => {
        cookieStore.get.mockReturnValue({
            value: JSON.stringify({ ...user, roles: ["student", "otro"] })
        });
        await expect(getCurrentUser()).resolves.toEqual({ ...user, roles: [UserRole.STUDENT] });
    });
});

describe("requireSession / requireRole", () => {
    it("devuelve la sesión cuando hay token y usuario", async () => {
        cookieStore.get.mockImplementation((name: string) =>
            name === TOKEN_COOKIE ? { value: "jwt" } : { value: JSON.stringify(user) }
        );

        await expect(requireSession("/inicio")).resolves.toEqual({ token: "jwt", user });
    });

    it("redirige a login si falta la sesión", async () => {
        cookieStore.get.mockReturnValue(undefined);

        await expect(requireSession("/inicio")).rejects.toThrow("REDIRECT:/session-expired?from=%2Finicio");
        expect(redirect).toHaveBeenCalled();
    });

    it("permite el rol y redirige si no lo tiene", async () => {
        cookieStore.get.mockImplementation((name: string) =>
            name === TOKEN_COOKIE ? { value: "jwt" } : { value: JSON.stringify(user) }
        );

        await expect(requireRole([UserRole.STUDENT], "/inicio")).resolves.toEqual({ token: "jwt", user });

        await expect(requireRole([UserRole.ADMIN], "/inicio")).rejects.toThrow("REDIRECT:/inicio");
    });
});
