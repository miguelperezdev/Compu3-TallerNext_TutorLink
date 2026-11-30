import { describe, expect, it } from "vitest";
import { getPageNumbers, paginate, readParam, readPositiveInt } from "./pagination";

describe("paginate", () => {
    const items = Array.from({ length: 23 }, (_, i) => i + 1);

    it("devuelve la página solicitada y los totales", () => {
        expect(paginate(items, 1, 10)).toEqual({
            items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
            current: 1,
            totalPages: 3,
            total: 23
        });
        expect(paginate(items, 2, 10).items).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    });

    it("limita páginas fuera de rango", () => {
        expect(paginate(items, 99, 10).current).toBe(3);
        expect(paginate(items, 0, 10).current).toBe(1);
        expect(paginate([], 5, 10)).toEqual({ items: [], current: 1, totalPages: 1, total: 0 });
    });
});

describe("getPageNumbers", () => {
    it("muestra todas cuando hay cinco o menos", () => {
        expect(getPageNumbers(1, 1)).toEqual([1]);
        expect(getPageNumbers(3, 5)).toEqual([1, 2, 3, 4, 5]);
    });

    it("agrega elipsis solo donde hay huecos", () => {
        expect(getPageNumbers(1, 10)).toEqual([1, 2, "...", 10]);
        expect(getPageNumbers(5, 10)).toEqual([1, "...", 4, 5, 6, "...", 10]);
        expect(getPageNumbers(10, 10)).toEqual([1, "...", 9, 10]);
    });
});

describe("readParam / readPositiveInt", () => {
    it("limpia strings y descarta arrays", () => {
        expect(readParam("  Icesi  ")).toBe("Icesi");
        expect(readParam(["a", "b"])).toBe("");
        expect(readParam(undefined)).toBe("");
    });

    it("lee enteros positivos o usa el fallback", () => {
        expect(readPositiveInt("3", 1)).toBe(3);
        expect(readPositiveInt("0", 7)).toBe(7);
        expect(readPositiveInt("-2", 7)).toBe(7);
        expect(readPositiveInt("abc", 7)).toBe(7);
        expect(readPositiveInt(undefined, 7)).toBe(7);
    });
});
