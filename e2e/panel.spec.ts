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
        // Esperar a que la página termine de cargar e hidratar antes de escribir:
        // si se llena antes de la hidratación, React puede revertir el valor al
        // que vino del servidor y el submit enviaría la bio original.
        await page.waitForLoadState("networkidle");

        await expect(page.getByRole("heading", { name: "Mi perfil de tutor" })).toBeVisible();
        const bio = page.getByLabel("Bio");
        await expect(bio).toHaveValue(/Estudiante de ingeniería/i);
        await expect(page.getByLabel("Universidad")).toHaveValue("ICESI");

        await bio.fill("corta");
        await expect(bio).toHaveValue("corta");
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
