"use server"

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { isApiError } from "@/lib/api";
import { upsertMyTutorProfile } from "@/lib/tutor-api";
import { ROUTES } from "@/lib/routes";
import { requireRole } from "@/lib/session";
import { UserRole } from "@/interfaces/user.interface";

export type TutorProfileFormState = {
  error?: string;
  errors?: Partial<Record<"bio" | "academicHistory" | "hourlyRate" | "university" | "subjectIds", string>>;
  values?: {
    bio: string;
    academicHistory: string;
    hourlyRate: string;
    university: string;
    subjectIds: string[];
  };
  done?: boolean;
}

const MIN_BIO = 10;
const MIN_HISTORY = 10;
const MIN_UNIVERSITY = 2;

export async function saveTutorProfileAction(
  _prev: TutorProfileFormState,
  formData: FormData): Promise<TutorProfileFormState> {

    const session = await requireRole([UserRole.TUTOR], ROUTES.tutorProfile);
    const values = {
      bio: String(formData.get("bio") ?? "").trim(),
      academicHistory: String(formData.get("academicHistory") ?? "").trim(),
      hourlyRate: String(formData.get("hourlyRate") ?? "").trim(),
      university: String(formData.get("university") ?? "").trim(),
      subjectIds: formData.getAll("subjectIds").map(String).filter(Boolean)
    };

    const errors: NonNullable<TutorProfileFormState["errors"]> = {};
    if (values.bio.length < MIN_BIO) {
      errors.bio = `La bio debe tener al menos ${MIN_BIO} caracteres.`;
    }
    if (values.academicHistory.length < MIN_HISTORY) {
      errors.academicHistory = `La trayectoria debe tener al menos ${MIN_HISTORY} caracteres.`;
    }
    if (values.university.length < MIN_UNIVERSITY) {
      errors.university = `La universidad debe tener al menos ${MIN_UNIVERSITY} caracteres.`;
    }

    const hourlyRate = Number(values.hourlyRate);
    if (!Number.isInteger(hourlyRate) || hourlyRate < 1) {
      errors.hourlyRate = "La tarifa debe ser un entero mayor o igual a 1.";
    }
    if (values.subjectIds.length === 0) {
      errors.subjectIds = "Selecciona al menos una materia.";
    }

    if (Object.keys(errors).length > 0) return { errors, values };

    try {
      const profile = await upsertMyTutorProfile(session.token, {
        bio: values.bio,
        academicHistory: values.academicHistory,
        hourlyRate,
        university: values.university,
        subjectIds: values.subjectIds
      });

      updateTag("tutors");
      updateTag(`tutor-${profile.id}`);

      return { done: true, values };
    } catch (error) {
      if (isApiError(error)) {
        if (error.status === 401) {
          redirect(`${ROUTES.sessionExpired}?from=${encodeURIComponent(ROUTES.tutorProfile)}`);
        }
        if (error.status === 403) {
          return { error: "Necesitas el rol de tutor para guardar este perfil.", values };
        }
        if (error.status === 404) {
          return { error: "Una o más materias seleccionadas no existen.", values };
        }
        if (error.status === 400) {
          return { error: `Revisa el formulario: ${error.message}`, values };
        }
      }
        return { error: "No pudimos conectar con el servidor. Inténtalo de nuevo.", values };
    }
}






