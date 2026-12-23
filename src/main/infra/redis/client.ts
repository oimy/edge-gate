import {createClient, RedisClientType} from "redis";
import {getEnvOrThrow} from "@/configuration/env.utils";
import log from "@/infra/logging/logger";

const url = getEnvOrThrow("REDIS_URL");
if (!url) throw new Error('Redis URL is required');

const redisClient: RedisClientType = createClient({url});
// without an error listener, a dropped connection terminates the process instead of reconnecting
redisClient.on("error", (err) => log.error("[redis] connection error", err));

export default redisClient;