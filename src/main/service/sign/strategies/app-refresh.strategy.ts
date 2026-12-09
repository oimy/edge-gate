import { SignRefreshStrategy } from "@/service/sign/strategy";
import { Request } from "express";
import { SignRefreshResult } from "../models";
import { TokenizerStrategy } from "@/service/token/strategy";
import { TokenPayload } from "@/service/token/models";
import redisClient from "@/infra/redis/client";


export default class AppSignRefreshStrategy implements SignRefreshStrategy {
    private readonly accessExpiredSecond: number;
    private readonly tokenizer: TokenizerStrategy<TokenPayload>;
    private readonly secret: string;

    constructor(
        accessExpiredSecond: number,
        tokenizer: TokenizerStrategy<TokenPayload>,
        secret: string
    ) {
        this.accessExpiredSecond = accessExpiredSecond;
        this.tokenizer = tokenizer;
        this.secret = secret;
    }

    async refresh(request: Request): Promise<SignRefreshResult> {
        if (!request.body || !request.body.name || !request.body.refreshToken) {
            return {status: 400};
        }

        const refreshToken = request.body.refreshToken;
        const refreshRedisKey: string = `apps:refresh:${refreshToken}`;
        const appName = await redisClient.get(refreshRedisKey)
        if (!appName) {
            return {status: 403};
        }

        const payload: TokenPayload = {
            name: appName,
        }
        const kid = "app-" + (new Date()).getTime();
        const accessToken = this.tokenizer.sign(payload, kid, this.secret, this.accessExpiredSecond, "access:edge");
        return {status: 200, token: accessToken}
    }

}