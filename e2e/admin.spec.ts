import { expect, test } from "@playwright/test";
import {
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
    STUDENT_EMAIL,
    login,
    logout
} from "./helpers";

test.describe("Administración", () => {
    test.beforeEach(async ({ page }) => {
        await login(page, ADMIN_EMAIL, ADMIN_PASSWORD);
    });

    test("lista usuarios y roles", async ({ page }) => {
        await page.goto("/admin/usuarios");

        await expect(page.getByRole("heading", { name: "Usuarios" })).toBeVisible();
        await expect(page.getByRole("cell", { name: /Ana Pérez/ })).toBeVisible();
        await expect(page.getByRole("button", { name: "Guardar roles" }).first()).toBeVisible();
    });

    test("lista materias y permite abrir el formulario de edición", async ({ page }) => {
        await page.goto("/admin/materias");

        await expect(page.getByRole("heading", { name: "Materias" })).toBeVisible();
        await expect(page.getByRole("heading", { name: "Nueva materia" })).toBeVisible();
        await expect(page.getByRole("cell", { name: "Cálculo I", exact: true }).first()).toBeVisible();

        await page.getByRole("link", { name: "Editar" }).first().click();
        await expect(page.getByRole("heading", { name: "Editar materia" })).toBeVisible();
        await expect(page.getByLabel("Nombre")).not.toHaveValue("");

        await page.getByRole("button", { name: "Guardar materia" }).click();
        await expect(page).toHaveURL(/\/admin\/materias\?saved=1$/);
        await expect(page.getByText("Cambios guardados en la materia.")).toBeVisible();
        await expect(page.getByRole("heading", { name: "Nueva materia" })).toBeVisible();
        await expect(page.getByLabel("Nombre")).toHaveValue("");
    });

    test("reactiva un estudiante inactivo", async ({ page }) => {
        await page.goto("/admin/usuarios");
        const row = page.getByRole("row", { name: /Daniel Ospina/ });
        await expect(row.getByText("Inactivo")).toBeVisible();
        await row.getByRole("button", { name: "Activar" }).click();
        await expect(row.getByRole("button", { name: "Desactivar" })).toBeVisible();
        await expect(row.getByText("Inactivo")).toHaveCount(0);
    });

    test("muestra y verifica a los tutores pendientes", async ({ page }) => {
        await page.goto("/admin/tutores");

        await expect(page.getByRole("heading", { name: "Verificación de tutores" })).toBeVisible();
        const verify = page.getByRole("button", { name: "Verificar tutor" });
        await expect(verify).toBeVisible();
        await expect(page.getByText("Sebastián Rojas")).toBeVisible();

        await verify.click();
        await expect(page.getByText("No hay tutores pendientes")).toBeVisible();
    });

    test("el admin puede ver el perfil público sin el botón de reservar", async ({ page }) => {
        await logout(page);
        await login(page, STUDENT_EMAIL);
        await page.goto("/tutores");

        const profileLink = page.getByRole("link", { name: "Ver perfil" }).first();
        const href = await profileLink.getAttribute("href");
        expect(href).toMatch(/^\/tutores\/.+/);

        await logout(page);
        await login(page, ADMIN_EMAIL, ADMIN_PASSWORD);
        await page.goto(href!);

        await expect(page.getByRole("heading", { name: /Carlos Tutor/i })).toBeVisible();
        await expect(page.getByRole("link", { name: "Reservar tutoría" })).toHaveCount(0);
        await expect(page.getByRole("link", { name: "Volver a verificación" })).toHaveAttribute(
            "href",
            "/admin/tutores"
        );
    });
});
