import {createClient, RedisClientType} from "redis";
import {getEnvOrThrow} from "@/configuration/env.utils";

const url = getEnvOrThrow("REDIS_URL");
if (!url) throw new Error('Redis URL is required');

const redisClient: RedisClientType = createClient({url});
export default redisClient;