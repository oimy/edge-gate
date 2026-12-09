import { Endpoint } from "@/service/endpoint/models";
import log from "@/infra/logging/logger";
import { endpointAccessStrategy, endpointMatchStrategy, endpointSupplyStrategy } from "@/service/endpoint/instances";

export default async () => {
    const endpoints: Endpoint[] = await endpointSupplyStrategy.supply();
    log.debug("[service] endpoints are fetched from api : " + endpoints.length);
    for (const endpoint of endpoints) {
        endpointAccessStrategy.upsertEndpoint(endpoint);
        endpointMatchStrategy.upsertEndpoint(endpoint);
    }
};