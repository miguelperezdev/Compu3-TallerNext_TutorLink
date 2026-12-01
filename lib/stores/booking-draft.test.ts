import { beforeEach, describe, expect, it } from "vitest";
import { initialBookingValues, useBookingDraftStore } from "./booking-draft";

beforeEach(() => {
    useBookingDraftStore.getState().reset();
});

describe("booking draft store", () => {
    it("inicia el borrador de un tutor y limpia el estado anterior", () => {
        const store = useBookingDraftStore.getState();
        store.setErrors({ date: "error" });
        store.setRange({ startAt: "a", endAt: "b" });
        store.setStep("summary");

        store.start("t1", initialBookingValues(["s1"]));

        expect(useBookingDraftStore.getState()).toMatchObject({
            tutorId: "t1",
            step: "schedule",
            values: { subjectId: "s1", date: "", startTime: "", endTime: "" },
            errors: {},
            range: null
        });
    });

    it("actualiza un campo y limpia su error", () => {
        const store = useBookingDraftStore.getState();
        store.start("t1", initialBookingValues(["s1", "s2"]));
        store.setErrors({ subjectId: "Elige una materia" });

        store.updateField("subjectId", "s2");

        expect(useBookingDraftStore.getState().values.subjectId).toBe("s2");
        expect(useBookingDraftStore.getState().errors.subjectId).toBeUndefined();
    });

    it("limpia la hora de fin cuando el nuevo inicio la deja inválida", () => {
        const store = useBookingDraftStore.getState();
        store.start("t1", initialBookingValues(["s1"]));
        store.updateField("startTime", "08:00");
        store.updateField("endTime", "10:00");

        store.updateField("startTime", "11:00");

        expect(useBookingDraftStore.getState().values.startTime).toBe("11:00");
        expect(useBookingDraftStore.getState().values.endTime).toBe("");
    });

    it("permite cambiar paso, rango, errores y resetear", () => {
        const store = useBookingDraftStore.getState();
        store.start("t1", initialBookingValues(["s1"]));
        store.setErrors({ date: "mala" });
        store.setRange({ startAt: "a", endAt: "b" });
        store.setStep("summary");

        expect(useBookingDraftStore.getState()).toMatchObject({
            errors: { date: "mala" },
            range: { startAt: "a", endAt: "b" },
            step: "summary"
        });

        store.reset();

        expect(useBookingDraftStore.getState()).toMatchObject({
            tutorId: null,
            step: "schedule",
            values: { subjectId: "" },
            errors: {},
            range: null
        });
    });
});
