import { describe, expect, it, vi } from "vitest";
import { ApiError } from "./api";
import { handleApiError } from "./api-guard";

vi.mock("next/navigation", () => ({
    redirect: vi.fn((url: string) => {
        throw new Error(`REDIRECT:${url}`);
    })
}));

describe("handleApiError", () => {
    it("redirige a sesión vencida en 401", () => {
        expect(() => handleApiError(new ApiError(401, "expired"), "/tutores")).toThrow(
            "REDIRECT:/session-expired?from=%2Ftutores"
        );
    });

    it("relanza cualquier otro error", () => {
        const error = new ApiError(500, "boom");
        expect(() => handleApiError(error, "/tutores")).toThrow(error);
    });
});
