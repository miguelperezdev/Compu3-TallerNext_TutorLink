import { describe, expect, it } from "vitest";
import { UserRole } from "@/interfaces/user.interface";
import { createAuthStore, userHasRole } from "./auth-store";

const user = { id: "1", fullName: "Ana", email: "ana@example.com", roles: [UserRole.STUDENT] };

describe("auth-store", () => {
    it("empieza cargando y guarda el usuario que llega del servidor", () => {
        const store = createAuthStore();
        expect(store.getState()).toMatchObject({ status: "loading", user: null });

        store.getState().setUser(user);
        expect(store.getState()).toMatchObject({ status: "ready", user });
    });

    it("cada store es independiente", () => {
        const first = createAuthStore();
        first.getState().setUser(user);
        expect(createAuthStore().getState().user).toBeNull();
    });

    it("userHasRole respeta los roles", () => {
        expect(userHasRole(user, [UserRole.STUDENT])).toBe(true);
        expect(userHasRole(user, [UserRole.ADMIN])).toBe(false);
        expect(userHasRole(null, [UserRole.STUDENT])).toBe(false);
    });
});
