import { describe, expect, it, vi } from "vitest";
import { getTutors } from "./tutor-api";
import { getMyTutorProfile } from "./tutor-api";
import { makeTutorProfile } from "@/test/fixtures";

vi.mock("./tutor-api", async (importOriginal) => {
    const actual = await importOriginal<typeof import("./tutor-api")>();
    return { ...actual, getTutors: vi.fn() };
});

describe("getMyTutorProfile", () => {
    it("encuentra el perfil por user.id", async () => {
        vi.mocked(getTutors).mockResolvedValue([
            makeTutorProfile({ id: "otro", user: { ...makeTutorProfile().user, id: "otro-user" } }),
            makeTutorProfile({ id: "mio" })
        ]);

        const profile = await getMyTutorProfile("jwt", makeTutorProfile().user.id);

        expect(profile?.id).toBe("mio");
    });

    it("devuelve null si no tiene perfil", async () => {
        vi.mocked(getTutors).mockResolvedValue([]);
        await expect(getMyTutorProfile("jwt", "sin-perfil")).resolves.toBeNull();
    });
});