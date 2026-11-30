import { describe, expect, it } from "vitest";
import { UserRole } from "@/interfaces/user.interface";
import { NAV_ITEMS, navItemsFor } from "./navigation";

describe("navegación", () => {
    it("tiene entradas por rol y una cuenta para todos", () => {
        expect(NAV_ITEMS.some((item) => item.title === "Buscar tutores")).toBe(true);
        expect(NAV_ITEMS.some((item) => item.title === "Mi cuenta")).toBe(true);
    });

    it("filtra según los roles del usuario", () => {
        expect(navItemsFor([UserRole.STUDENT]).map((i) => i.title)).toEqual([
            "Inicio",
            "Buscar tutores",
            "Mis tutorías",
            "Mi cuenta"
        ]);
        expect(navItemsFor([UserRole.TUTOR]).map((i) => i.title)).toContain("Panel de tutor");
        expect(navItemsFor([UserRole.ADMIN]).map((i) => i.title)).toContain("Usuarios");
        expect(navItemsFor([]).map((i) => i.title)).toEqual([]);
    });
});
