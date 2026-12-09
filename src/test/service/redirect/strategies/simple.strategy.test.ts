import {SimpleRedirectStrategy} from "@/service/redirect/strategies/simple.strategy";
import {User} from "@/service/signin/models";
import {Server} from "@/service/server/models";
import express from "express";

describe("SimpleRedirectStrategy", () => {
    let strategy: SimpleRedirectStrategy;

    beforeEach(() => {
        strategy = new SimpleRedirectStrategy();
    });

    describe("redirect", () => {
        it("should return 401 if user is not present in request", async () => {
            // given
            const givenRequest = {
                user: undefined
            } as any as express.Request;

            // when
            const actualResult = await strategy.redirect(givenRequest);

            // then
            expect(actualResult.status).toBe(401);
        });

        it("should return 404 if path is invalid", async () => {
            // given
            const givenUser: User = {
                srl: 1,
                id: "test-user",
                firstName: "test",
                lastName: "user",
                roleSrls: [1]
            };
            const givenRequest = {
                user: givenUser,
                path: "/invalid-path"
            } as any as express.Request;

            // when
            const actualResult = await strategy.redirect(givenRequest);

            // then
            expect(actualResult.status).toBe(404);
        });

        it("should return 404 if server is not found in map", async () => {
            // given
            const givenUser: User = {
                srl: 1,
                id: "test-user",
                firstName: "test",
                lastName: "user",
                roleSrls: [1]
            };
            const givenRequest = {
                user: givenUser,
                path: "/auth/v1/test"
            } as any as express.Request;

            // when
            const actualResult = await strategy.redirect(givenRequest);

            // then
            expect(actualResult.status).toBe(404);
        });

        it("should return 200 and proxy the request on success", async () => {
            // given
            const givenServer: Server = {
                srl: 1,
                name: "auth",
                version: 1,
                url: "http://auth-service"
            };
            strategy.upsertServer(givenServer);

            const givenUser: User = {
                srl: 1,
                id: "test-user",
                firstName: "test",
                lastName: "user",
                roleSrls: [1]
            };
            const givenRequest = {
                user: givenUser,
                path: "/auth/v1/signin",
                method: "POST",
                query: { a: "1" },
                headers: {
                    "X-Created-By": "existing",
                    "content-type": "application/json"
                },
                body: { foo: "bar" },
                header: jest.fn((name: string) => {
                    if (name.toLowerCase() === "content-type") return "application/json";
                    return undefined;
                })
            } as any as express.Request;

            const givenResponse = {
                status: 200,
            };
            global.fetch = jest.fn().mockResolvedValue(givenResponse);

            // when
            const actualResult = await strategy.redirect(givenRequest);

            // then
            expect(actualResult.status).toBe(200);
            expect(actualResult.fetchResponse).toBe(givenResponse);
            expect(global.fetch).toHaveBeenCalledWith(
                "http://auth-service/signin?a=1",
                expect.objectContaining({
                    method: "POST",
                    headers: expect.objectContaining({
                        "X-Created-By": "test-user",
                        "Content-Type": "application/json"
                    }),
                    body: JSON.stringify({ foo: "bar" })
                })
            );
        });

        it("should return 500 if fetch throws error", async () => {
            // given
            const givenServer: Server = {
                srl: 1,
                name: "auth",
                version: 1,
                url: "http://auth-service"
            };
            strategy.upsertServer(givenServer);

            const givenUser: User = {
                srl: 1,
                id: "test-user",
                firstName: "test",
                lastName: "user",
                roleSrls: [1]
            };
            const givenRequest = {
                user: givenUser,
                path: "/auth/v1/signin",
                method: "GET",
                query: {},
                headers: {},
                header: jest.fn()
            } as any as express.Request;

            global.fetch = jest.fn().mockRejectedValue(new Error("Network error"));

            // when
            const actualResult = await strategy.redirect(givenRequest);

            // then
            expect(actualResult.status).toBe(500);
        });
    });

    describe("upsertServer", () => {
        it("should update serverUrlMap", async () => {
            // given
            const givenServer: Server = {
                srl: 1,
                name: "test",
                version: 2,
                url: "http://test-v2"
            };

            // when
            strategy.upsertServer(givenServer);

            // then
            // we can verify it by calling redirect
            const givenUser: User = {
                srl: 1,
                id: "u",
                firstName: "first",
                lastName: "last",
                roleSrls: [1]
            };
            const givenRequest = {
                user: givenUser,
                path: "/test/v2/foo",
                method: "GET",
                query: {},
                headers: {},
                header: jest.fn()
            } as any as express.Request;
            global.fetch = jest.fn().mockResolvedValue({status: 200});

            const actualResult = await strategy.redirect(givenRequest);
            expect(actualResult.status).toBe(200);
            expect(global.fetch).toHaveBeenCalledWith("http://test-v2/foo", expect.anything());
        });
    });
});
