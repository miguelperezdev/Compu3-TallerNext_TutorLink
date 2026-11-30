import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { TutorProfileForm } from "@/components/panel/TutorProfileForm";
import { Protected } from "@/components/layout/Protected";
import { UserRole } from "@/interfaces/user.interface";
import { getSubjects } from "@/lib/subject-api";
import { getMyTutorProfile } from "@/lib/tutor-api";
import { ROUTES } from "@/lib/routes";
import type { Session } from "@/lib/session";

export const metadata: Metadata = { title: "Mi perfil de tutor" };

async function ProfileContent({ session }: { session: Session }) {
    const [profile, subjects] = await Promise.all([
      getMyTutorProfile(session.token, session.user.id),
      getSubjects(session.token, { limit: 200 })
    ]);

    return (
        <>
          <PageHeader
            title="Mi perfil de tutor"
            description="Este es el perfil que ven los estudiantes en el marketplace."
            action={
                profile ? (
                    <Badge tone={profile.isVerified ? "success" : "warning"}>
                        {profile.isVerified ? "Verificado" : "Pendiente de verificación"}
                    </Badge>
                ) : undefined
            }
          />
            <TutorProfileForm profile={profile} subjects={subjects} />
        </>
    );
}

export default function TutorProfilePage() {
    return (
        <Protected
          from={ROUTES.tutorProfile}
          roles={[UserRole.TUTOR]}
          fallback={<Skeleton className="h-96" />}
        >
          {(session) => <ProfileContent session={session} />}
        </Protected>
    );
}
