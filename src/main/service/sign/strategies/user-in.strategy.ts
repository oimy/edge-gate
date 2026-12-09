import express from "express";
import { SignInStrategy } from "../strategy";
import { Session, SessionRedisBody, SignInResult, User, UserSign } from "../models";
import { authApiConfig } from "@/configuration/auth-api.config";
import { v1 as uuidv1 } from "uuid";
import redisClient from "@/infra/redis/client";

export default class UserSignInStrategy implements SignInStrategy<UserSign> {
    private readonly apiBaseUrl: string;

    constructor(apiBaseUrl: string = authApiConfig.baseUrl) {
        this.apiBaseUrl = apiBaseUrl;
    }

    async execute(request: express.Request): Promise<SignInResult<UserSign>> {
        if (!request.body || !request.body.username || !request.body.password) {
            return {status: 400};
        }
        const requesterIp = request.ip;
        if (!requesterIp) {
            return {status: 403};
        }

        const nodeIpBytes: number[] = request.ip.split(".").map(Number);
        const auditedBy: string = uuidv1({node: Uint8Array.from([...nodeIpBytes, 0, 0])});
        const requestOption: RequestInit = {
            method: "POST",
            body: JSON.stringify({
                username: request.body.username,
                password: request.body.password
            }),
            headers: {
                "Content-Type": "application/json",
                "X-Audited-By": auditedBy
            }
        };
        const sessionResponse: Response = await fetch(`${this.apiBaseUrl}/session/sessions`, requestOption);
        if (!sessionResponse.ok) {
            return {status: 403};
        }

        const sessionJson = await sessionResponse.json();
        const session: Session = {
            key: sessionJson.sessionKey,
            expiredAt: new Date(sessionJson.expiredAt)
        };
        const user: User = {
            uuid: sessionJson.userId,
            name: sessionJson.userName,
            roleSrls: sessionJson.roleSrls
        };

        const expiredAt: Date = new Date(session.expiredAt);
        const userSessionRedisKey: string = `users:${user.uuid}:session`;
        const existedSessionKey: string | null = await redisClient.get(userSessionRedisKey);
        if (existedSessionKey) {
            await redisClient.del(`sessions:${existedSessionKey}`);
        }

        const sessionRedisKey: string = `sessions:${session.key}`;
        const sessionRedisOption = {
            PXAT: expiredAt.getTime()
        };
        const sessionRedisBody: SessionRedisBody = {
            roleSrls: user.roleSrls,
            uuid: user.uuid,
            name: user.name
        };
        await redisClient.multi()
            .set(sessionRedisKey, JSON.stringify(sessionRedisBody), sessionRedisOption)
            .set(userSessionRedisKey, session.key, sessionRedisOption)
            .exec();

        return {
            status: 200,
            data: {
                session,
                user
            }
        };
    }

}