import { readParam, readPositiveInt } from "./pagination";

export const SUBJECTS_PAGE_SIZE = 10;
export const SUBJECTS_FETCH_LIMIT = 200;

export type SubjectSearchParams = {
    q: string;
    university: string;
    semester: string;
    page: number;
};

export function parseSubjectSearchParams(raw: Record<string, string | string[] | undefined>): SubjectSearchParams {
    return {
        q: readParam(raw.q),
        university: readParam(raw.university),
        semester: readParam(raw.semester),
        page: readPositiveInt(raw.page, 1)
    };
}
