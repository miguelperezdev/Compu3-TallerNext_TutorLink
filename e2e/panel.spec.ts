import { expect, test } from "@playwright/test";
import { TUTOR_EMAIL, login } from "./helpers";

test.describe("Panel del tutor", () => {
    test.beforeEach(async ({ page }) => {
        await login(page, TUTOR_EMAIL);
    });

    test("muestra el resumen, las métricas y los accesos del panel", async ({ page }) => {
        await page.goto("/panel");

        await expect(page.getByRole("heading", { name: /Hola, Carlos/i })).toBeVisible();
        await expect(page.getByText("Pendientes")).toBeVisible();
        await expect(page.getByText("Confirmadas")).toBeVisible();
        await expect(page.getByText("Completadas")).toBeVisible();
        await expect(page.getByText("Promedio")).toBeVisible();
        await expect(page.getByText("Perfil verificado").or(page.getByText("Verificación pendiente"))).toBeVisible();
        await expect(page.getByRole("link", { name: "Ver todas" })).toHaveCount(2);
    });

    test("precarga y valida el formulario del perfil del tutor", async ({ page }) => {
        await page.goto("/panel/perfil");

        await expect(page.getByRole("heading", { name: "Mi perfil de tutor" })).toBeVisible();
        await expect(page.getByLabel("Bio")).toHaveValue(/Estudiante de ingeniería/i);
        await expect(page.getByLabel("Universidad")).toHaveValue("ICESI");

        await page.getByLabel("Bio").fill("corta");
        await page.getByRole("button", { name: "Guardar perfil" }).click();

        await expect(page.getByRole("alert").filter({ hasText: /bio debe tener al menos/i })).toBeVisible();
    });

    test("muestra el estado de reseñas recibidas", async ({ page }) => {
        await page.goto("/panel/resenas");

        await expect(page.getByRole("heading", { name: "Reseñas recibidas" })).toBeVisible();
        await expect(
            page
                .getByText(/Aún no tienes reseñas/i)
                .or(page.getByText(/reseñas/i).filter({ hasText: /promedio|reseña/i }))
                .first()
        ).toBeVisible();
    });
});
