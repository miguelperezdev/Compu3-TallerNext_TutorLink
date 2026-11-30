import { describe, expect, it } from "vitest";
import { UserRole } from "@/interfaces/user.interface";
import { hasRole, homeForRoles, primaryRoleLabel, ROLE_LABEL } from "./roles";

describe("roles", () => {
    it("detecta si el usuario tiene alguno de los roles permitidos", () => {
        expect(hasRole([UserRole.STUDENT], [UserRole.STUDENT, UserRole.TUTOR])).toBe(true);
        expect(hasRole([UserRole.TUTOR], [UserRole.ADMIN])).toBe(false);
        expect(hasRole([], [UserRole.ADMIN])).toBe(false);
    });

    it("elige la pantalla de inicio por prioridad admin > tutor > student", () => {
        expect(homeForRoles([UserRole.STUDENT, UserRole.TUTOR, UserRole.ADMIN])).toBe("/admin/usuarios");
        expect(homeForRoles([UserRole.STUDENT, UserRole.TUTOR])).toBe("/panel");
        expect(homeForRoles([UserRole.STUDENT])).toBe("/inicio");
    });

    it("etiqueta el rol principal", () => {
        expect(primaryRoleLabel([UserRole.ADMIN])).toBe("Administrador");
        expect(primaryRoleLabel([UserRole.TUTOR])).toBe("Tutor");
        expect(primaryRoleLabel([UserRole.STUDENT])).toBe("Estudiante");
        expect(ROLE_LABEL[UserRole.ADMIN]).toBe("Administrador");
    });
});
