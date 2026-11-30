import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./api";
import { getMyTutorProfile } from "./tutor-api";
import { makeTutorProfile } from "@/test/fixtures";

vi.mock("next/cache", () => ({
    cacheLife: vi.fn(),
    cacheTag: vi.fn()
}));

vi.mock("./api", async (importOriginal) => {
    const actual = await importOriginal<typeof import("./api")>();
    return {
        ...actual,
        api: { ...actual.api, get: vi.fn() }
    };
});

describe("getMyTutorProfile", () => {
    beforeEach(() => vi.clearAllMocks());

    it("encuentra el perfil por user.id", async () => {
        const profile = makeTutorProfile({ id: "mio" });
        const otro = makeTutorProfile({
            id: "otro",
            user: { ...makeTutorProfile().user, id: "otro-user" }
        });
        vi.mocked(api.get).mockResolvedValue({ data: [otro, profile] } as never);

        await expect(getMyTutorProfile("jwt", profile.user.id)).resolves.toMatchObject({
            id: "mio"
        });
    });

    it("devuelve null si no tiene perfil", async () => {
        vi.mocked(api.get).mockResolvedValue({ data: [] } as never);

        await expect(getMyTutorProfile("jwt", "sin-perfil")).resolves.toBeNull();
    });
});
