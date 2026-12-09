import { Endpoint, EndpointMethod, Role } from "@/service/endpoint/models";

export class EndpointRoleCache {
    private endpointAndRolesMap: Map<string, Set<number>> = new Map();

    private makeEndpointKey(method: EndpointMethod, path: string) {
        return `${method}:${path}`;
    }

    set(endpoint: Endpoint): void {
        const endpointKey: string = this.makeEndpointKey(endpoint.method, endpoint.path);
        const roleSrls: Set<number> = new Set(endpoint.roles.map((role: Role) => role.srl));
        this.endpointAndRolesMap.set(endpointKey, roleSrls);
    }

    get(method: EndpointMethod, path: string): Set<number> | undefined {
        const endpointKey: string = this.makeEndpointKey(method, path);
        return this.endpointAndRolesMap.get(endpointKey);
    }
}