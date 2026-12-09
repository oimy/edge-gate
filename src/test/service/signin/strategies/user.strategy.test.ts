import UserSigninStrategy from "@/service/signin/strategies/user.strategy";
import express, {Request} from "express";
import {User, SignInResult, ValidateResult} from "@/service/signin/models";
import redisClient from "@/infra/redis/client";
import {SignInStrategy} from "@/service/signin/strategy";

jest.mock("@/infra/redis/client", () => {
    const multi = {
        set: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([]),
    };
    return {
        get: jest.fn(),
        set: jest.fn(),
        del: jest.fn(),
        multi: jest.fn(() => multi),
    };
});

jest.mock("@/configuration/auth-api.config", () => ({
    authApiConfig: {
        baseUrl: "http://auth",
    },
}));

describe("UserSigninStrategy", () => {
    let strategy: SignInStrategy = new UserSigninStrategy();

    describe("validate", () => {
        const validRequest: express.Request = {
            body: {
                username: "user",
                password: "pass",
            },
            ip: "127.0.0.1",
        } as unknown as Request;

        it("should return 400 if username missing", () => {
            // given
            const givenRequest = {
                ...validRequest,
                body: {password: "pass"},
            } as unknown as Request;

            // when
            const actualValidateResult: ValidateResult = strategy.validate(givenRequest);

            // then
            expect(actualValidateResult.status).toEqual(400);
        });

        it("should return 400 if password missing", () => {
            // given
            const givenRequest = {
                ...validRequest,
                body: {username: "user"},
            } as unknown as Request;

            // when
            const actualValidateResult: ValidateResult = strategy.validate(givenRequest);

            // then
            expect(actualValidateResult.status).toEqual(400);
        });

        it("should return 403 if request.ip is missing", () => {
            // given
            const givenRequest = {
                ...validRequest,
                ip: undefined,
            } as unknown as Request;

            // when
            const actualValidateResult: ValidateResult = strategy.validate(givenRequest);

            // then
            expect(actualValidateResult.status).toEqual(403);
        });

        it("should return 200 if all valid", () => {
            // given
            // when
            const actualValidateResult: ValidateResult = strategy.validate(validRequest);

            // then
            expect(actualValidateResult.status).toEqual(200);
        });
    });

    describe("do", () => {
        const givenRequest: express.Request = {
            body: {
                username: "user",
                password: "pass",
            },
            ip: "127.0.0.1",
        } as unknown as Request;

        it("should return 200 with user if all valid", async () => {
            // given
            const givenJson = {
                "userSrl": 1,
                "userId": "user-id-0",
                "userFirstName": "first",
                "userLastName": "last",
                "roleSrls": [1, 2],
                "sessionKey": "session-key-0",
                "expiredAt": "2025-12-31T15:00:00.000Z",
            };
            const givenValidReturnValue = {
                ok: true,
                json: jest.fn().mockReturnValue(givenJson),
            };
            global.fetch = jest.fn().mockReturnValue(givenValidReturnValue);

            // when
            const actualResult: SignInResult = await strategy.executeSignin(givenRequest);

            // then
            expect(actualResult.status).toEqual(200);
            const expectUser: User = {
                srl: givenJson.userSrl,
                id: givenJson.userId,
                firstName: givenJson.userFirstName,
                lastName: givenJson.userLastName,
                roleSrls: givenJson.roleSrls,
            };
            const expectSession: Session = {
                key: givenJson.sessionKey,
                expiredAt: new Date(givenJson.expiredAt),
            }
            expect(actualResult.user).toEqual(expectUser);
            expect(actualResult.session).toEqual(expectSession);
            expect(givenValidReturnValue.json).toHaveBeenCalledTimes(1);
        });

        it("should return 400 with non user if 400 status given", async () => {
            // given
            const givenValidReturnValue = {
                ok: false,
                status: 400,
                json: jest.fn(),
            };
            global.fetch = jest.fn().mockReturnValue(givenValidReturnValue);

            // when
            const actualResult: SignInResult = await strategy.executeSignin(givenRequest);

            // then
            expect(actualResult.status).toEqual(400);
            expect(actualResult.user).toBeUndefined();
            expect(givenValidReturnValue.json).toHaveBeenCalledTimes(0);
        });

        it("should return 204 with non user if empty fetchResponse.json given", async () => {
            // given
            const givenValidReturnValue = {
                ok: true,
                json: jest.fn().mockReturnValue({}),
            };
            global.fetch = jest.fn().mockReturnValue(givenValidReturnValue);

            // when
            const actualResult: SignInResult = await strategy.executeSignin(givenRequest);

            // then
            expect(actualResult.status).toEqual(204);
            expect(actualResult.user).toBeUndefined();
            expect(givenValidReturnValue.json).toHaveBeenCalledTimes(1);
        });
    });

    describe("after", () => {
        const validResult: SignInResult = {
            status: 200,
            session: {
                key: "session-key-0",
                expiredAt: new Date("2026-01-01T00:00:00.000Z"),
            },
            user: {
                srl: 1,
                id: "user-id-0",
                firstName: "test",
                lastName: "user",
                roleSrls: [1],
            },
        };
        let givenResponse: express.Response;

        beforeEach(() => {
            givenResponse = {
                cookie: jest.fn(),
            } as unknown as express.Response;
        });

        it("should raise Error if failed result or non user given", async () => {
            // given
            const givenFailedResult: SignInResult = {status: 400};
            const givenNonUserResult: SignInResult = {status: 200};

            // when & then
            await expect(strategy.persistSession(givenFailedResult, givenResponse)).rejects.toThrow("provide failed sign-in result");
            await expect(strategy.persistSession(givenNonUserResult, givenResponse)).rejects.toThrow("provide failed sign-in result");
        });

        it("should save to redis and cookie if valid result given", async () => {
            // given
            if (!validResult.user) {
                expect(validResult.user).not.toBeUndefined();
                return;
            }

            // when
            await strategy.persistSession(validResult, givenResponse);

            // then
            const expectSessionRedisKey = `sessions:${validResult.session.key}`;
            const expectSessionRedisOption = {
                PXAT: validResult.session.expiredAt.getTime(),
            };
            const multi = redisClient.multi();
            expect(multi.set).toHaveBeenCalledWith(expectSessionRedisKey, expect.anything(), expectSessionRedisOption);
            const expectUserRedisKey = `users:${validResult.user.id}:session`;
            expect(multi.set).toHaveBeenCalledWith(expectUserRedisKey, validResult.session.key, expectSessionRedisOption);
            expect(multi.exec).toHaveBeenCalled();

            const expectCookieName = "session";
            const expectResponseCookie = {
                expires: validResult.session.expiredAt,
                domain: ".soia.asia",
                path: "/",
                httpOnly: true,
                secure: true,
                sameSite: "lax",
            };
            expect(givenResponse.cookie).toHaveBeenCalledWith(expectCookieName, validResult.session.key, expectResponseCookie);
        });

        it("should replace redis sessions if usernames already saved in redis", async () => {
            // given
            if (!validResult.user) {
                expect(validResult.user).not.toBeUndefined();
                return;
            }
            const givenOldSessionKey = "old-session-key-0";
            (redisClient.get as jest.Mock).mockResolvedValue(givenOldSessionKey);

            // when
            await strategy.persistSession(validResult, givenResponse);

            // then
            const expectDeletedSessionRedisKey = `sessions:${givenOldSessionKey}`;
            expect(redisClient.del).toHaveBeenCalledWith(expectDeletedSessionRedisKey);

            const expectNewSessionRedisKey = `sessions:${validResult.session.key}`;
            const expectSessionRedisOption = {
                PXAT: validResult.session.expiredAt.getTime(),
            };
            const multi = redisClient.multi();
            expect(multi.set).toHaveBeenCalledWith(expectNewSessionRedisKey, expect.anything(), expectSessionRedisOption);
        });
    });

});