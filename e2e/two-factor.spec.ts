import { createHmac } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { PASSWORD, login, logout } from "./helpers";

/** TOTP (RFC 6238) mínimo para generar el mismo código que la app de autenticación. */
function totp(secret: string, now = Date.now()) {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    const bits = [...secret].map((char) => alphabet.indexOf(char).toString(2).padStart(5, "0")).join("");
    const key = Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2)));
    const counter = Buffer.alloc(8);
    counter.writeBigUInt64BE(BigInt(Math.floor(now / 30_000)));
    const hmac = createHmac("sha1", key).update(counter).digest();
    const offset = hmac[hmac.length - 1] & 0x0f;
    return String((hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

async function submitCredentials(page: Page, email: string) {
    await page.goto("/login");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(PASSWORD);
    await page.getByRole("button", { name: "Ingresar" }).click();
}

// Usa una cuenta nueva: no deja con 2FA a ningún usuario del seed.
test("activar 2FA, iniciar sesión con código y desactivarlo", async ({ page }) => {
    const email = `dosfa${Date.now()}@example.com`;

    await page.goto("/register");
    await page.getByLabel("Nombre completo").fill("Prueba Dos Pasos");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña", { exact: true }).fill(PASSWORD);
    await page.getByLabel(/confirmar/i).fill(PASSWORD);
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await page.waitForURL(/\/inicio/);

    await page.goto("/perfil");
    await page.getByRole("button", { name: "Configurar" }).click();
    const secret = (await page.locator("code").innerText()).trim();
    await page.getByLabel("Código de 6 dígitos").fill(totp(secret));
    await page.getByRole("button", { name: "Activar" }).click();
    await expect(page.getByText("Verificación en dos pasos activada.")).toBeVisible();
    await logout(page);

    await submitCredentials(page, email);
    const codeField = page.getByLabel("Código de verificación");
    await expect(codeField).toBeVisible();
    await codeField.fill(totp(secret));
    await page.getByRole("button", { name: "Ingresar" }).click();
    await page.waitForURL(/\/inicio/);

    await page.goto("/perfil");
    await page.getByLabel("Código de 6 dígitos").fill(totp(secret));
    await page.getByRole("button", { name: "Desactivar" }).click();
    await expect(page.getByText("Verificación en dos pasos desactivada.")).toBeVisible();
    await logout(page);
    await login(page, email);
});
