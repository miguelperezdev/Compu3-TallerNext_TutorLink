import type { Metadata } from "next";
import { connection } from "next/server";
import { BookingsBoard } from "@/components/bookings/BookingsBoard";
import { Protected } from "@/components/layout/Protected";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { UserRole } from "@/interfaces/user.interface";
import { handleApiError } from "@/lib/api-guard";
import { getMyBookings } from "@/lib/booking-api";
import { BOOKINGS_FETCH_LIMIT, parseBookingStatus } from "@/lib/booking-utils";
import { readParam, readPositiveInt } from "@/lib/pagination";
import { hasRole } from "@/lib/roles";
import { ROUTES } from "@/lib/routes";
import type { Session } from "@/lib/session";

export const metadata: Metadata = { title: "Mis tutorías" };

async function MyBookings({ session, searchParams }: { session: Session } & Pick<PageProps<"/mis-tutorias">, "searchParams">) {
  // Reservas = datos personales sin caché: render dinámico por request.
  await connection();
  const params = await searchParams;
  const status = parseBookingStatus(readParam(params.status));
  const page = readPositiveInt(params.page, 1);

  // Se piden las reservas del usuario y se filtra/pagina en memoria (mismo enfoque que el marketplace):
  // el filtro `status` del backend no funciona para reservas como estudiante y no devuelve el total.
  let fetched;
  try {
    fetched = await getMyBookings(session.token, { limit: BOOKINGS_FETCH_LIMIT });
  } catch (error) {
    handleApiError(error, ROUTES.bookings);
  }
  const isStudent = hasRole(session.user.roles, [UserRole.STUDENT]);

  return (
    <>
      <PageHeader
        title="Mis tutorías"
        description={
          isStudent ? "Tus reservas como estudiante y, si eres tutor, las que recibes." : "Las reservas que recibes como tutor."
        }
      />
      <BookingsBoard bookings={fetched} viewerId={session.user.id} status={status} page={page} />
    </>
  );
}

export default function MyBookingsPage({ searchParams }: PageProps<"/mis-tutorias">) {
  return (
    <Protected
      from={ROUTES.bookings}
      roles={[UserRole.STUDENT, UserRole.TUTOR]}
      fallback={<Skeleton className="h-96" />}
    >
      {(session) => <MyBookings session={session} searchParams={searchParams} />}
    </Protected>
  );
}
