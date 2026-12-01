import { IoCheckmarkCircle } from "react-icons/io5";
import { LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import type { Booking } from "@/interfaces/booking.interface";
import { formatDateTime, formatTimeRange } from "@/lib/format";
import { ROUTES } from "@/lib/routes";

export function BookingSuccess({ booking }: { booking: Booking }) {
    return (
        <>
            <PageHeader title="¡Reserva enviada!" description="Te avisaremos cuando el tutor la confirme." />
            <Card className="space-y-4">
                <div className="flex items-center gap-3 text-success-700">
                    <IoCheckmarkCircle className="size-8 shrink-0" aria-hidden />
                    <p className="font-bold">Tu reserva quedó pendiente de confirmación.</p>
                </div>
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                    <SummaryRow label="Tutor" value={booking.tutorProfile.user.fullName} />
                    <SummaryRow label="Materia" value={booking.subject.name} />
                    <SummaryRow label="Fecha y hora" value={formatDateTime(booking.startAt)} />
                    <SummaryRow label="Horario" value={formatTimeRange(booking.startAt, booking.endAt)} />
                </dl>
                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                    <LinkButton href={ROUTES.bookings} size="lg">
                        Ver mis tutorías
                    </LinkButton>
                    <LinkButton href={ROUTES.studentHome} variant="secondary" size="lg">
                        Ir al inicio
                    </LinkButton>
                </div>
            </Card>
        </>
    );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">{label}</dt>
            <dd className="mt-0.5 font-medium text-ink">{value}</dd>
        </div>
    );
}
