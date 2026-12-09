import { AuthorizationStrategy } from "@/service/authorization/strategy";
import express from "express";
import { parsePath, Path } from "@/service/utils/path.util";
import { Endpoint, EndpointMethod } from "@/service/endpoint/models";
import { Server } from "@/service/server/models";
import { endpointAccessStrategy, endpointMatchStrategy } from "@/service/endpoint/instances";
import log from "@/infra/logging/logger";


export class RoleAuthorizationStrategy implements AuthorizationStrategy {
    private serverLabelAndSrlMap: Map<string, number> = new Map();

    async authorize(request: express.Request): Promise<boolean> {
        const path: Path | null = parsePath(request.path);
        if (!path) {
            log.warn("[authorization] path is not valid")
            return false;
        }
        const sessionKey: string | undefined = request.cookies["session"];
        if (!sessionKey) {
            log.warn("[authorization] session is not valid")
            return false;
        }
        const serverSrl: number | undefined = this.serverLabelAndSrlMap.get(path.server);
        if (!serverSrl) {
            log.warn("[authorization] server is not valid", {"servers": this.serverLabelAndSrlMap})
            return false;
        }

        const method: EndpointMethod | undefined = this.parseRequestMethod(request.method);
        if (method === undefined) {
            log.warn("[authorization] method is not valid")
            return false;
        }
        const matchedEndpoint: Endpoint | undefined = endpointMatchStrategy.match(serverSrl, method, path.main);
        if (!matchedEndpoint) {
            log.warn("[authorization] there is no matched endpoint")
            return false;
        }
        const userRoleSrls: number[] = request.authority?.roleSrls ?? [];
        if (!userRoleSrls) {
            log.warn("[authorization] empty user roles")
            return false;
        }
        return endpointAccessStrategy.verify(method, matchedEndpoint.path, userRoleSrls);
    }

    private parseRequestMethod(method: string): EndpointMethod | undefined {
        switch (method) {
            case "GET":
                return EndpointMethod.GET;
            case "POST":
                return EndpointMethod.POST;
            case "PUT":
                return EndpointMethod.PUT;
            case "DELETE":
                return EndpointMethod.DELETE;
            case "PATCH":
                return EndpointMethod.PATCH;
            default:
                return undefined;
        }
    }

    upsertServer(server: Server): void {
        this.serverLabelAndSrlMap.set(`${server.name}/v${server.version}`, server.srl);
    }

}