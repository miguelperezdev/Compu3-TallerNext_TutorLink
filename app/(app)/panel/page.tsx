import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { IoCalendarOutline, IoCheckmarkCircleOutline, IoStarOutline, IoTimeOutline} from "react-icons/io5";
import { Protected } from "@/components/layout/Protected";
import { NoTutorProfile } from "@/components/panel/NoTutorProfile";
import { RecentReviews } from "@/components/panel/RecentReviews";
import { StatCard } from "@/components/panel/StatCard";
import { UpcomingSessionCard } from "@/components/panel/UpcomingSessionCard";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { Skeleton } from "@/components/ui/Skeleton";
import { BookingStatus } from "@/interfaces/booking.interface";
import { UserRole } from "@/interfaces/user.interface";
import { handleApiError } from "@/lib/api-guard";
import { getMyBookings } from "@/lib/booking-api";
import { BOOKINGS_FETCH_LIMIT, getUpcomingBookings } from "@/lib/booking-utils";
import { getTutorReviews } from "@/lib/review-api";
import { ROUTES } from "@/lib/routes";
import type { Session } from "@/lib/session";
import { getMyTutorProfile } from "@/lib/tutor-api";

export const metadata: Metadata = { title: "Panel de tutor" };

async function PanelContent({ session }: { session: Session }) {
    // Hay datos personales y fechas relativas: render dinámico por request.
    await connection();

    const [profile, bookings] = await Promise.all([
        getMyTutorProfile(session.token, session.user.id),
        getMyBookings(session.token, { limit: BOOKINGS_FETCH_LIMIT })
    ]).catch((error) => handleApiError(error, ROUTES.tutorPanel));

    if (!profile) return <NoTutorProfile />;

    const reviews = await getTutorReviews(session.token, profile.id).catch((error) =>
        handleApiError(error, ROUTES.tutorPanel)
    );

    const mine = bookings.filter((booking) => booking.tutorProfile.id === profile.id);
    const pending = mine.filter((booking) => booking.status === BookingStatus.PENDING).length;
    const confirmed = mine.filter((booking) => booking.status === BookingStatus.CONFIRMED).length;
    const completed = mine.filter((booking) => booking.status === BookingStatus.COMPLETED).length;
    const upcoming = getUpcomingBookings(mine, 1)[0];

    return (
        <>
            <PageHeader
                title={`Hola, ${session.user.fullName.split(" ")[0]}`}
                description="Resumen de tu actividad como tutor."
                action={
                    <Badge tone={profile.isVerified ? "success" : "warning"}>
                        {profile.isVerified ? "Perfil verificado" : "Verificación pendiente"}
                    </Badge>
                }
            />

            <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Pendientes" value={pending} icon={<IoTimeOutline />} />
                <StatCard label="Confirmadas" value={confirmed} icon={<IoCalendarOutline />} />
                <StatCard label="Completadas" value={completed} icon={<IoCheckmarkCircleOutline />} />
                <StatCard
                    label="Promedio"
                    value={reviews.count === 0 ? "—" : reviews.average.toFixed(1)}
                    icon={<IoStarOutline />}
                />
            </div>

            <Section
                title="Próxima sesión"
                action={
                    <Link href={ROUTES.bookings} className="text-sm font-semibold text-brand-700 hover:underline">
                        Ver todas
                    </Link>
                }
            >
                <UpcomingSessionCard booking={upcoming} viewerId={session.user.id} />
            </Section>

            <Section
                title="Últimas reseñas"
                action={
                    <Link href={ROUTES.tutorReviews} className="text-sm font-semibold text-brand-700 hover:underline">
                        Ver todas
                    </Link>
                }
            >
                <RecentReviews reviews={reviews.reviews.slice(0, 3)} />
            </Section>
        </>
    );
}

export default function TutorPanelPage() {
    return (
        <Protected
            from={ROUTES.tutorPanel}
            roles={[UserRole.TUTOR]}
            fallback={<Skeleton className="h-96" />}
        >
            {(session) => <PanelContent session={session} />}
        </Protected>
    );
}
