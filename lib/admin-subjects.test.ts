import { describe, expect, it } from "vitest";
import { USERS_FETCH_LIMIT, USERS_PAGE_SIZE } from "./admin-users";
import { parseSubjectSearchParams, SUBJECTS_FETCH_LIMIT, SUBJECTS_PAGE_SIZE } from "./admin-subjects";

describe("parseSubjectSearchParams", () => {
    it("lee y limpia los filtros", () => {
        expect(parseSubjectSearchParams({ q: " cálculo ", university: " Icesi ", semester: "2", page: "3" })).toEqual({
            q: "cálculo",
            university: "Icesi",
            semester: "2",
            page: 3
        });
    });

    it("usa valores por defecto", () => {
        expect(parseSubjectSearchParams({ page: "0" })).toEqual({
            q: "",
            university: "",
            semester: "",
            page: 1
        });
    });

    it("expone los límites de paginación", () => {
        expect(SUBJECTS_PAGE_SIZE).toBe(10);
        expect(SUBJECTS_FETCH_LIMIT).toBe(200);
        expect(USERS_PAGE_SIZE).toBe(10);
        expect(USERS_FETCH_LIMIT).toBe(200);
    });
});
