import { getEnvOrThrow } from "@/configuration/env.utils";

const logstashUrl: URL = new URL(getEnvOrThrow("LOGSTASH_URL"));

export const logstashConfig = {
    host: logstashUrl.host,
    port: logstashUrl.port
} as const;
