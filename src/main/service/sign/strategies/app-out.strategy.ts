import { SignOutStrategy } from "@/service/sign/strategy";
import { Request } from "express";
import { SignOutResult } from "../models";
import redisClient from "@/infra/redis/client";


export default class AppSignOutStrategy implements SignOutStrategy {

    async execute(request: Request): Promise<SignOutResult> {
        if (!request.body || !request.body.refreshToken) {
            return {status: 400};
        }
        const refreshToken = request.body.refreshToken;
        const refreshRedisKey: string = `apps:refresh:${refreshToken}`;
        await redisClient.del(refreshRedisKey);

        return {status: 200};
    }

}