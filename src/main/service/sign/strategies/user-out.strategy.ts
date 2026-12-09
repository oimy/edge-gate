import express from "express";
import { SignOutStrategy } from "../strategy";
import { SignOutResult } from "../models";
import { authApiConfig } from "@/configuration/auth-api.config";
import redisClient from "@/infra/redis/client";

export default class UserSignOutStrategy implements SignOutStrategy {
    private readonly apiBaseUrl: string;

    constructor(apiBaseUrl: string = authApiConfig.baseUrl) {
        this.apiBaseUrl = apiBaseUrl;
    }

    async execute(request: express.Request): Promise<SignOutResult> {
        const sessionKey = request.cookies["session"];
        if (!sessionKey) {
            return {status: 400};
        }
        await redisClient.del(`sessions:${sessionKey}`);

        return {status: 200};
    }
}