import { ReviewItem } from "@/components/reviews/ReviewItem";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Review } from "@/interfaces/review.interface";

export function RecentReviews({ reviews }: { reviews: Review[] }) {
    if (reviews.length === 0) {
        return <EmptyState title="Aún no tienes reseñas" description="Cuando completes una tutoría, el estudiante podrá calificarte." />;
    }

    return (
        <ul className="space-y-3">
            {reviews.map((review) => (
                <li key={review.id}>
                    <ReviewItem review={review} />
                </li>
            ))}
        </ul>
    );
}
