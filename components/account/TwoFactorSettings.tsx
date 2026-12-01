"use client";
import Image from "next/image";
import { useActionState } from "react";
import { twoFactorAction, type TwoFactorState } from "@/app/(app)/perfil/actions";
import { Input } from "@/components/form-ui/Input";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

function CodeInput() {
    return (
        <Input label="Código de 6 dígitos" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} />
    );
}

/** Activar / desactivar la verificación en dos pasos (TOTP). */
export function TwoFactorSettings({ enabled }: { enabled: boolean }) {
    const initialState: TwoFactorState = { enabled };
    const [state, formAction, pending] = useActionState(twoFactorAction, initialState);

    return (
        <Card className="max-w-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold">Verificación en dos pasos</h2>
                <Badge tone={state.enabled ? "success" : "warning"}>{state.enabled ? "Activa" : "Inactiva"}</Badge>
            </div>
            <p className="text-sm text-ink-soft">
                Además de tu contraseña, al ingresar se pedirá un código de una app como Google Authenticator o
                Microsoft Authenticator.
            </p>

            {state.error && <Alert tone="danger">{state.error}</Alert>}
            {state.done && <Alert tone="success">{state.done}</Alert>}

            <form action={formAction} noValidate className="space-y-4">
                {state.enabled ? (
                    <>
                        <CodeInput />
                        <Button type="submit" name="intent" value="disable" variant="danger" disabled={pending}>
                            {pending ? "Desactivando..." : "Desactivar"}
                        </Button>
                    </>
                ) : state.setup ? (
                    <>
                        <p className="text-sm font-medium">1. Escanea este código QR con tu app.</p>
                        <Image src={state.setup.qrCode} alt="Código QR para tu app de autenticación" width={180} height={180} unoptimized />
                        <p className="text-sm text-ink-soft">
                            ¿No puedes escanearlo? Escribe esta clave:{" "}
                            <code className="break-all font-mono font-semibold text-ink">{state.setup.secret}</code>
                        </p>
                        <p className="text-sm font-medium">2. Escribe el código que te muestra la app.</p>
                        <CodeInput />
                        <div className="flex flex-wrap gap-2">
                            <Button type="submit" name="intent" value="enable" disabled={pending}>
                                {pending ? "Verificando..." : "Activar"}
                            </Button>
                            <Button type="submit" name="intent" value="cancel" variant="secondary" disabled={pending}>
                                Cancelar
                            </Button>
                        </div>
                    </>
                ) : (
                    <Button type="submit" name="intent" value="setup" disabled={pending}>
                        {pending ? "Generando..." : "Configurar"}
                    </Button>
                )}
            </form>
        </Card>
    );
}
