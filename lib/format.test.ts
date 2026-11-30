import { afterEach, describe, expect, it, vi } from "vitest";
import {
    firstName,
    formatCOP,
    formatDate,
    formatDateTime,
    formatRelative,
    formatTimeRange,
    getInitials
} from "./format";

afterEach(() => {
    vi.useRealTimers();
});

describe("format", () => {
    it("formatea COP sin decimales", () => {
        expect(formatCOP(15000)).toContain("15");
        expect(formatCOP(0)).toContain("0");
    });

    it("formatea fechas y horas en español", () => {
        expect(formatDate("2026-12-09T15:00:00.000Z")).toMatch(/2026/);
        expect(formatDateTime("2026-12-09T15:00:00.000Z")).toMatch(/^[A-ZÁÉÍÓÚ]/);
        expect(formatTimeRange("2026-12-09T15:00:00.000Z", "2026-12-09T17:00:00.000Z")).toContain("–");
    });

    it("formatea tiempos relativos en minutos, horas y días", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-12-09T12:00:00.000Z"));

        expect(formatRelative("2026-12-09T11:30:00.000Z")).toContain("30");
        expect(formatRelative("2026-12-09T09:00:00.000Z")).toContain("3");
        expect(formatRelative("2026-12-06T12:00:00.000Z")).toContain("3");
    });

    it("obtiene iniciales y primer nombre", () => {
        expect(getInitials("Ana Pérez")).toBe("AP");
        expect(getInitials("Carlos")).toBe("C");
        expect(getInitials("  ")).toBe("?");
        expect(firstName("Ana María Pérez")).toBe("Ana");
        expect(firstName("")).toBe("Hola");
    });
});
