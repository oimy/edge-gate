import { EndpointAccessStrategy } from "@/service/endpoint/access/strategy";
import { Endpoint, EndpointMethod } from "@/service/endpoint/models";
import { EndpointRoleCache } from "@/service/endpoint/access/cache";

export class RoleBaseEndpointAccessStrategy implements EndpointAccessStrategy {
    constructor(private readonly cache: EndpointRoleCache = new EndpointRoleCache()) {
    }

    verify(serverSrl: number, method: EndpointMethod, path: string, roleSrls: number[]): boolean {
        const endpointRoleSrls: Set<number> | undefined = this.cache.get(serverSrl, method, path);
        if (!endpointRoleSrls) {
            return false;
        }
        return roleSrls.some(srl => endpointRoleSrls.has(srl));
    }

    upsertEndpoint(endpoint: Endpoint): void {
        this.cache.set(endpoint);
    }

    upsertEndpoints(endpoints: Endpoint[]): void {
        endpoints.forEach(endpoint => this.cache.set(endpoint));
    }
}