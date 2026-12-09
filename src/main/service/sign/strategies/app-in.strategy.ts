import { SignInStrategy } from "@/service/sign/strategy";
import { Request } from "express";
import { App, AppSign, SignInResult, Token } from "../models";
import { TokenizerStrategy } from "@/service/token/strategy";
import { TokenPayload } from "@/service/token/models";
import redisClient from "@/infra/redis/client";
import { getIpAuditor } from "@/service/utils/audit.util";


export default class AppSigninStrategy implements SignInStrategy<AppSign> {
    private readonly apiBaseUrl: string;
    private readonly refreshExpiredSecond: number;
    private readonly accessExpiredSecond: number;
    private readonly tokenizer: TokenizerStrategy<TokenPayload>;
    private readonly secret: string;

    constructor(
        apiBaseUrl: string,
        refreshExpiredSecond: number,
        accessExpiredSecond: number,
        tokenizer: TokenizerStrategy<TokenPayload>,
        secret: string
    ) {
        this.apiBaseUrl = apiBaseUrl;
        this.refreshExpiredSecond = refreshExpiredSecond;
        this.accessExpiredSecond = accessExpiredSecond;
        this.tokenizer = tokenizer;
        this.secret = secret;
    }

    async execute(request: Request): Promise<SignInResult<AppSign>> {
        if (!request.body || !request.body.name || !request.body.key) {
            return {status: 400};
        }
        const auditedBy: string | null = getIpAuditor(request);
        if (!auditedBy) {
            return {status: 403};
        }
        const requestOption: RequestInit = {
            method: "POST",
            body: JSON.stringify({
                name: request.body.name,
                key: request.body.key
            }),
            headers: {
                "Content-Type": "application/json",
                "X-Audited-By": auditedBy
            }
        };

        const applicationResponse: Response = await fetch(`${this.apiBaseUrl}/applications/verify`, requestOption);
        if (!applicationResponse.ok) {
            return {status: 403};
        }

        const applicationJson = await applicationResponse.json();
        const app: App = {
            uuid: applicationJson.uuid,
            name: applicationJson.name,
            roleSrls: applicationJson.roleSrls
        };
        const payload: TokenPayload = {
            name: applicationJson.name
        };
        const kid = "app-" + (new Date()).getTime();
        const refreshToken = this.tokenizer.sign(payload, kid, this.secret, this.refreshExpiredSecond, "refresh:edge");
        const accessToken = this.tokenizer.sign(payload, kid, this.secret, this.accessExpiredSecond, "access:edge");
        const token: Token = {
            access: accessToken,
            refresh: refreshToken
        };

        const redisBody: string = JSON.stringify(app);
        const accessRedisKey: string = `apps:access:${accessToken}`;
        const accessRedisOption = {
            PXAT: (new Date()).getTime() + this.accessExpiredSecond * 1000
        };
        await redisClient.set(accessRedisKey, redisBody, accessRedisOption);
        const refreshRedisKey: string = `apps:refresh:${refreshToken}`;
        const refreshRedisOption = {
            PXAT: (new Date()).getTime() + this.refreshExpiredSecond * 1000
        };
        await redisClient.set(refreshRedisKey, redisBody, refreshRedisOption);

        return {
            status: 200,
            data: {
                app,
                token
            }
        };
    }

}