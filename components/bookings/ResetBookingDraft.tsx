"use client";

import { useEffect } from "react";
import { useBookingDraftStore } from "@/lib/stores/booking-draft";

export function ResetBookingDraft() {
    useEffect(() => {
        useBookingDraftStore.getState().reset();
    }, []);

    return null;
}
