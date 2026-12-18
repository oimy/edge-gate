import log from "@/infra/logging/logger";
import redisClient from "@/infra/redis/client";
import service from "@/service";
import { Server } from "node:http";
import { createServer } from "http";
import app from "../app";

const init = async () => {
    log.info("[redis] initializing...")
    await redisClient.connect();
    log.info("[redis] successfully connected");
}

const loop = async () => {
    log.debug("[server] looping...");
    try {
        await service.initialize();
    } catch (err) {
        log.error("[server] looping failed", err);
    }

    setTimeout(loop, 30 * 1000);
}

const start = async () => {
    log.info("[server] initializing start")
    await init();

    if (process.env.NODE_ENV === 'production') {
        await loop();
    } else {
        await service.initialize();
    }
    log.info("[server] initializing end")

    log.info(`[server] starting on ${process.env.PORT}`)
    const server: Server = createServer(app);
    server.listen(process.env.PORT);
}

export default start;