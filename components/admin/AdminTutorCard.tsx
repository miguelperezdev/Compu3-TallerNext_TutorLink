import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SubjectChips } from "@/components/tutors/SubjectChips";
import type { TutorProfile } from "@/interfaces/tutor.interface";
import { formatCOP } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { VerifyTutorButton } from "./VerifyTutorButton";

export function AdminTutorCard({ tutor }: { tutor: TutorProfile }) {
    return (
        <Card className="flex flex-col gap-3">
            <div className="flex items-start gap-3">
                <Avatar name={tutor.user.fullName} />
                <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{tutor.user.fullName}</p>
                    <p className="truncate text-sm text-ink-soft">{tutor.university}</p>
                </div>
                <Badge tone={tutor.isVerified ? "success" : "warning"}>
                    {tutor.isVerified ? "Verificado" : "Pendiente"}
                </Badge>
            </div>

            <SubjectChips subjects={tutor.subjects} max={4} />
            <p className="text-sm font-semibold">{formatCOP(tutor.hourlyRate)} / h</p>

            <div className="mt-auto flex flex-wrap items-center gap-3">
                <Link
                    href={ROUTES.tutor(tutor.id)}
                    className="text-sm font-semibold text-brand-700 hover:underline"
                >
                    Ver perfil público
                </Link>
                {!tutor.isVerified && <VerifyTutorButton tutorId={tutor.id} />}
            </div>
        </Card>
    );
}
