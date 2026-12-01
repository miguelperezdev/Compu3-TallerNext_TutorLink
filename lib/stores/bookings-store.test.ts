import { describe, expect, it } from "vitest";
import { BookingStatus } from "@/interfaces/booking.interface";
import { makeBooking } from "@/test/fixtures";
import { countByStatus, createBookingsStore } from "./bookings-store";

describe("bookings-store", () => {
    const bookings = [makeBooking({ id: "a" }), makeBooking({ id: "b", status: BookingStatus.CONFIRMED })];

    it("se hidrata con las reservas del servidor", () => {
        const store = createBookingsStore();
        store.getState().hydrate(bookings);
        expect(store.getState().items).toEqual(bookings);
        expect(store.getState().source).toBe(bookings);
    });

    it("aplica una transición solo a la reserva indicada, sin mutar la lista original", () => {
        const store = createBookingsStore();
        store.getState().hydrate(bookings);
        store.getState().applyStatus("a", BookingStatus.CANCELLED);

        expect(store.getState().items.map((b) => b.status)).toEqual([BookingStatus.CANCELLED, BookingStatus.CONFIRMED]);
        expect(bookings[0].status).toBe(BookingStatus.PENDING);
    });

    it("cuenta por estado", () => {
        expect(countByStatus(bookings)).toEqual({ PENDING: 1, CONFIRMED: 1, COMPLETED: 0, CANCELLED: 0 });
    });
});
