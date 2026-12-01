export enum UserRole {
    STUDENT = "student",
    TUTOR = "tutor",
    ADMIN = "admin"
}

/** Usuario tal como lo devuelve la API (GET /user/me, relaciones eager). */
export interface User {
    id: string;
    email: string;
    fullName: string;
    isActive: boolean;
    roles: UserRole[];
    /** Lo envían GET /user/me y el login. */
    twoFactorEnabled?: boolean;
}

/** Respuesta de POST /user/2fa/setup. */
export interface TwoFactorSetup {
    secret: string;
    otpauthUrl: string;
    /** Imagen del QR como data URL. */
    qrCode: string;
}

/** Respuesta de POST /user/signup y POST /user/auth. */
export interface AuthResponse extends User {
    token: string;
}

/** Lo que guardamos en la cookie `user` (sin el token). */
export interface SessionUser {
    id: string;
    fullName: string;
    email: string;
    roles: UserRole[];
}
