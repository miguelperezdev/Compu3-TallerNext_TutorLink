import { describe, expect, it } from "vitest";
import { api, ApiError, isApiError, toResult, unwrap } from "./api";

describe("ApiError", () => {
    it("conserva el status y el nombre", () => {
        const error = new ApiError(404, "no encontrado");
        expect(error.status).toBe(404);
        expect(error.name).toBe("ApiError");
        expect(error.message).toBe("no encontrado");
    });

    it("reconoce errores por instancia y por forma", () => {
        expect(isApiError(new ApiError(400, "bad"))).toBe(true);
        expect(isApiError(Object.assign(new Error("x"), { name: "ApiError", status: 409 }))).toBe(true);
        expect(isApiError(new Error("x"))).toBe(false);
        expect(isApiError(null)).toBe(false);
    });
});

describe("toResult / unwrap", () => {
    it("envuelve una respuesta exitosa", async () => {
        await expect(toResult(async () => 42)).resolves.toEqual({ ok: true, data: 42 });
    });

    it("devuelve los 4xx como resultado", async () => {
        await expect(toResult(async () => { throw new ApiError(404, "no existe"); })).resolves.toEqual({
            ok: false,
            status: 404,
            message: "no existe"
        });
    });

    it("relanza 5xx y errores de red", async () => {
        await expect(toResult(async () => { throw new ApiError(500, "boom"); })).rejects.toThrow("boom");
        await expect(toResult(async () => { throw new Error("ECONNREFUSED"); })).rejects.toThrow("ECONNREFUSED");
    });

    it("unwrap devuelve datos o relanza ApiError", () => {
        expect(unwrap({ ok: true, data: "ok" })).toBe("ok");
        expect(() => unwrap({ ok: false, status: 403, message: "no" })).toThrow(ApiError);
    });
});

describe("interceptor de axios", () => {
    it("normaliza mensajes string[] y los convierte en ApiError", async () => {
        const handlers = (api.interceptors.response as unknown as {
            handlers: { rejected: (error: unknown) => Promise<unknown> }[];
        }).handlers;
        const rejected = handlers[0].rejected;

        await expect(
            rejected({
                isAxiosError: true,
                message: "fallback",
                response: { status: 400, data: { message: ["campo A", "campo B"] } }
            })
        ).rejects.toMatchObject({ name: "ApiError", status: 400, message: "campo A. campo B" });
    });

    it("deja pasar errores sin response", async () => {
        const handlers = (api.interceptors.response as unknown as {
            handlers: { rejected: (error: unknown) => Promise<unknown> }[];
        }).handlers;
        const error = new Error("network");

        await expect(handlers[0].rejected(error)).rejects.toBe(error);
    });
});
