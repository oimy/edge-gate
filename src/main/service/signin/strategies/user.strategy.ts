import express from "express";
import {SigninStrategy} from "../strategy";
import {SignedUser, SigninResult, ValidateResult} from "../models";
import redisClient from "@/redis/client";
import {authApiConfig} from "@/configuration/auth-api.config";
import {v1 as uuidv1} from 'uuid';

export default class UserSigninStrategy implements SigninStrategy {
    protected readonly apiBaseUrl: string = authApiConfig.baseUrl;
    protected readonly accessName: string = authApiConfig.accessName;
    protected readonly accessKey: string = authApiConfig.accessKey;

    validate(request: express.Request): ValidateResult {
        if (!request.body || !request.body.username || !request.body.password) {
            return {status: 400};
        }
        const createdBy = request.ip;
        if (!createdBy) {
            return {status: 403};
        }
        return {status: 200};
    }

    async do(request: express.Request): Promise<SigninResult> {
        const username: string = request.body.username;
        const nodeIpBytes: number[] = (request.ip || '0.0.0.0').split('.').map(Number);
        const createdBy: string = uuidv1({node: Uint8Array.from([...nodeIpBytes, 0, 0])});
        const option: RequestInit = {
            method: "POST",
            body: JSON.stringify({
                username: username,
                password: request.body.password,
            }),
            headers: {
                "Content-Type": "application/json",
                "X-Created-By": createdBy,
            },
        };
        const paramMap = {
            name: this.accessName,
            key: this.accessKey,
        };
        const query: string = new URLSearchParams(paramMap).toString();
        const url = `${this.apiBaseUrl}/private/session/sessions?${query}`;
        const res: Response = await fetch(url, option);
        if (!res.ok) {
            return {status: res.status};
        }
        const data = await res.json();
        if (!data || Object.keys(data).length !== 4) {
            return {status: 204};
        }

        const user: SignedUser = {
            srl: data.userSrl,
            id: data.userId,
            sessionKey: data.sessionKey,
            expiredAt: new Date(data.expiredAt),
        };
        return {
            status: 200,
            user,
        };
    }

    async after(result: SigninResult, response: express.Response): Promise<void> {
        if (result.status !== 200 || !result.user) {
            throw new Error("provide failed result");
        }

        const expiredAt: Date = new Date(result.user.expiredAt);

        const userRedisKey: string = `users:${result.user.id}`;
        const existedUserSessionKey = await redisClient.get(userRedisKey);
        if (existedUserSessionKey) {
            await redisClient.del(`sessions:${existedUserSessionKey}`);
        }

        const sessionRedisOption = {
            PXAT: expiredAt.getTime(),
        };
        const sessionRedisKey: string = `sessions:${result.user.sessionKey}`;
        await redisClient.set(sessionRedisKey, JSON.stringify(result.user), sessionRedisOption);
        await redisClient.set(userRedisKey, result.user.sessionKey, sessionRedisOption);

        response.cookie("session", result.user.sessionKey, {
            expires: expiredAt,
            domain: ".soia.asia",
            path: "/",
            httpOnly: true,
            secure: true,
            sameSite: "lax",
        });
    }
}