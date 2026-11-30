import { IoCalendarOutline } from "react-icons/io5";
import { EmptyState } from "@/components/ui/EmptyState";
import { BookingSummaryCard } from "@/components/bookings/BookingSummaryCard";
import type { Booking } from "@/interfaces/booking.interface";

export function UpcomingSessionCard({booking, viewerId}: {
    booking: Booking | undefined;
    viewerId: string;
}) {
    if (!booking) {
        return (
            <EmptyState
                icon={<IoCalendarOutline />}
                title="No tienes sesiones próximas"
                description="Cuando un estudiante reserve contigo, aparecerá aquí."
            />
        );
    }

    return <BookingSummaryCard booking={booking} viewerId={viewerId} />;
}
