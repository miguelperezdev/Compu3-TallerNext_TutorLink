import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath, updateTag } from "next/cache";
import { ApiError } from "@/lib/api";
import { requireRole } from "@/lib/session";
import { verifyTutor } from "@/lib/tutor-api";
import { UserRole } from "@/interfaces/user.interface";
import { makeTutorProfile, makeUser } from "@/test/fixtures";
import { verifyTutorAction } from "./actions";

vi.mock("next/navigation", () => ({
    redirect: vi.fn((url: string) => {
        throw new Error(`REDIRECT:${url}`);
    })
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), updateTag: vi.fn() }));
vi.mock("@/lib/session", () => ({ requireRole: vi.fn() }));
vi.mock("@/lib/tutor-api", () => ({ verifyTutor: vi.fn() }));

function formData(id: string) {
    const data = new FormData();
    data.set("id", id);
    return data;
}

beforeEach(() => {
    vi.mocked(requireRole).mockResolvedValue({ token: "jwt", user: makeUser({ roles: [UserRole.ADMIN] }) });
});

afterEach(() => {
    vi.clearAllMocks();
});

describe("verifyTutorAction", () => {
    it("verifica el tutor e invalida caché", async () => {
        const tutor = makeTutorProfile();
        vi.mocked(verifyTutor).mockResolvedValue(tutor);

        const state = await verifyTutorAction({}, formData(tutor.id));

        expect(verifyTutor).toHaveBeenCalledWith("jwt", tutor.id);
        expect(updateTag).toHaveBeenCalledWith("tutors");
        expect(updateTag).toHaveBeenCalledWith(`tutor-${tutor.id}`);
        expect(revalidatePath).toHaveBeenCalledWith("/admin/tutores");
        expect(state).toEqual({ done: true });
    });

    it("rechaza id vacío", async () => {
        await expect(verifyTutorAction({}, formData(""))).resolves.toEqual({ error: "Tutor inválido." });
        expect(verifyTutor).not.toHaveBeenCalled();
    });

    it("maneja 403, 404 y red", async () => {
        vi.mocked(verifyTutor).mockRejectedValueOnce(new ApiError(403, "forbidden"));
        await expect(verifyTutorAction({}, formData("t1"))).resolves.toMatchObject({
            error: expect.stringMatching(/permiso/i)
        });

        vi.mocked(verifyTutor).mockRejectedValueOnce(new ApiError(404, "missing"));
        await expect(verifyTutorAction({}, formData("t1"))).resolves.toMatchObject({
            error: expect.stringMatching(/ya no existe/i)
        });

        vi.mocked(verifyTutor).mockRejectedValueOnce(new Error("network"));
        await expect(verifyTutorAction({}, formData("t1"))).resolves.toMatchObject({
            error: expect.stringMatching(/no pudimos conectar/i)
        });
    });

    it("401 redirige a sesión vencida", async () => {
        vi.mocked(verifyTutor).mockRejectedValue(new ApiError(401, "expired"));
        await expect(verifyTutorAction({}, formData("t1"))).rejects.toThrow(
            "REDIRECT:/session-expired?from=%2Fadmin%2Ftutores"
        );
    });
});
