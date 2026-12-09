export function getEnvOrThrow(key: string): string {
    const value = process.env[key];
    if (!value) {
        throw new Error(`missing environment variable : ${key}`);
    }
    return value;
}