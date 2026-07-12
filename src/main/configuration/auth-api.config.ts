function getEnvOrThrow(key: string): string {
    const value = process.env[key];
    if (!value) {
        throw new Error(`missing environment variable : ${key}`);
    }
    return value;
}

export const authApiConfig = {
    baseUrl: getEnvOrThrow("AUTH_API_BASE_URL"),
    accessName: getEnvOrThrow("AUTH_API_ACCESS_NAME"),
    accessKey: getEnvOrThrow("AUTH_API_ACCESS_KEY"),
} as const;

