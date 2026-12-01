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

    // Tras una validación fallida React resetea el formulario. Recargamos para
    // empezar de un estado limpio y evitar la carrera entre ese reset y el llenado
    // (si el reset llega después de escribir "Nombre", se pierde y se envía vacío).
    await page.goto("/admin/materias");
    await expect(page.getByRole("heading", { name: "Nueva materia" })).toBeVisible();

    // Los filtros de la lista reutilizan las etiquetas Universidad/Semestre:
    // todo se limita al formulario de la materia.
    const form = page.locator("form", { has: page.getByRole("button", { name: "Guardar materia" }) });
    const nameInput = form.getByLabel("Nombre");
    const universityInput = form.getByLabel("Universidad");
    const semesterInput = form.getByLabel("Semestre");

    await nameInput.fill(name);
    await universityInput.fill("ICESI");
    await semesterInput.fill("5");
    // Confirmar que los valores quedaron antes de enviar (evita un submit vacío).
    await expect(nameInput).toHaveValue(name);
    await expect(universityInput).toHaveValue("ICESI");
    await expect(semesterInput).toHaveValue("5");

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
