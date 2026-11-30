import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./safe-redirect";

describe("safeRedirectPath", () => {
    it("acepta rutas internas y conserva query/hash", () => {
        expect(safeRedirectPath("/panel?x=1#y")).toBe("/panel?x=1#y");
    });

    it("rechaza URLs externas, relativas y valores raros", () => {
        expect(safeRedirectPath("https://evil.test")).toBe("/inicio");
        expect(safeRedirectPath("//evil.test")).toBe("/inicio");
        expect(safeRedirectPath("panel")).toBe("/inicio");
        expect(safeRedirectPath(undefined, "/tutores")).toBe("/tutores");
        expect(safeRedirectPath({}, "/tutores")).toBe("/tutores");
    });
});
