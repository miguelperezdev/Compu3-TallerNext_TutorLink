import type { Metadata } from "next";
import { connection } from "next/server";
import { IoChatbubblesOutline } from "react-icons/io5";
import { Protected } from "@/components/layout/Protected";
import { NoTutorProfile } from "@/components/panel/NoTutorProfile";
import { ReviewItem } from "@/components/reviews/ReviewItem";
import { ReviewSummary } from "@/components/reviews/ReviewSummary";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Paginator } from "@/components/ui/Paginator";
import { Skeleton } from "@/components/ui/Skeleton";
import { UserRole } from "@/interfaces/user.interface";
import { handleApiError } from "@/lib/api-guard";
import { REVIEWS_PAGE_SIZE, paginate, readPositiveInt } from "@/lib/pagination";
import { getTutorReviews } from "@/lib/review-api";
import { ROUTES } from "@/lib/routes";
import type { Session } from "@/lib/session";
import { getMyTutorProfile } from "@/lib/tutor-api";

export const metadata: Metadata = { title: "Reseñas recibidas" };

async function ReviewsContent({ session, searchParams }: { session: Session } & Pick<PageProps<"/panel/resenas">, "searchParams">) {
    // formatRelative usa la hora actual: render dinámico.
    await connection();
    const page = readPositiveInt((await searchParams).page, 1);

    const profile = await getMyTutorProfile(session.token, session.user.id).catch((error) =>
      handleApiError(error, ROUTES.tutorReviews)
    );

    if (!profile) return <NoTutorProfile />;

    const data = await getTutorReviews(session.token, profile.id).catch((error) =>
      handleApiError(error, ROUTES.tutorReviews)
    );
    const { items, current, totalPages } = paginate(data.reviews, page, REVIEWS_PAGE_SIZE);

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
                {items.map((review) => (
                  <li key={review.id}>
                    <ReviewItem review={review} />
                  </li>
                ))}
              </ul>
              <Paginator basePath={ROUTES.tutorReviews} page={current} totalPages={totalPages} />
            </div>
          )}
        </>
    );
}

export default function TutorReviewsPage({ searchParams }: PageProps<"/panel/resenas">) {
  return (
    <Protected
        from={ROUTES.tutorReviews}
        roles={[UserRole.TUTOR]}
        fallback={<Skeleton className="h-96" />}
    >
        {(session) => <ReviewsContent session={session} searchParams={searchParams} />}
    </Protected>
  );
}
