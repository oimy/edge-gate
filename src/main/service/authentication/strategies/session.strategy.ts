import {AuthenticationStrategy} from "@/service/authentication/strategy";
import express from "express";
import redisClient from "@/infra/redis/client";

export class SessionAuthenticationStrategy implements AuthenticationStrategy {
    async authenticate(request: express.Request): Promise<boolean> {
        const sessionKey = request.cookies["session"];
        if (!sessionKey) {
            return false;
        }

        const sessionRedisKey = `sessions:${sessionKey}`;
        const userJson: string | null = await redisClient.get(sessionRedisKey);
        if (userJson === null) {
            return false;
        }
        request.authority = JSON.parse(userJson);
        return true;
    }
}