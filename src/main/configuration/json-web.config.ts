import { getEnvOrThrow } from "@/configuration/env.utils";

export const jsonWebTokenConfig = {
    secrets: getEnvOrThrow("JSON_WEB_TOKEN_SECRET").split(",")
} as const;

