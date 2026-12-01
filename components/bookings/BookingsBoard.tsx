"use client";
import { useEffect } from "react";
import { IoCalendarOutline } from "react-icons/io5";
import { useBookingsStore, useHasRole } from "@/components/providers/AppStoreProvider";
import { LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Paginator } from "@/components/ui/Paginator";
import type { Booking, BookingStatus } from "@/interfaces/booking.interface";
import { UserRole } from "@/interfaces/user.interface";
import { BOOKINGS_PAGE_SIZE, filterBookingsByStatus, getAvailableActions } from "@/lib/booking-utils";
import { paginate } from "@/lib/pagination";
import { ROUTES } from "@/lib/routes";
import { countByStatus } from "@/lib/stores/bookings-store";
import { BookingActions } from "./BookingActions";
import { BookingStatusFilter } from "./BookingStatusFilter";
import { BookingSummaryCard } from "./BookingSummaryCard";

type Props = { bookings: Booking[]; viewerId: string; status?: BookingStatus; page: number };

/**
 * Listado de reservas manejado desde el store: el servidor lo hidrata y de ahí salen
 * los contadores, el filtro y la página visible.
 */
export function BookingsBoard({ bookings, viewerId, status, page }: Props) {
    const hydrate = useBookingsStore((state) => state.hydrate);
    // En el primer render (y justo cuando llegan datos nuevos) el store aún no está al día: se usan las props.
    const stored = useBookingsStore((state) => (state.source === bookings ? state.items : null));
    const all = stored ?? bookings;
    const isStudent = useHasRole([UserRole.STUDENT]);

    useEffect(() => hydrate(bookings), [bookings, hydrate]);

    const { items, current, totalPages } = paginate(filterBookingsByStatus(all, status), page, BOOKINGS_PAGE_SIZE);

    return (
        <>
            <BookingStatusFilter current={status} counts={countByStatus(all)} total={all.length} />

            {items.length === 0 ? (
                <EmptyState
                    icon={<IoCalendarOutline />}
                    title={status ? "No hay reservas con este estado" : "Aún no tienes tutorías"}
                    description={
                        status
                            ? "Prueba con otro filtro para ver el resto de tus reservas."
                            : "Cuando reserves o recibas una tutoría, aparecerá aquí."
                    }
                    action={
                        isStudent && !status ? <LinkButton href={ROUTES.tutors}>Buscar tutores</LinkButton> : undefined
                    }
                />
            ) : (
                <>
                    <ul className="grid gap-4 md:grid-cols-2">
                        {items.map((booking) => (
                            <li key={booking.id}>
                                <BookingSummaryCard
                                    booking={booking}
                                    viewerId={viewerId}
                                    actions={
                                        <BookingActions
                                            bookingId={booking.id}
                                            actions={getAvailableActions(booking, viewerId)}
                                            reviewed={Boolean(booking.review)}
                                        />
                                    }
                                />
                            </li>
                        ))}
                    </ul>
                    <div className="mt-6">
                        <Paginator
                            basePath={ROUTES.bookings}
                            page={current}
                            totalPages={totalPages}
                            params={status ? { status } : {}}
                        />
                    </div>
                </>
            )}
        </>
    );
}
