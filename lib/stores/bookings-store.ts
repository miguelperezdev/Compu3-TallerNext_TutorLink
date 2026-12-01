import { createStore } from "zustand/vanilla";
import { BookingStatus, type Booking } from "@/interfaces/booking.interface";

/** Estado de las reservas, el dato principal que consume la app. */
export type BookingsState = {
    items: Booking[];
    /** Lista del servidor con la que se hidrató el store (para saber si `items` está al día). */
    source: Booking[] | null;
};

export type BookingsActions = {
    /** Reemplaza el contenido con lo último que entregó el servidor. */
    hydrate: (bookings: Booking[]) => void;
    /** Refleja de inmediato una transición que el backend ya aceptó. */
    applyStatus: (id: string, status: BookingStatus) => void;
};

export type BookingsStore = BookingsState & BookingsActions;

export function createBookingsStore() {
    return createStore<BookingsStore>()((set) => ({
        items: [],
        source: null,
        hydrate: (bookings) => set({ items: bookings, source: bookings }),
        applyStatus: (id, status) =>
            set((state) => ({
                items: state.items.map((booking) => (booking.id === id ? { ...booking, status } : booking))
            }))
    }));
}

/** Cuántas reservas hay por estado (para los filtros). */
export function countByStatus(bookings: Booking[]) {
    const counts: Record<BookingStatus, number> = {
        [BookingStatus.PENDING]: 0,
        [BookingStatus.CONFIRMED]: 0,
        [BookingStatus.COMPLETED]: 0,
        [BookingStatus.CANCELLED]: 0
    };
    for (const booking of bookings) counts[booking.status] += 1;
    return counts;
}
