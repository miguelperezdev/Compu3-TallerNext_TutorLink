import type { Metadata } from "next";
import { connection } from "next/server";
import { IoChatbubblesOutline } from "react-icons/io5";
import { Protected } from "@/components/layout/Protected";
import { NoTutorProfile } from "@/components/panel/NoTutorProfile";
import { ReviewItem } from "@/components/reviews/ReviewItem";
import { ReviewSummary } from "@/components/reviews/ReviewSummary";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { UserRole } from "@/interfaces/user.interface";
import { handleApiError } from "@/lib/api-guard";
import { getTutorReviews } from "@/lib/review-api";
import { ROUTES } from "@/lib/routes";
import type { Session } from "@/lib/session";
import { getMyTutorProfile } from "@/lib/tutor-api";

export const metadata: Metadata = { title: "Reseñas recibidas" };

async function ReviewsContent({ session }: { session: Session }) {
    // formatRelative usa la hora actual: render dinámico.
    await connection();

    const profile = await getMyTutorProfile(session.token, session.user.id).catch((error) =>
      handleApiError(error, ROUTES.tutorReviews)
    );

    if (!profile) return <NoTutorProfile />;

    const data = await getTutorReviews(session.token, profile.id).catch((error) =>
      handleApiError(error, ROUTES.tutorReviews)
    );

    return (
        <>
          <PageHeader
            title="Reseñas recibidas"
            description="Lo que opinan los estudiantes de tus tutorías."
          />

          {data.count === 0 ? (
            <EmptyState
                icon={<IoChatbubblesOutline />}
                title="Aún no tienes reseñas"
                description="Las reseñas aparecen cuando un estudiante califica una tutoría completada."
            />
          ) : (
            <div className="space-y-4">
              <ReviewSummary average={data.average} count={data.count} reviews={data.reviews} />
              <ul className="space-y-3">
                {data.reviews.map((review) => (
                  <li key={review.id}>
                    <ReviewItem review={review} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
    );
}

export default function TutorReviewsPage() {
  return (
    <Protected
        from={ROUTES.tutorReviews}
        roles={[UserRole.TUTOR]}
        fallback={<Skeleton className="h-96" />}
    >
        {(session) => <ReviewsContent session={session} />}
    </Protected>
  );
}
