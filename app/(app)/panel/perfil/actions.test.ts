import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { updateTag } from "next/cache";
import { ApiError } from "@/lib/api";
import { requireRole } from "@/lib/session";
import { upsertMyTutorProfile } from "@/lib/tutor-api";
import { UserRole } from "@/interfaces/user.interface";
import { makeTutorProfile, makeUser } from "@/test/fixtures";
import { saveTutorProfileAction } from "./actions";

vi.mock("next/navigation", () => ({
    redirect: vi.fn((url: string) => {
        throw new Error(`REDIRECT:${url}`);
    })
}));
vi.mock("next/cache", () => ({ updateTag: vi.fn() }));
vi.mock("@/lib/session", () => ({ requireRole: vi.fn() }));
vi.mock("@/lib/tutor-api", () => ({ upsertMyTutorProfile: vi.fn() }));

function formData(overrides: Record<string, string | string[]> = {}) {
    const data = new FormData();
    data.set("bio", "Tutor con experiencia en cálculo");
    data.set("academicHistory", "Monitor de Cálculo I durante dos semestres");
    data.set("hourlyRate", "15000");
    data.set("university", "Icesi");
    data.append("subjectIds", "subject-1");
    for (const [key, value] of Object.entries(overrides)) {
        if (Array.isArray(value)) {
            data.delete(key);
            value.forEach((v) => data.append(key, v));
        } else data.set(key, value);
    }
    return data;
}

const session = { token: "jwt", user: makeUser({ roles: [UserRole.TUTOR] }) };

beforeEach(() => {
    vi.mocked(requireRole).mockResolvedValue(session);
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("saveTutorProfileAction", () => {
    it("guarda el perfil e invalida la caché", async () => {
        vi.mocked(upsertMyTutorProfile).mockResolvedValue(makeTutorProfile());

        const state = await saveTutorProfileAction({}, formData());

        expect(upsertMyTutorProfile).toHaveBeenCalledWith("jwt", {
            bio: "Tutor con experiencia en cálculo",
            academicHistory: "Monitor de Cálculo I durante dos semestres",
            hourlyRate: 15000,
            university: "Icesi",
            subjectIds: ["subject-1"]
        });
        expect(updateTag).toHaveBeenCalledWith("tutors");
        expect(updateTag).toHaveBeenCalledWith("tutor-tutor-profile-1");
        expect(state.done).toBe(true);
    });

    it("valida todos los campos antes de llamar a la API", async () => {
        const state = await saveTutorProfileAction(
            {},
            formData({ bio: "corta", academicHistory: "corta", university: "", hourlyRate: "0", subjectIds: [] })
        );

        expect(state.errors).toMatchObject({
            bio: expect.any(String),
            academicHistory: expect.any(String),
            university: expect.any(String),
            hourlyRate: expect.any(String),
            subjectIds: expect.any(String)
        });
        expect(upsertMyTutorProfile).not.toHaveBeenCalled();
    });

    it("401 redirige a sesión vencida", async () => {
        vi.mocked(upsertMyTutorProfile).mockRejectedValue(new ApiError(401, "expired"));
        await expect(saveTutorProfileAction({}, formData())).rejects.toThrow(
            "REDIRECT:/session-expired?from=%2Fpanel%2Fperfil"
        );
    });

    it("403, 404 y 400 devuelven mensajes específicos", async () => {
        vi.mocked(upsertMyTutorProfile).mockRejectedValueOnce(new ApiError(403, "forbidden"));
        await expect(saveTutorProfileAction({}, formData())).resolves.toMatchObject({
            error: expect.stringMatching(/rol de tutor/i)
        });

        vi.mocked(upsertMyTutorProfile).mockRejectedValueOnce(new ApiError(404, "missing"));
        await expect(saveTutorProfileAction({}, formData())).resolves.toMatchObject({
            error: expect.stringMatching(/materias/i)
        });

        vi.mocked(upsertMyTutorProfile).mockRejectedValueOnce(new ApiError(400, "bad"));
        await expect(saveTutorProfileAction({}, formData())).resolves.toMatchObject({
            error: expect.stringContaining("bad")
        });
    });

    it("error de red devuelve mensaje genérico", async () => {
        vi.mocked(upsertMyTutorProfile).mockRejectedValue(new Error("ECONNREFUSED"));
        await expect(saveTutorProfileAction({}, formData())).resolves.toMatchObject({
            error: expect.stringMatching(/no pudimos conectar/i)
        });
    });
});
