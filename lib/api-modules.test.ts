import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./api";
import * as authApi from "./auth-api";
import * as bookingApi from "./booking-api";
import * as reviewApi from "./review-api";
import * as subjectApi from "./subject-api";
import * as tutorApi from "./tutor-api";
import * as userApi from "./user-api";
import { BookingStatus } from "@/interfaces/booking.interface";
import { UserRole } from "@/interfaces/user.interface";
import { makeBooking, makeSubject, makeTutorProfile, makeUser } from "@/test/fixtures";

vi.mock("next/cache", () => ({
    cacheLife: vi.fn(),
    cacheTag: vi.fn()
}));

const get = vi.spyOn(api, "get");
const post = vi.spyOn(api, "post");
const put = vi.spyOn(api, "put");
const patch = vi.spyOn(api, "patch");
const remove = vi.spyOn(api, "delete");

beforeEach(() => {
    vi.clearAllMocks();
});

describe("auth-api", () => {
    it("llama a los endpoints de autenticación", async () => {
        const auth = { ...makeUser(), token: "jwt" };
        post.mockResolvedValue({ data: auth } as never);
        get.mockResolvedValue({ data: makeUser() } as never);

        await expect(authApi.login("ana@example.com", "Secreta123")).resolves.toEqual(auth);
        await expect(authApi.register("ana@example.com", "Secreta123", "Ana")).resolves.toEqual(auth);
        await authApi.logout("jwt");
        await authApi.login("ana@example.com", "Secreta123", "123456");
        await authApi.setupTwoFactor("jwt");
        await authApi.enableTwoFactor("jwt", "123456");
        await authApi.disableTwoFactor("jwt", "123456");
        expect(post).toHaveBeenCalledWith("/user/auth", {
            email: "ana@example.com",
            password: "Secreta123",
            twoFactorCode: "123456"
        });
        expect(post).toHaveBeenCalledWith("/user/2fa/enable", { code: "123456" }, expect.anything());
        expect(post).toHaveBeenCalledWith("/user/2fa/disable", { code: "123456" }, expect.anything());
        await expect(authApi.getMe("jwt")).resolves.toEqual(makeUser());

        expect(post).toHaveBeenCalledWith("/user/auth", { email: "ana@example.com", password: "Secreta123" });
        expect(post).toHaveBeenCalledWith("/user/signup", {
            email: "ana@example.com",
            password: "Secreta123",
            fullName: "Ana"
        });
        expect(post).toHaveBeenCalledWith("/user/logout", undefined, expect.any(Object));
        expect(get).toHaveBeenCalledWith("/user/me", expect.any(Object));
    });
});

describe("user-api", () => {
    it("lista, consulta, actualiza roles y desactiva", async () => {
        const user = makeUser();
        get.mockResolvedValueOnce({ data: [user] } as never);
        get.mockResolvedValueOnce({ data: user } as never);
        patch.mockResolvedValue({ data: user } as never);
        remove.mockResolvedValue({ data: { message: "ok" } } as never);

        await expect(userApi.getUsers("jwt", { limit: 10 })).resolves.toEqual([user]);
        await expect(userApi.getUser("jwt", user.id)).resolves.toEqual(user);
        await expect(userApi.updateUserRoles("jwt", user.id, [UserRole.TUTOR])).resolves.toEqual(user);
        await expect(userApi.activateUser("jwt", user.id)).resolves.toEqual(user);
        await expect(userApi.deactivateUser("jwt", user.id)).resolves.toEqual({ message: "ok" });

        expect(get).toHaveBeenCalledWith("/user", expect.objectContaining({ params: { limit: 10 } }));
        expect(get).toHaveBeenCalledWith(`/user/${user.id}`, expect.any(Object));
        expect(patch).toHaveBeenCalledWith(
            `/user/${user.id}/roles`,
            { roles: [UserRole.TUTOR] },
            expect.any(Object)
        );
        expect(patch).toHaveBeenCalledWith(`/user/${user.id}/activate`, undefined, expect.any(Object));
        expect(remove).toHaveBeenCalledWith(`/user/${user.id}`, expect.any(Object));
    });
});

describe("booking-api", () => {
    it("consulta, crea y transiciona reservas", async () => {
        const booking = makeBooking();
        get.mockResolvedValue({ data: [booking] } as never);
        post.mockResolvedValue({ data: booking } as never);
        patch.mockResolvedValue({ data: booking } as never);

        await expect(
            bookingApi.getMyBookings("jwt", { status: BookingStatus.PENDING, limit: 5 })
        ).resolves.toEqual([booking]);
        await expect(
            bookingApi.createBooking("jwt", {
                tutorProfileId: "t1",
                subjectId: "s1",
                startAt: "2026-12-09T15:00:00.000Z",
                endAt: "2026-12-09T16:00:00.000Z"
            })
        ).resolves.toEqual(booking);

        for (const action of ["confirm", "cancel", "complete"] as const) {
            await expect(bookingApi.transitionBooking("jwt", "b1", action)).resolves.toEqual(booking);
            expect(patch).toHaveBeenCalledWith(`/booking/b1/${action}`, undefined, expect.any(Object));
        }

        expect(post).toHaveBeenCalledWith("/booking", expect.any(Object), expect.any(Object));
    });
});

describe("review-api", () => {
    it("consulta reseñas y crea una reseña", async () => {
        const review = {
            id: "r1",
            rating: 5,
            comment: "Excelente",
            student: makeUser(),
            tutorProfile: makeTutorProfile(),
            createdAt: "2026-12-09T15:00:00.000Z"
        };
        get.mockResolvedValue({ data: { average: 5, count: 1, reviews: [review] } } as never);
        post.mockResolvedValue({ data: review } as never);

        await expect(reviewApi.getTutorReviews("jwt", "t1")).resolves.toMatchObject({ count: 1 });
        await expect(
            reviewApi.createReview("jwt", { bookingId: "b1", rating: 5, comment: "Excelente" })
        ).resolves.toEqual(review);

        expect(post).toHaveBeenCalledWith("/review", expect.any(Object), expect.any(Object));
    });
});

describe("subject-api", () => {
    it("consulta, crea, actualiza y elimina materias", async () => {
        const subject = makeSubject();
        get.mockResolvedValueOnce({ data: [subject] } as never);
        get.mockResolvedValueOnce({ data: subject } as never);
        get.mockResolvedValueOnce({ data: [subject] } as never);
        get.mockResolvedValueOnce({ data: subject } as never);
        post.mockResolvedValue({ data: subject } as never);
        patch.mockResolvedValue({ data: subject } as never);
        remove.mockResolvedValue({ data: subject } as never);

        await expect(subjectApi.getSubjects("jwt", { search: "cal" })).resolves.toEqual([subject]);
        await expect(subjectApi.getSubject("jwt", subject.id)).resolves.toEqual(subject);
        await expect(subjectApi.getSubjectsUncached("jwt", { limit: 2 })).resolves.toEqual([subject]);
        await expect(subjectApi.getSubjectUncached("jwt", subject.id)).resolves.toEqual(subject);
        await expect(subjectApi.createSubject("jwt", subject)).resolves.toEqual(subject);
        await expect(subjectApi.updateSubject("jwt", subject.id, { name: "Nuevo" })).resolves.toEqual(subject);
        await expect(subjectApi.deleteSubject("jwt", subject.id)).resolves.toEqual(subject);

        expect(post).toHaveBeenCalledWith("/subject", subject, expect.any(Object));
        expect(patch).toHaveBeenCalledWith(`/subject/${subject.id}`, { name: "Nuevo" }, expect.any(Object));
        expect(remove).toHaveBeenCalledWith(`/subject/${subject.id}`, expect.any(Object));
    });
});

describe("tutor-api", () => {
    it("consulta, guarda y verifica tutores", async () => {
        const tutor = makeTutorProfile();
        get.mockResolvedValueOnce({ data: [tutor] } as never);
        get.mockResolvedValueOnce({ data: tutor } as never);
        get.mockResolvedValueOnce({ data: [tutor] } as never);
        put.mockResolvedValue({ data: tutor } as never);
        patch.mockResolvedValue({ data: tutor } as never);

        await expect(tutorApi.getTutors("jwt", { verified: true })).resolves.toEqual([tutor]);
        await expect(tutorApi.getTutor("jwt", tutor.id)).resolves.toEqual(tutor);
        await expect(tutorApi.getTutorsUncached("jwt", { limit: 3 })).resolves.toEqual([tutor]);
        await expect(
            tutorApi.upsertMyTutorProfile("jwt", {
                bio: "Bio",
                academicHistory: "Historia",
                hourlyRate: 15000,
                university: "Icesi",
                subjectIds: ["s1"]
            })
        ).resolves.toEqual(tutor);
        await expect(tutorApi.verifyTutor("jwt", tutor.id)).resolves.toEqual(tutor);

        expect(put).toHaveBeenCalledWith("/tutor/me", expect.any(Object), expect.any(Object));
        expect(patch).toHaveBeenCalledWith(`/tutor/${tutor.id}/verify`, undefined, expect.any(Object));
    });
});
