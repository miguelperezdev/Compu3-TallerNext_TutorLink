import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getTutorReviews } from "@/lib/review-api";
import { getToken } from "@/lib/session";
import { TutorRating } from "./TutorRating";

vi.mock("@/lib/session", () => ({ getToken: vi.fn() }));
vi.mock("@/lib/review-api", () => ({ getTutorReviews: vi.fn() }));

beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getToken).mockResolvedValue("jwt");
});

describe("TutorRating", () => {
    it("muestra el promedio cuando hay token y datos", async () => {
        vi.mocked(getTutorReviews).mockResolvedValue({ average: 4.8, count: 12, reviews: [] });
        render(await TutorRating({ tutorId: "t1" }));
        expect(screen.getByText("4.8")).toBeInTheDocument();
    });

    it("no renderiza sin token", async () => {
        vi.mocked(getToken).mockResolvedValue(undefined);
        await expect(TutorRating({ tutorId: "t1" })).resolves.toBeNull();
        expect(getTutorReviews).not.toHaveBeenCalled();
    });

    it("no rompe la tarjeta si falla la API", async () => {
        vi.mocked(getTutorReviews).mockRejectedValue(new Error("network"));
        await expect(TutorRating({ tutorId: "t1" })).resolves.toBeNull();
    });
});
