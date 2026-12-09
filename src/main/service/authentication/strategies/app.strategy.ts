import { AuthenticationStrategy } from "@/service/authentication/strategy";
import express from "express";
import redisClient from "@/infra/redis/client";
import { Authority } from "@/service/sign/models";

export class AppAuthenticationStrategy implements AuthenticationStrategy {
    accessTokenAndAuthorityMap: Map<string, Authority> = new Map();

    async authenticate(request: express.Request): Promise<boolean> {
        const accessToken: string | null = this.getAccessToken(request);
        if (!accessToken) {
            return false;
        }
        let authority: Authority | undefined = this.accessTokenAndAuthorityMap.get(accessToken);
        if (authority) {
            request.authority = authority;
            return true;
        }
        const accessRedisKey = `apps:access:${accessToken}`;
        const authorityJson: string | null = await redisClient.get(accessRedisKey);
        if (authorityJson) {
            request.authority = JSON.parse(authorityJson);
            return true;
        }
        return false;
    }

    private getAccessToken(request: express.Request): string | null {
        const authHeader = request.get("authorization");
        if (!authHeader) return null;

        const [scheme, accessToken] = authHeader.trim().split(/\s+/);
        if (!scheme || !accessToken) return null;
        if (scheme.toLowerCase() !== "bearer") return null;

        return accessToken;
    }

}