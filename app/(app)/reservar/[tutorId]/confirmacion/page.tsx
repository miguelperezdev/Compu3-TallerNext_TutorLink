import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BookingSuccess } from "@/components/bookings/BookingSuccess";
import { ResetBookingDraft } from "@/components/bookings/ResetBookingDraft";
import { Protected } from "@/components/layout/Protected";
import { Skeleton } from "@/components/ui/Skeleton";
import { UserRole } from "@/interfaces/user.interface";
import { handleApiError } from "@/lib/api-guard";
import { getMyBookings } from "@/lib/booking-api";
import { BOOKINGS_FETCH_LIMIT } from "@/lib/booking-utils";
import { readParam } from "@/lib/pagination";
import { ROUTES } from "@/lib/routes";
import type { Session } from "@/lib/session";

export const metadata: Metadata = { title: "Reserva enviada" };

async function ConfirmationContent({
    session,
    params,
    searchParams
}: { session: Session } & PageProps<"/reservar/[tutorId]/confirmacion">) {
    await connection();
    const { tutorId } = await params;
    const bookingId = readParam((await searchParams).booking);

    if (!bookingId) notFound();

    let bookings;
    try {
        bookings = await getMyBookings(session.token, { limit: BOOKINGS_FETCH_LIMIT });
    } catch (error) {
        handleApiError(error, ROUTES.book(tutorId));
    }

    const booking = bookings.find(
        (item) => item.id === bookingId && item.student.id === session.user.id && item.tutorProfile.id === tutorId
    );
    if (!booking) notFound();

    return (
        <>
            <ResetBookingDraft />
            <BookingSuccess booking={booking} />
        </>
    );
}

export default function BookingConfirmationPage({ params, searchParams }: PageProps<"/reservar/[tutorId]/confirmacion">) {
    return (
        <Protected from={ROUTES.bookings} roles={[UserRole.STUDENT]} fallback={<Skeleton className="h-96" />}>
            {(session) => <ConfirmationContent session={session} params={params} searchParams={searchParams} />}
        </Protected>
    );
}
