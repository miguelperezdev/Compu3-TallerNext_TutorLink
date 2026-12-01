import { create } from "zustand";
import type { ScheduleErrors, ScheduleInput } from "@/lib/booking-utils";

export type BookingStep = "schedule" | "summary";
export type BookingRange = { startAt: string; endAt: string };

export type BookingDraft = {
    tutorId: string | null;
    step: BookingStep;
    values: ScheduleInput;
    errors: ScheduleErrors;
    range: BookingRange | null;
};

type BookingDraftActions = {
    start: (tutorId: string, values: ScheduleInput) => void;
    updateField: (field: keyof ScheduleInput, value: string) => void;
    setErrors: (errors: ScheduleErrors) => void;
    setStep: (step: BookingStep) => void;
    setRange: (range: BookingRange | null) => void;
    reset: () => void;
};

export function initialBookingValues(subjectIds: string[]): ScheduleInput {
    return {
        subjectId: subjectIds.length === 1 ? subjectIds[0] : "",
        date: "",
        startTime: "",
        endTime: ""
    };
}

function initialState(): BookingDraft {
    return {
        tutorId: null,
        step: "schedule",
        values: initialBookingValues([]),
        errors: {},
        range: null
    };
}

export const useBookingDraftStore = create<BookingDraft & BookingDraftActions>()((set) => ({
    ...initialState(),

    start: (tutorId, values) =>
        set({
            tutorId,
            step: "schedule",
            values,
            errors: {},
            range: null
        }),

    updateField: (field, value) =>
        set((state) => {
            const values = { ...state.values, [field]: value };
            if (field === "startTime" && values.endTime && values.endTime <= value) {
                values.endTime = "";
            }
            return {
                values,
                errors: { ...state.errors, [field]: undefined }
            };
        }),

    setErrors: (errors) => set({ errors }),
    setStep: (step) => set({ step }),
    setRange: (range) => set({ range }),
    reset: () => set(initialState())
}));
