"use server";
import { redirect } from "next/navigation";
import { isApiError } from "@/lib/api";
import { disableTwoFactor, enableTwoFactor, setupTwoFactor } from "@/lib/auth-api";
import { ROUTES } from "@/lib/routes";
import { requireSession } from "@/lib/session";

export type TwoFactorState = {
    enabled: boolean;
    /** Presente mientras se está configurando. */
    setup?: { secret: string; qrCode: string };
    error?: string;
    done?: string;
};

const CODE_PATTERN = /^\d{6}$/;

/** Una sola acción para el asistente de 2FA: `intent` = setup | enable | disable | cancel. */
export async function twoFactorAction(prev: TwoFactorState, formData: FormData): Promise<TwoFactorState> {
    const session = await requireSession(ROUTES.profile);
    const intent = String(formData.get("intent") ?? "");
    const code = String(formData.get("code") ?? "").replace(/\s/g, "");
    const base: TwoFactorState = { enabled: prev.enabled, setup: prev.setup };

    if (intent === "cancel") return { enabled: prev.enabled };
    if (intent !== "setup" && intent !== "enable" && intent !== "disable") {
        return { ...base, error: "La acción solicitada no es válida." };
    }
    if (intent !== "setup" && !CODE_PATTERN.test(code)) {
        return { ...base, error: "El código debe tener 6 dígitos." };
    }

    try {
        if (intent === "setup") {
            const { secret, qrCode } = await setupTwoFactor(session.token);
            return { enabled: false, setup: { secret, qrCode } };
        }
        if (intent === "enable") {
            await enableTwoFactor(session.token, code);
            return { enabled: true, done: "Verificación en dos pasos activada." };
        }
        await disableTwoFactor(session.token, code);
        return { enabled: false, done: "Verificación en dos pasos desactivada." };
    } catch (error) {
        if (isApiError(error)) {
            if (error.status === 401) {
                redirect(`${ROUTES.sessionExpired}?from=${encodeURIComponent(ROUTES.profile)}`);
            }
            if (error.message === "Invalid two factor code") {
                return { ...base, error: "El código no es válido o ya venció." };
            }
            if (error.status === 404) {
                return { ...base, error: "El servidor todavía no tiene disponible esta función." };
            }
            return { ...base, error: error.message };
        }
        return { ...base, error: "No pudimos conectar con el servidor. Inténtalo de nuevo en unos segundos." };
    }
}
