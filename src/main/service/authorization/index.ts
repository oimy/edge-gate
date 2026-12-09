import { Server } from "@/service/server/models";
import { serverSupplyStrategy } from "@/service/server/instances";
import { authorizationStrategy } from "@/service/authorization/instances";
import log from "@/infra/logging/logger";


export default async () => {
    const servers: Server[] = await serverSupplyStrategy.supply();
    log.debug("[service] servers are fetched from api : " + servers.length);
    servers.forEach((server) => authorizationStrategy.upsertServer(server));
};