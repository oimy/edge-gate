import net, { AddressInfo } from "node:net";
import { once } from "node:events";
import type { RedisClientType } from "redis";
import log from "@/infra/logging/logger";

jest.mock("@/infra/logging/logger", () => ({__esModule: true, default: {error: jest.fn()}}));

describe("redisClient", () => {
    const sockets: net.Socket[] = [];
    // answers "+OK" to every command, which is enough for the connection handshake
    const server = net.createServer((socket) => {
        sockets.push(socket);
        socket.on("error", () => undefined);
        socket.on("data", (chunk) => {
            const commandCount = chunk.toString().match(/^\*\d+\r$/gm)?.length ?? 0;
            socket.write("+OK\r\n".repeat(commandCount));
        });
    });
    let redisClient: RedisClientType;

    beforeAll(async () => {
        server.listen(0, "127.0.0.1");
        await once(server, "listening");
        process.env.REDIS_URL = `redis://127.0.0.1:${(server.address() as AddressInfo).port}`;
        redisClient = (await import("@/infra/redis/client")).default;
        await redisClient.connect();
    });

    afterAll(async () => {
        redisClient.destroy();
        sockets.forEach(socket => socket.destroy());
        await new Promise(resolve => server.close(resolve));
    });

    it("logs a dropped connection and reconnects", async () => {
        // events.once would reject on the expected "error" event
        const reconnected = new Promise<void>(resolve => redisClient.once("ready", () => resolve()));
        sockets.forEach(socket => socket.destroy());
        await reconnected;

        expect(log.error).toHaveBeenCalledWith("[redis] connection error", expect.any(Error));
        expect(await redisClient.get("key")).toBe("OK");
    });
});
