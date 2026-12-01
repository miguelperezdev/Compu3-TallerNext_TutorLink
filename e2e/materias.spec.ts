import { expect, test } from "@playwright/test";
import { ADMIN_EMAIL, ADMIN_PASSWORD, login } from "./helpers";

test("CRUD de materias: crear, validar, listar, editar y eliminar", async ({ page }) => {
    const name = `Materia E2E ${Date.now()}`;
    const edited = `${name} editada`;

    await login(page, ADMIN_EMAIL, ADMIN_PASSWORD);
    await page.goto("/admin/materias");

    // Validación: no deja guardar vacío.
    await page.getByRole("button", { name: "Guardar materia" }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();

    await page.getByLabel("Nombre").fill(name);
    // Los filtros de la lista usan las mismas etiquetas: se escribe en el formulario de la materia.
    const form = page.locator("form", { has: page.getByRole("button", { name: "Guardar materia" }) });
    await form.getByLabel("Universidad").fill("ICESI");
    await form.getByLabel("Semestre").fill("5");
    await page.getByRole("button", { name: "Guardar materia" }).click();
    await expect(page.getByText("Materia guardada.")).toBeVisible();

    await page.goto(`/admin/materias?q=${encodeURIComponent(name)}`);
    const row = page.getByRole("row", { name: new RegExp(name) });
    await row.getByRole("link", { name: "Editar" }).click();
    await expect(page.getByRole("heading", { name: "Editar materia" })).toBeVisible();
    await page.getByLabel("Nombre").fill(edited);
    await page.getByRole("button", { name: "Guardar materia" }).click();
    await expect(page.getByText("Cambios guardados en la materia.")).toBeVisible();

    await page.goto(`/admin/materias?q=${encodeURIComponent(edited)}`);
    const editedRow = page.getByRole("row", { name: new RegExp(edited) });
    await editedRow.getByRole("button", { name: "Eliminar" }).click();
    await editedRow.getByRole("button", { name: "Sí, eliminar" }).click();
    await expect(editedRow).toHaveCount(0);
});
