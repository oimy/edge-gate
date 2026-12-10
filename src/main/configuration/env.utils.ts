import {initEnv} from "@/infra/env";

export function getEnvOrThrow(key: string, retried: boolean = false): string {
    const value = process.env[key];
    if (!value) {
        if (retried) {
            throw new Error(`missing environment variable : ${key}`);
        }
        initEnv();
        return getEnvOrThrow(key, retried);
    }
    return value;
}