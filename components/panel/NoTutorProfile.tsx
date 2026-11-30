import { IoSchoolOutline } from "react-icons/io5";
import { LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ROUTES } from "@/lib/routes";

export function NoTutorProfile() {
    return (
        <EmptyState
            icon={<IoSchoolOutline />}
            title="Aún no tienes perfil de tutor"
            description="Crea tu perfil para que los estudiantes puedan encontrarte y reservar contigo."
            action={<LinkButton href={ROUTES.tutorProfile}>Crear mi perfil</LinkButton>}
        />
    );
}
