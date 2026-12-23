import { parsePath } from "@/service/utils/path.util";

describe("parsePath", () => {
    it.each([
        ["/account/v1/users/1", "account/v1", "users/1"],
        ["/account/v1/users/john.doe", "account/v1", "users/john.doe"],
        ["/account/v1/files/..hidden", "account/v1", "files/..hidden"],
        ["/account/v1/users/a%2Fb", "account/v1", "users/a%2Fb"],
        ["/account/v1/users/%ED%99%8D", "account/v1", "users/%ED%99%8D"],
    ])("parses %s", (rawPath, server, main) => {
        expect(parsePath(rawPath)).toEqual({server, main});
    });

    it.each([
        "/account/v1/users/..",
        "/account/v1/users/.",
        "/account/v1/users/../admin",
        "/account/v1/users/%2e%2e",
        "/account/v1/users/.%2E",
        "/account/v1/users/x\\..\\..\\admin",
        "/account/v1/users/x%5c..%5cadmin",
        "/account/v1/users/x%2f..%2fadmin",
        "/account/v1/users/..;",
        "/account/v1/users/%",
    ])("rejects %s", (rawPath) => {
        expect(parsePath(rawPath)).toBeNull();
    });

    it.each(["/", "/account", "/account/v1"])("rejects incomplete path %s", (rawPath) => {
        expect(parsePath(rawPath)).toBeNull();
    });
});
