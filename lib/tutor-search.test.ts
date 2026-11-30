import { describe, expect, it } from "vitest";
import { makeSubject, makeTutorProfile } from "@/test/fixtures";
import {
    filterTutorsByText,
    parseTutorSearchParams,
    sortTutors,
    toApiFilters,
    toQuery
} from "./tutor-search";

describe("parseTutorSearchParams", () => {
    it("usa valores por defecto y normaliza los válidos", () => {
        expect(parseTutorSearchParams({})).toEqual({
            q: "",
            subjectId: "",
            university: "",
            maxRate: undefined,
            verified: false,
            sort: "price-asc",
            page: 1
        });

        expect(
            parseTutorSearchParams({
                q: " cálculo ",
                subjectId: "s1",
                university: "Icesi",
                maxRate: "20000",
                verified: "true",
                sort: "name",
                page: "2"
            })
        ).toEqual({
            q: "cálculo",
            subjectId: "s1",
            university: "Icesi",
            maxRate: 20000,
            verified: true,
            sort: "name",
            page: 2
        });
    });

    it("descarta sort inválido y maxRate no positivo", () => {
        const parsed = parseTutorSearchParams({ sort: "otro", maxRate: "0" });
        expect(parsed.sort).toBe("price-asc");
        expect(parsed.maxRate).toBeUndefined();
    });
});

describe("toApiFilters", () => {
    it("omite vacíos y traduce verified=false a undefined", () => {
        expect(toApiFilters(parseTutorSearchParams({}))).toEqual({
            subjectId: undefined,
            university: undefined,
            maxRate: undefined,
            verified: undefined,
            limit: 200
        });
    });
});

describe("filterTutorsByText / sortTutors", () => {
    const tutores = [
        makeTutorProfile({
            id: "1",
            hourlyRate: 30000,
            university: "Icesi",
            user: { ...makeTutorProfile().user, fullName: "Zoe Tutor" },
            subjects: [makeSubject({ name: "Programación" })]
        }),
        makeTutorProfile({
            id: "2",
            hourlyRate: 15000,
            university: "Javeriana",
            user: { ...makeTutorProfile().user, fullName: "Álvaro Tutor" },
            subjects: [makeSubject({ name: "Cálculo" })]
        })
    ];

    it("busca sin tildes ni mayúsculas en nombre, universidad y materia", () => {
        expect(filterTutorsByText(tutores, "alvaro")).toHaveLength(1);
        expect(filterTutorsByText(tutores, "icesi")).toHaveLength(1);
        expect(filterTutorsByText(tutores, "calculo")).toHaveLength(1);
        expect(filterTutorsByText(tutores, "")).toHaveLength(2);
        expect(filterTutorsByText(tutores, "no existe")).toHaveLength(0);
    });

    it("ordena por precio y nombre sin mutar el arreglo", () => {
        expect(sortTutors(tutores, "price-asc").map((t) => t.id)).toEqual(["2", "1"]);
        expect(sortTutors(tutores, "price-desc").map((t) => t.id)).toEqual(["1", "2"]);
        expect(sortTutors(tutores, "name").map((t) => t.id)).toEqual(["2", "1"]);
        expect(tutores.map((t) => t.id)).toEqual(["1", "2"]);
    });
});

describe("toQuery", () => {
    it("omite undefined, vacío y false", () => {
        expect(toQuery({ q: "ana", page: 2, vacio: "", flag: false, nope: undefined })).toBe("q=ana&page=2");
        expect(toQuery({})).toBe("");
    });
});
