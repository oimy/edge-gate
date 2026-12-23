import express from "express";
import { RoleAuthorizationStrategy } from "@/service/authorization/strategies/role.strategy";
import { endpointAccessStrategy, endpointMatchStrategy } from "@/service/endpoint/instances";
import { Endpoint, EndpointMethod } from "@/service/endpoint/models";

jest.mock("@/infra/logging/logger", () => ({__esModule: true, default: {warn: jest.fn(), error: jest.fn()}}));
jest.mock("@/configuration/auth-api.config", () => ({authApiConfig: {baseUrl: "http://auth.test"}}));

const USER_ROLE = {srl: 10, name: "user"};
const ADMIN_ROLE = {srl: 99, name: "admin"};

const endpoints: Endpoint[] = [
    {serverSrl: 1, method: EndpointMethod.GET, path: "/users/:id", roles: [USER_ROLE]},
    {serverSrl: 1, method: EndpointMethod.GET, path: "/admin/secrets", roles: [ADMIN_ROLE]},
    {serverSrl: 1, method: EndpointMethod.GET, path: "/items", roles: [ADMIN_ROLE]},
    {serverSrl: 2, method: EndpointMethod.GET, path: "/items", roles: [USER_ROLE]},
];

describe("RoleAuthorizationStrategy", () => {
    const strategy = new RoleAuthorizationStrategy();

    const authorize = (path: string, roleSrl: number) => strategy.authorize({
        path,
        method: "GET",
        authority: {uuid: "uuid", name: "name", roleSrls: [roleSrl]},
    } as express.Request);

    beforeAll(() => {
        strategy.upsertServer({srl: 1, name: "first", version: 1, url: "http://first.test"});
        strategy.upsertServer({srl: 2, name: "second", version: 1, url: "http://second.test"});
        endpoints.forEach(endpoint => {
            endpointAccessStrategy.upsertEndpoint(endpoint);
            endpointMatchStrategy.upsertEndpoint(endpoint);
        });
    });

    it("allows only roles of the endpoint", async () => {
        expect(await authorize("/first/v1/users/1", USER_ROLE.srl)).toBe(true);
        expect(await authorize("/first/v1/admin/secrets", USER_ROLE.srl)).toBe(false);
        expect(await authorize("/first/v1/admin/secrets", ADMIN_ROLE.srl)).toBe(true);
    });

    it("keeps roles separate when servers share the same method and path", async () => {
        expect(await authorize("/first/v1/items", USER_ROLE.srl)).toBe(false);
        expect(await authorize("/first/v1/items", ADMIN_ROLE.srl)).toBe(true);
        expect(await authorize("/second/v1/items", USER_ROLE.srl)).toBe(true);
        expect(await authorize("/second/v1/items", ADMIN_ROLE.srl)).toBe(false);
    });

    it.each([
        "/first/v1/users/x\\..\\..\\admin\\secrets",
        "/first/v1/users/%2e%2e",
        "/first/v1/users/..",
    ])("denies traversal through a path variable: %s", async (path) => {
        expect(await authorize(path, USER_ROLE.srl)).toBe(false);
    });
});
