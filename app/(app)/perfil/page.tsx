import type { Metadata } from "next";
import { connection } from "next/server";
import { TwoFactorSettings } from "@/components/account/TwoFactorSettings";
import { Protected } from "@/components/layout/Protected";
import { LogoutButton } from "@/components/layout/LogoutButton";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { handleApiError } from "@/lib/api-guard";
import { getMe } from "@/lib/auth-api";
import { ROLE_LABEL } from "@/lib/roles";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = { title: "Mi cuenta" };

async function Security({ token }: { token: string }) {
  await connection();
  const me = await getMe(token).catch((error) => handleApiError(error, ROUTES.profile));
  return <TwoFactorSettings enabled={Boolean(me.twoFactorEnabled)} />;
}

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Mi cuenta" description="Los datos con los que ingresaste a TutorLink." />
      <Protected from={ROUTES.profile}>
        {({ user }) => (
          <Card className="max-w-xl space-y-5">
            <div className="flex items-center gap-4">
              <Avatar name={user.fullName} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-xl font-bold">{user.fullName}</p>
                <p className="truncate text-ink-soft">{user.email}</p>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">Roles</p>
              <ul className="flex flex-wrap gap-2">
                {user.roles.map((role) => (
                  <li key={role}>
                    <Badge tone="brand">{ROLE_LABEL[role]}</Badge>
                  </li>
                ))}
              </ul>
            </div>
            <LogoutButton className="text-danger-600 hover:text-danger-700" />
          </Card>
        )}
      </Protected>
      <div className="mt-6">
        <Protected from={ROUTES.profile}>{({ token }) => <Security token={token} />}</Protected>
      </div>
    </>
  );
}
