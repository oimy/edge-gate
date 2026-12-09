import { getEnvOrThrow } from "@/configuration/env.utils";

export const authApiConfig = {
    baseUrl: getEnvOrThrow("AUTH_API_URL")
} as const;

